import { GameEngine } from './GameEngine';

export class GameRenderer {
  public static render(ctx: CanvasRenderingContext2D, engine: GameEngine) {
    const W = GameEngine.LOGICAL_WIDTH;
    const H = GameEngine.LOGICAL_HEIGHT;

    ctx.save();

    // --- SCREEN SHAKE ---
    if (engine.screenShakeTime > 0) {
      const shakeX = (Math.random() - 0.5) * engine.screenShakeIntensity;
      const shakeY = (Math.random() - 0.5) * engine.screenShakeIntensity;
      ctx.translate(shakeX, shakeY);
    }

    // --- LAYER 0: SKY GRADIENT ---
    this.drawSky(ctx, W, H, engine.themePhase);

    // --- LAYER 1: STARS & SUN/MOON ---
    this.drawCelestialBodyAndStars(ctx, W, H, engine.themePhase);

    // --- LAYER 2: PARALLAX MOUNTAINS / SKYLINE ---
    this.drawMountains(ctx, W, H, engine.themePhase, engine.bgMountainsX);

    // --- LAYER 3: PARALLAX HILLS / ISLANDS ---
    this.drawHills(ctx, W, H, engine.themePhase, engine.bgHillsX);

    // --- LAYER 4: CLOUDS ---
    this.drawClouds(ctx, W, engine.bgSkyX);

    // --- LAYER 5: PIPES & COINS ---
    this.drawPipes(ctx, engine);

    // --- LAYER 6: FOREGROUND GROUND ---
    this.drawGround(ctx, W, H, engine.themePhase, engine.bgGroundX);

    // --- LAYER 7: BIRD ---
    this.drawBird(ctx, engine);

    // --- LAYER 8: PARTICLES ---
    this.drawParticles(ctx, engine);

    // --- LAYER 9: FLOATING TEXT ---
    this.drawFloatingTexts(ctx, engine);

    ctx.restore();
  }

  // --- SKY DRAWING ---
  private static drawSky(ctx: CanvasRenderingContext2D, W: number, H: number, theme: number) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    if (theme === 0) {
      // Daytime Sunny
      grad.addColorStop(0, '#38BDF8'); // Sky blue 400
      grad.addColorStop(0.7, '#7DD3FC'); // Sky blue 300
      grad.addColorStop(1, '#BAE6FD'); // Sky blue 200
    } else if (theme === 1) {
      // Golden Sunset
      grad.addColorStop(0, '#C2410C'); // Orange 700
      grad.addColorStop(0.4, '#F97316'); // Orange 500
      grad.addColorStop(0.8, '#FBBF24'); // Amber 400
      grad.addColorStop(1, '#FEF08A'); // Yellow 200
    } else {
      // Cyber Night
      grad.addColorStop(0, '#0F172A'); // Slate 900
      grad.addColorStop(0.5, '#1E1B4B'); // Indigo 950
      grad.addColorStop(1, '#312E81'); // Indigo 900
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  private static drawCelestialBodyAndStars(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    theme: number
  ) {
    if (theme === 2) {
      // Night Stars
      ctx.fillStyle = '#FFFFFF';
      for (let i = 0; i < 30; i++) {
        const x = ((i * 137) % W);
        const y = ((i * 89) % (H * 0.5));
        const alpha = 0.3 + 0.7 * Math.sin(Date.now() * 0.002 + i);
        ctx.globalAlpha = alpha;
        ctx.fillRect(x, y, 2, 2);
      }
      ctx.globalAlpha = 1;

      // Cyber Moon
      ctx.fillStyle = '#E0F2FE';
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(W - 120, 90, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    } else if (theme === 1) {
      // Sunset Sun
      ctx.fillStyle = '#FEF08A';
      ctx.shadowColor = '#F59E0B';
      ctx.shadowBlur = 25;
      ctx.beginPath();
      ctx.arc(W - 160, 180, 45, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      // Daytime Sun
      ctx.fillStyle = '#FEF08A';
      ctx.shadowColor = '#FDE047';
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(W - 140, 80, 35, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  // --- MOUNTAINS / SKYLINE ---
  private static drawMountains(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    theme: number,
    offsetX: number
  ) {
    const groundY = H - 80;
    ctx.save();

    if (theme === 2) {
      // Cyber City Skyline
      ctx.fillStyle = '#111827';
      const buildingWidth = 50;
      const totalWidth = W + buildingWidth * 2;
      const startX = (offsetX % buildingWidth) - buildingWidth;

      for (let x = startX; x < totalWidth; x += buildingWidth) {
        const heightIndex = Math.abs(Math.floor((x - offsetX) / buildingWidth)) % 5;
        const bHeight = 120 + heightIndex * 35;
        ctx.fillRect(x, groundY - bHeight, buildingWidth - 4, bHeight);

        // Windows
        ctx.fillStyle = heightIndex % 2 === 0 ? '#06B6D4' : '#F43F5E';
        ctx.globalAlpha = 0.6;
        for (let wy = groundY - bHeight + 15; wy < groundY - 20; wy += 20) {
          for (let wx = x + 8; wx < x + buildingWidth - 12; wx += 12) {
            ctx.fillRect(wx, wy, 6, 10);
          }
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#111827';
      }
    } else {
      // Distant Mountains
      ctx.fillStyle = theme === 1 ? '#7C2D12' : '#0284C7';
      ctx.globalAlpha = 0.35;

      const mountWidth = 160;
      const startX = (offsetX % mountWidth) - mountWidth;

      ctx.beginPath();
      ctx.moveTo(startX, groundY);

      for (let x = startX; x <= W + mountWidth; x += mountWidth) {
        ctx.lineTo(x + mountWidth / 2, groundY - 110);
        ctx.lineTo(x + mountWidth, groundY);
      }
      ctx.lineTo(W + 200, H);
      ctx.lineTo(-200, H);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  // --- HILLS ---
  private static drawHills(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    theme: number,
    offsetX: number
  ) {
    const groundY = H - 80;
    ctx.save();

    ctx.fillStyle = theme === 2 ? '#1E293B' : theme === 1 ? '#9A3412' : '#16A34A';
    ctx.globalAlpha = 0.6;

    const hillWidth = 220;
    const startX = (offsetX % hillWidth) - hillWidth;

    ctx.beginPath();
    ctx.moveTo(startX, groundY);

    for (let x = startX; x <= W + hillWidth; x += hillWidth) {
      ctx.quadraticCurveTo(x + hillWidth / 2, groundY - 70, x + hillWidth, groundY);
    }
    ctx.lineTo(W + 200, H);
    ctx.lineTo(-200, H);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // --- CLOUDS ---
  private static drawClouds(ctx: CanvasRenderingContext2D, W: number, offsetX: number) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = 0.65;

    const cloudSpacing = 260;
    const startX = (offsetX % cloudSpacing) - cloudSpacing;

    for (let x = startX; x < W + cloudSpacing; x += cloudSpacing) {
      const y = 60 + Math.abs((x * 13) % 90);
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.arc(x + 20, y - 10, 28, 0, Math.PI * 2);
      ctx.arc(x + 45, y, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // --- PIPES & COINS ---
  private static drawPipes(ctx: CanvasRenderingContext2D, engine: GameEngine) {
    const groundY = GameEngine.LOGICAL_HEIGHT - GameEngine.GROUND_HEIGHT;

    engine.pipes.forEach((pipe) => {
      ctx.save();

      // Determine Theme Colors
      let mainColor = '#22C55E'; // Green 500
      let darkColor = '#15803D'; // Green 700
      let capColor = '#16A34A';
      let capHighlight = '#4ADE80';

      if (pipe.theme === 'neon') {
        mainColor = '#06B6D4';
        darkColor = '#0E7490';
        capColor = '#0891B2';
        capHighlight = '#67E8F9';
      } else if (pipe.theme === 'stone') {
        mainColor = '#D97706';
        darkColor = '#B45309';
        capColor = '#C2410C';
        capHighlight = '#FCD34D';
      }

      const capHeight = 26;
      const capOverlap = 6;

      // --- TOP PIPE ---
      if (pipe.topHeight > 0) {
        // Main Column
        const gradTop = ctx.createLinearGradient(pipe.x, 0, pipe.x + pipe.width, 0);
        gradTop.addColorStop(0, darkColor);
        gradTop.addColorStop(0.3, mainColor);
        gradTop.addColorStop(0.75, mainColor);
        gradTop.addColorStop(1, darkColor);

        ctx.fillStyle = gradTop;
        ctx.fillRect(pipe.x, 0, pipe.width, pipe.topHeight);

        // Side gloss stripe
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.fillRect(pipe.x + 10, 0, 8, pipe.topHeight);

        // Pipe Rim / Cap
        const capX = pipe.x - capOverlap;
        const capW = pipe.width + capOverlap * 2;
        const capY = pipe.topHeight - capHeight;

        const capGrad = ctx.createLinearGradient(capX, 0, capX + capW, 0);
        capGrad.addColorStop(0, darkColor);
        capGrad.addColorStop(0.3, capColor);
        capGrad.addColorStop(0.8, capColor);
        capGrad.addColorStop(1, darkColor);

        ctx.fillStyle = capGrad;
        ctx.fillRect(capX, capY, capW, capHeight);

        // Cap highlight edge
        ctx.fillStyle = capHighlight;
        ctx.fillRect(capX, capY + capHeight - 3, capW, 3);
      }

      // --- BOTTOM PIPE ---
      const bottomHeight = groundY - pipe.bottomY;
      if (bottomHeight > 0) {
        // Main Column
        const gradBottom = ctx.createLinearGradient(pipe.x, 0, pipe.x + pipe.width, 0);
        gradBottom.addColorStop(0, darkColor);
        gradBottom.addColorStop(0.3, mainColor);
        gradBottom.addColorStop(0.75, mainColor);
        gradBottom.addColorStop(1, darkColor);

        ctx.fillStyle = gradBottom;
        ctx.fillRect(pipe.x, pipe.bottomY, pipe.width, bottomHeight);

        // Side gloss stripe
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.fillRect(pipe.x + 10, pipe.bottomY, 8, bottomHeight);

        // Pipe Rim / Cap
        const capX = pipe.x - capOverlap;
        const capW = pipe.width + capOverlap * 2;
        const capY = pipe.bottomY;

        const capGrad = ctx.createLinearGradient(capX, 0, capX + capW, 0);
        capGrad.addColorStop(0, darkColor);
        capGrad.addColorStop(0.3, capColor);
        capGrad.addColorStop(0.8, capColor);
        capGrad.addColorStop(1, darkColor);

        ctx.fillStyle = capGrad;
        ctx.fillRect(capX, capY, capW, capHeight);

        // Cap highlight edge
        ctx.fillStyle = capHighlight;
        ctx.fillRect(capX, capY, capW, 3);
      }

      // --- COLLECTIBLE STAR / COIN IN GAP ---
      if (pipe.hasCoin && !pipe.coinCollected) {
        const coinX = pipe.x + pipe.width / 2;
        const coinY = pipe.coinY + Math.sin(Date.now() * 0.005 + pipe.x) * 6; // floating hover

        ctx.save();
        ctx.translate(coinX, coinY);

        // Gold Glow
        ctx.shadowColor = '#F59E0B';
        ctx.shadowBlur = 12;

        // Coin Outer
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        ctx.fill();

        // Inner Rim
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();

        // Star Icon in Coin
        ctx.fillStyle = '#D97706';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', 0, 1);

        ctx.restore();
      }

      ctx.restore();
    });
  }

  // --- FOREGROUND GROUND ---
  private static drawGround(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    theme: number,
    offsetX: number
  ) {
    const groundY = H - 80;
    ctx.save();

    // Grass Top Bar
    const grassHeight = 16;
    ctx.fillStyle = theme === 2 ? '#0EA5E9' : theme === 1 ? '#D97706' : '#22C55E';
    ctx.fillRect(0, groundY, W, grassHeight);

    // Grass Tufts / Pattern
    ctx.fillStyle = theme === 2 ? '#38BDF8' : theme === 1 ? '#F59E0B' : '#4ADE80';
    const tuftWidth = 24;
    const startX = (offsetX % tuftWidth) - tuftWidth;

    for (let x = startX; x < W + tuftWidth; x += tuftWidth) {
      ctx.beginPath();
      ctx.moveTo(x, groundY);
      ctx.lineTo(x + 12, groundY - 6);
      ctx.lineTo(x + 24, groundY);
      ctx.fill();
    }

    // Dirt Main Body
    const dirtGrad = ctx.createLinearGradient(0, groundY + grassHeight, 0, H);
    if (theme === 2) {
      dirtGrad.addColorStop(0, '#0F172A');
      dirtGrad.addColorStop(1, '#020617');
    } else if (theme === 1) {
      dirtGrad.addColorStop(0, '#78350F');
      dirtGrad.addColorStop(1, '#451A03');
    } else {
      dirtGrad.addColorStop(0, '#854D0E');
      dirtGrad.addColorStop(1, '#713F12');
    }

    ctx.fillStyle = dirtGrad;
    ctx.fillRect(0, groundY + grassHeight, W, H - (groundY + grassHeight));

    // Dirt Texture Lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 3;
    const lineSpacing = 30;
    const lStartX = (offsetX % lineSpacing) - lineSpacing;

    for (let x = lStartX; x < W + lineSpacing; x += lineSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, groundY + grassHeight + 10);
      ctx.lineTo(x + 15, groundY + grassHeight + 35);
      ctx.stroke();
    }

    ctx.restore();
  }

  // --- BIRD DRAWING ---
  private static drawBird(ctx: CanvasRenderingContext2D, engine: GameEngine) {
    const bx = GameEngine.BIRD_X;
    const by = engine.birdY;
    const radius = GameEngine.BIRD_RADIUS;
    const skin = engine.getCurrentSkin();

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(engine.birdRotation);

    // Apply Squish/Stretch scale
    ctx.scale(engine.squashX, engine.squashY);

    // 1. Motion Trail Particles
    ctx.fillStyle = skin.trailColor;
    ctx.beginPath();
    ctx.ellipse(-radius - 8, 0, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Tail Feathers
    ctx.fillStyle = skin.secondaryColor;
    ctx.beginPath();
    ctx.moveTo(-radius + 2, -2);
    ctx.lineTo(-radius - 12, -8);
    ctx.lineTo(-radius - 8, 0);
    ctx.lineTo(-radius - 12, 8);
    ctx.lineTo(-radius + 2, 2);
    ctx.closePath();
    ctx.fill();

    // 3. Main Body
    const bodyGrad = ctx.createRadialGradient(-2, -4, 2, 0, 0, radius);
    bodyGrad.addColorStop(0, skin.primaryColor);
    bodyGrad.addColorStop(0.8, skin.secondaryColor);
    bodyGrad.addColorStop(1, skin.secondaryColor);

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    // 4. Belly Curve
    ctx.fillStyle = skin.bellyColor;
    ctx.beginPath();
    ctx.arc(2, 4, radius * 0.72, 0.2, Math.PI * 0.85);
    ctx.fill();

    // 5. Beak
    ctx.fillStyle = skin.beakColor;
    ctx.beginPath();
    ctx.moveTo(radius - 2, -5);
    ctx.lineTo(radius + 14, 0);
    ctx.lineTo(radius - 2, 8);
    ctx.closePath();
    ctx.fill();

    // Beak middle line
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(radius - 2, 1);
    ctx.lineTo(radius + 12, 1);
    ctx.stroke();

    // 6. Eye
    const eyeX = radius * 0.4;
    const eyeY = -radius * 0.35;
    const eyeR = 7;

    ctx.fillStyle = skin.eyeColor;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
    ctx.fill();

    // Pupil
    const pupilX = eyeX + 2;
    const pupilY = eyeY;
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(pupilX, pupilY, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Eye Highlight Shine
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(pupilX + 1, pupilY - 1, 1.2, 0, Math.PI * 2);
    ctx.fill();

    // 7. Wing with Flap Animation
    ctx.save();
    ctx.translate(-2, 2);
    const flapOffsetY = Math.sin(engine.wingPhase) * 12;
    const flapAngle = (Math.sin(engine.wingPhase) * Math.PI) / 6;

    ctx.rotate(flapAngle);

    ctx.fillStyle = skin.secondaryColor;
    ctx.beginPath();
    ctx.ellipse(-2, flapOffsetY, 12, 7, Math.PI / 8, 0, Math.PI * 2);
    ctx.fill();

    // Inner wing highlight
    ctx.fillStyle = skin.bellyColor;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.ellipse(-2, flapOffsetY, 8, 4, Math.PI / 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    ctx.restore();
  }

  // --- PARTICLES ---
  private static drawParticles(ctx: CanvasRenderingContext2D, engine: GameEngine) {
    ctx.save();

    engine.particles.forEach((p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;

      if (p.shape === 'star') {
        ctx.font = `${Math.floor(p.size * 2.2)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', 0, 0);
      } else if (p.shape === 'feather') {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.5, p.size * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'square') {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    });

    ctx.restore();
  }

  // --- FLOATING TEXT ---
  private static drawFloatingTexts(ctx: CanvasRenderingContext2D, engine: GameEngine) {
    ctx.save();

    engine.floatingTexts.forEach((ft) => {
      ctx.save();
      ctx.globalAlpha = ft.alpha;
      ctx.fillStyle = ft.color;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 4;
      ctx.font = '900 24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillText(ft.text, ft.x, ft.y);

      ctx.restore();
    });

    ctx.restore();
  }
}
