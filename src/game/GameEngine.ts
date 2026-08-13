import {
  BirdSkin,
  FloatingText,
  GameSettings,
  GameState,
  GameStats,
  Particle,
  PipeObstacle,
} from '../types';
import { soundEngine } from './audio';
import { BIRD_SKINS } from './skins';

export class GameEngine {
  // Logical canvas dimensions
  public static readonly LOGICAL_WIDTH = 800;
  public static readonly LOGICAL_HEIGHT = 600;

  // Physics constants
  public static readonly GRAVITY = 1150; // px/s^2
  public static readonly JUMP_IMPULSE = -380; // px/s
  public static readonly MAX_FALL_SPEED = 650;
  public static readonly BIRD_RADIUS = 20;
  public static readonly BIRD_X = 180;
  public static readonly GROUND_HEIGHT = 80;

  // Game States
  public state: GameState = 'MENU';
  public score = 0;
  public coinsEarnedThisRun = 0;
  public isNewRecord = false;

  // Bird position & dynamics
  public birdY = GameEngine.LOGICAL_HEIGHT / 2;
  public birdVy = 0;
  public birdRotation = 0; // in radians
  public wingPhase = 0;
  public wingSpeed = 8;
  public squashX = 1;
  public squashY = 1;
  public isDeadTumbling = false;

  // Input buffering
  private jumpBufferedUntil = 0;

  // Obstacles & Collectibles
  public pipes: PipeObstacle[] = [];
  public particles: Particle[] = [];
  public floatingTexts: FloatingText[] = [];

  // Progression
  private nextPipeX = 500;
  private baseSpeed = 200;
  public currentSpeed = 200;
  public currentGap = 170;

  // Screen Shake & Freeze
  public screenShakeTime = 0;
  public screenShakeIntensity = 0;
  private freezeTime = 0;

  // Parallax Scroll Offsets
  public bgSkyX = 0;
  public bgMountainsX = 0;
  public bgHillsX = 0;
  public bgGroundX = 0;

  // Environment theme phase (0 = Day, 1 = Sunset, 2 = Cyber Night)
  public themePhase = 0;

  // Stats & Settings
  public stats: GameStats = {
    highScore: 0,
    totalGames: 0,
    totalCoins: 0,
    totalPipesPassed: 0,
    selectedSkinId: 'classic_red',
    unlockedSkinIds: ['classic_red'],
  };

  public settings: GameSettings = {
    sfxVolume: 0.8,
    musicVolume: 0.5,
    sfxMuted: false,
    musicMuted: false,
    particleDensity: 'high',
    showFPS: false,
  };

  // Callback to inform UI of state changes
  public onStateChange?: (state: GameState) => void;
  public onScoreUpdate?: (score: number, coins: number) => void;

  constructor() {
    this.loadStatsAndSettings();
  }

  // --- PERSISTENCE ---

  private loadStatsAndSettings() {
    try {
      const savedStats = localStorage.getItem('red_bird_stats');
      if (savedStats) {
        this.stats = { ...this.stats, ...JSON.parse(savedStats) };
      }

      const savedSettings = localStorage.getItem('red_bird_settings');
      if (savedSettings) {
        this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
        soundEngine.updateSettings(this.settings);
      }
    } catch (e) {
      console.warn('Could not load game stats from localStorage', e);
    }
  }

  public saveStatsAndSettings() {
    try {
      localStorage.setItem('red_bird_stats', JSON.stringify(this.stats));
      localStorage.setItem('red_bird_settings', JSON.stringify(this.settings));
    } catch (e) {
      console.warn('Could not save game stats to localStorage', e);
    }
  }

  public updateSettings(newSettings: GameSettings) {
    this.settings = newSettings;
    soundEngine.updateSettings(newSettings);
    this.saveStatsAndSettings();
  }

  public selectSkin(skinId: string) {
    if (this.stats.unlockedSkinIds.includes(skinId)) {
      this.stats.selectedSkinId = skinId;
      this.saveStatsAndSettings();
    }
  }

  public getCurrentSkin(): BirdSkin {
    const skin = BIRD_SKINS.find((s) => s.id === this.stats.selectedSkinId);
    return skin || BIRD_SKINS[0];
  }

  // --- GAME LIFECYCLE ---

  public startGame() {
    this.state = 'PLAYING';
    this.score = 0;
    this.coinsEarnedThisRun = 0;
    this.isNewRecord = false;
    this.birdY = GameEngine.LOGICAL_HEIGHT / 2 - 50;
    this.birdVy = GameEngine.JUMP_IMPULSE * 0.8;
    this.birdRotation = -0.2;
    this.squashX = 0.9;
    this.squashY = 1.15;
    this.isDeadTumbling = false;

    this.pipes = [];
    this.particles = [];
    this.floatingTexts = [];

    this.currentSpeed = this.baseSpeed;
    this.currentGap = 170;
    this.nextPipeX = 600;
    this.themePhase = 0;

    // Spawn initial obstacles ahead
    this.spawnNextPipe();
    this.spawnNextPipe();

    soundEngine.startBGM();
    soundEngine.playFlap();

    if (this.onStateChange) this.onStateChange(this.state);
    if (this.onScoreUpdate) this.onScoreUpdate(this.score, this.coinsEarnedThisRun);
  }

  public pauseGame() {
    if (this.state === 'PLAYING') {
      this.state = 'PAUSED';
      if (this.onStateChange) this.onStateChange(this.state);
    }
  }

  public resumeGame() {
    if (this.state === 'PAUSED') {
      this.state = 'PLAYING';
      if (this.onStateChange) this.onStateChange(this.state);
    }
  }

  public returnToMenu() {
    this.state = 'MENU';
    soundEngine.stopBGM();
    if (this.onStateChange) this.onStateChange(this.state);
  }

  // Input trigger (Space or Touch/Click)
  public handleFlap() {
    soundEngine.init();

    if (this.state === 'MENU') {
      this.startGame();
      return;
    }

    if (this.state === 'GAMEOVER') {
      this.startGame();
      return;
    }

    if (this.state === 'PLAYING' && !this.isDeadTumbling) {
      this.birdVy = GameEngine.JUMP_IMPULSE;
      this.wingSpeed = 22; // Frantic flap
      this.squashX = 0.82;
      this.squashY = 1.22;
      soundEngine.playFlap();

      // Emit jump feather particles
      this.addJumpParticles();
    }
  }

  // --- GAMEPLAY UPDATE LOOP ---

  public update(dt: number) {
    // Cap dt to avoid huge steps on frame drops
    dt = Math.min(dt, 0.05);

    // Update screen shake
    if (this.screenShakeTime > 0) {
      this.screenShakeTime -= dt;
    }

    // Freeze frame handling
    if (this.freezeTime > 0) {
      this.freezeTime -= dt;
      return;
    }

    // Floating text update
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      ft.alpha = Math.max(0, ft.life / 0.8);
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }

    // Particles update
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.rotationSpeed * dt;
      p.life -= dt;
      p.alpha = Math.max(0, p.life / p.maxLife);
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Menu idle animation
    if (this.state === 'MENU') {
      this.wingPhase += 10 * dt;
      this.birdY = GameEngine.LOGICAL_HEIGHT / 2 + Math.sin(Date.now() * 0.004) * 12;
      this.birdRotation = Math.sin(Date.now() * 0.003) * 0.08;

      // Scroll background slowly in menu
      this.bgSkyX -= 15 * dt;
      this.bgMountainsX -= 30 * dt;
      this.bgHillsX -= 60 * dt;
      this.bgGroundX -= 120 * dt;
      return;
    }

    if (this.state !== 'PLAYING' && this.state !== 'GAMEOVER') return;

    // --- BIRD PHYSICS ---
    if (!this.isDeadTumbling) {
      // Normal physics
      this.birdVy += GameEngine.GRAVITY * dt;
      if (this.birdVy > GameEngine.MAX_FALL_SPEED) {
        this.birdVy = GameEngine.MAX_FALL_SPEED;
      }
      this.birdY += this.birdVy * dt;

      // Smooth rotation lerp based on vertical speed
      const targetRotation = Math.max(-0.45, Math.min(1.2, (this.birdVy / 550) * 0.9));
      this.birdRotation += (targetRotation - this.birdRotation) * 12 * dt;

      // Wing flap phase
      this.wingPhase += this.wingSpeed * dt;
      this.wingSpeed = Math.max(8, this.wingSpeed - 30 * dt);

      // Squash/stretch recovery
      this.squashX += (1 - this.squashX) * 10 * dt;
      this.squashY += (1 - this.squashY) * 10 * dt;

      // Ceiling check
      if (this.birdY - GameEngine.BIRD_RADIUS < 0) {
        this.birdY = GameEngine.BIRD_RADIUS;
        this.birdVy = 0;
      }

      // Ground check
      const groundY = GameEngine.LOGICAL_HEIGHT - GameEngine.GROUND_HEIGHT;
      if (this.birdY + GameEngine.BIRD_RADIUS >= groundY) {
        this.birdY = groundY - GameEngine.BIRD_RADIUS;
        this.triggerDeath('ground');
      }
    } else {
      // Death tumble animation
      this.birdVy += GameEngine.GRAVITY * 1.2 * dt;
      this.birdY += this.birdVy * dt;
      this.birdRotation += 8 * dt;

      const groundY = GameEngine.LOGICAL_HEIGHT - GameEngine.GROUND_HEIGHT;
      if (this.birdY + GameEngine.BIRD_RADIUS >= groundY) {
        this.birdY = groundY - GameEngine.BIRD_RADIUS;
      }
    }

    if (this.state === 'GAMEOVER') return;

    // --- PROGRESSION & DIFFICULTY CURVE ---
    // Speed gradually increases up to 330 px/s
    this.currentSpeed = Math.min(330, this.baseSpeed + this.score * 3.5);
    // Gap gradually narrows down to 135px minimum
    this.currentGap = Math.max(135, 175 - this.score * 0.8);

    // Theme phase shift based on score
    if (this.score >= 25) {
      this.themePhase = 2; // Cyber Night
    } else if (this.score >= 10) {
      this.themePhase = 1; // Golden Sunset
    } else {
      this.themePhase = 0; // Sunny Day
    }

    // --- PARALLAX BACKGROUND SCROLL ---
    this.bgSkyX -= this.currentSpeed * 0.1 * dt;
    this.bgMountainsX -= this.currentSpeed * 0.25 * dt;
    this.bgHillsX -= this.currentSpeed * 0.5 * dt;
    this.bgGroundX -= this.currentSpeed * dt;

    // --- OBSTACLES & COLLISION UPDATE ---
    for (let i = this.pipes.length - 1; i >= 0; i--) {
      const pipe = this.pipes[i];
      pipe.x -= this.currentSpeed * dt;

      // Moving pipe vertical oscillation
      if (pipe.isMoving && pipe.initialTopHeight !== undefined) {
        pipe.movePhase = (pipe.movePhase || 0) + (pipe.moveSpeed || 1.5) * dt;
        const offset = Math.sin(pipe.movePhase) * (pipe.moveAmplitude || 25);
        pipe.topHeight = pipe.initialTopHeight + offset;
        pipe.bottomY = pipe.topHeight + pipe.gap;
      }

      // Check coin collection
      if (pipe.hasCoin && !pipe.coinCollected) {
        const coinX = pipe.x + pipe.width / 2;
        const coinY = pipe.coinY;
        const dx = coinX - GameEngine.BIRD_X;
        const dy = coinY - this.birdY;
        const dist = Math.hypot(dx, dy);

        if (dist < GameEngine.BIRD_RADIUS + 16) {
          pipe.coinCollected = true;
          this.coinsEarnedThisRun++;
          this.stats.totalCoins++;
          soundEngine.playCoin();
          this.addCoinCollectParticles(coinX, coinY);
          this.addFloatingText('+1 MOEDA!', coinX, coinY - 20, '#F59E0B');
          if (this.onScoreUpdate) this.onScoreUpdate(this.score, this.coinsEarnedThisRun);
        }
      }

      // Check passing obstacle for point
      if (!pipe.passed && pipe.x + pipe.width < GameEngine.BIRD_X) {
        pipe.passed = true;
        this.score++;
        this.stats.totalPipesPassed++;

        soundEngine.playScore();
        this.addFloatingText('+1', GameEngine.BIRD_X + 20, this.birdY - 25, '#10B981');

        // Check High Score record
        if (this.score > this.stats.highScore) {
          if (!this.isNewRecord) {
            this.isNewRecord = true;
            soundEngine.playNewRecord();
            this.addFloatingText('NOVO RECORDE!', GameEngine.BIRD_X, this.birdY - 55, '#F59E0B');
          }
          this.stats.highScore = this.score;
        }

        // Check skin unlocks
        this.checkSkinUnlocks();

        if (this.onScoreUpdate) this.onScoreUpdate(this.score, this.coinsEarnedThisRun);
      }

      // Collision Check
      if (this.checkPipeCollision(pipe)) {
        this.triggerDeath('obstacle');
        break;
      }

      // Remove offscreen pipes
      if (pipe.x + pipe.width < -100) {
        this.pipes.splice(i, 1);
      }
    }

    // Spawn new pipes if needed
    const lastPipe = this.pipes[this.pipes.length - 1];
    if (!lastPipe || lastPipe.x < GameEngine.LOGICAL_WIDTH - 280) {
      this.spawnNextPipe();
    }
  }

  // --- OBSTACLE GENERATION ---

  private spawnNextPipe() {
    const minTop = 60;
    const maxTop = GameEngine.LOGICAL_HEIGHT - GameEngine.GROUND_HEIGHT - this.currentGap - 60;
    const topHeight = Math.floor(Math.random() * (maxTop - minTop + 1)) + minTop;

    const spawnX = Math.max(
      GameEngine.LOGICAL_WIDTH + 80,
      this.pipes.length > 0 ? this.pipes[this.pipes.length - 1].x + 300 + Math.random() * 60 : 600
    );

    const isMoving = this.score >= 12 && Math.random() < 0.35;

    const pipeTheme = this.themePhase === 2 ? 'neon' : this.themePhase === 1 ? 'stone' : 'green';

    const pipe: PipeObstacle = {
      id: Math.random().toString(36).substring(2, 9),
      x: spawnX,
      width: 76,
      topHeight,
      bottomY: topHeight + this.currentGap,
      gap: this.currentGap,
      passed: false,
      hasCoin: Math.random() < 0.65, // 65% chance for bonus coin in gap
      coinCollected: false,
      coinY: topHeight + this.currentGap / 2,
      isMoving,
      initialTopHeight: topHeight,
      moveSpeed: 1.2 + Math.random() * 0.8,
      movePhase: Math.random() * Math.PI * 2,
      moveAmplitude: 20 + Math.random() * 15,
      theme: pipeTheme,
    };

    this.pipes.push(pipe);
  }

  // --- COLLISION LOGIC ---

  private checkPipeCollision(pipe: PipeObstacle): boolean {
    const bx = GameEngine.BIRD_X;
    const by = this.birdY;
    // slightly forgiving hitbox radius (82% of visual radius)
    const br = GameEngine.BIRD_RADIUS * 0.82;

    // Pipe bounding boxes
    // Top pipe
    if (this.circleBoxOverlap(bx, by, br, pipe.x, 0, pipe.width, pipe.topHeight)) {
      return true;
    }

    // Bottom pipe
    const groundY = GameEngine.LOGICAL_HEIGHT - GameEngine.GROUND_HEIGHT;
    const bottomHeight = groundY - pipe.bottomY;
    if (this.circleBoxOverlap(bx, by, br, pipe.x, pipe.bottomY, pipe.width, bottomHeight)) {
      return true;
    }

    return false;
  }

  private circleBoxOverlap(
    cx: number,
    cy: number,
    cr: number,
    rx: number,
    ry: number,
    rw: number,
    rh: number
  ): boolean {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < cr * cr;
  }

  // --- DEATH & GAME OVER ---

  private triggerDeath(cause: 'obstacle' | 'ground') {
    if (this.state === 'GAMEOVER') return;

    this.state = 'GAMEOVER';
    this.isDeadTumbling = true;
    this.birdVy = -200; // brief upward bounce on impact
    this.freezeTime = 0.06; // 60ms punch freeze
    this.screenShakeTime = 0.35;
    this.screenShakeIntensity = cause === 'ground' ? 8 : 12;

    soundEngine.playHit();
    this.addDeathParticles();

    // Stats update
    this.stats.totalGames++;
    this.checkSkinUnlocks();
    this.saveStatsAndSettings();

    if (this.onStateChange) this.onStateChange(this.state);
  }

  private checkSkinUnlocks() {
    let newUnlocked = false;
    BIRD_SKINS.forEach((skin) => {
      if (!this.stats.unlockedSkinIds.includes(skin.id)) {
        if (
          (skin.requiredScore > 0 && this.stats.highScore >= skin.requiredScore) ||
          (skin.requiredCoins > 0 && this.stats.totalCoins >= skin.requiredCoins)
        ) {
          this.stats.unlockedSkinIds.push(skin.id);
          newUnlocked = true;
          this.addFloatingText(`NOVO VISUAL: ${skin.name}!`, GameEngine.LOGICAL_WIDTH / 2, 120, '#38BDF8');
        }
      }
    });

    if (newUnlocked) {
      this.saveStatsAndSettings();
    }
  }

  // --- PARTICLE EFFECTS ---

  private addJumpParticles() {
    if (this.settings.particleDensity === 'low') return;
    const count = this.settings.particleDensity === 'high' ? 8 : 4;
    const skin = this.getCurrentSkin();

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: GameEngine.BIRD_X - 10 + (Math.random() - 0.5) * 10,
        y: this.birdY + 10 + (Math.random() - 0.5) * 8,
        vx: -60 - Math.random() * 80,
        vy: 30 + Math.random() * 80,
        size: 3 + Math.random() * 5,
        color: skin.bellyColor,
        alpha: 0.9,
        life: 0.35,
        maxLife: 0.35,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 10,
        shape: Math.random() < 0.4 ? 'feather' : 'circle',
      });
    }
  }

  private addCoinCollectParticles(x: number, y: number) {
    const count = this.settings.particleDensity === 'high' ? 16 : 8;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const speed = 80 + Math.random() * 120;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 4 + Math.random() * 4,
        color: Math.random() < 0.5 ? '#F59E0B' : '#FEF08A',
        alpha: 1,
        life: 0.5,
        maxLife: 0.5,
        rotation: Math.random() * Math.PI,
        rotationSpeed: (Math.random() - 0.5) * 12,
        shape: 'star',
      });
    }
  }

  private addDeathParticles() {
    const count = this.settings.particleDensity === 'high' ? 24 : 12;
    const skin = this.getCurrentSkin();

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 100 + Math.random() * 200;
      this.particles.push({
        x: GameEngine.BIRD_X,
        y: this.birdY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 4 + Math.random() * 6,
        color: Math.random() < 0.6 ? skin.primaryColor : skin.beakColor,
        alpha: 1,
        life: 0.6,
        maxLife: 0.6,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 15,
        shape: Math.random() < 0.5 ? 'feather' : 'square',
      });
    }
  }

  private addFloatingText(text: string, x: number, y: number, color: string) {
    this.floatingTexts.push({
      id: Math.random().toString(),
      text,
      x,
      y,
      color,
      alpha: 1,
      scale: 1,
      vy: -50,
      life: 0.8,
    });
  }
}
