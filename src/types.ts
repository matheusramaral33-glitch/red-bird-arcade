export type GameState = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';

export interface BirdSkin {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  bellyColor: string;
  beakColor: string;
  eyeColor: string;
  trailColor: string;
  requiredScore: number;
  requiredCoins: number;
  unlocked: boolean;
  description: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  rotation: number;
  rotationSpeed: number;
  shape: 'circle' | 'feather' | 'star' | 'square' | 'spark';
}

export interface FloatingText {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  alpha: number;
  scale: number;
  vy: number;
  life: number;
}

export interface PipeObstacle {
  id: string;
  x: number;
  width: number;
  topHeight: number;
  bottomY: number;
  gap: number;
  passed: boolean;
  hasCoin: boolean;
  coinCollected: boolean;
  coinY: number;
  isMoving?: boolean;
  initialTopHeight?: number;
  moveSpeed?: number;
  movePhase?: number;
  moveAmplitude?: number;
  theme?: 'green' | 'neon' | 'stone' | 'gold';
}

export interface GameSettings {
  sfxVolume: number; // 0 to 1
  musicVolume: number; // 0 to 1
  sfxMuted: boolean;
  musicMuted: boolean;
  particleDensity: 'low' | 'medium' | 'high';
  showFPS: boolean;
}

export interface GameStats {
  highScore: number;
  totalGames: number;
  totalCoins: number;
  totalPipesPassed: number;
  selectedSkinId: string;
  unlockedSkinIds: string[];
}
