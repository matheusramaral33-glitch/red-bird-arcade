import { BirdSkin } from '../types';

export const BIRD_SKINS: BirdSkin[] = [
  {
    id: 'classic_red',
    name: 'Vermelho Clássico',
    primaryColor: '#EF4444', // Red 500
    secondaryColor: '#DC2626', // Red 600
    bellyColor: '#FEE2E2', // Red 100
    beakColor: '#F59E0B', // Amber 500
    eyeColor: '#FFFFFF',
    trailColor: 'rgba(239, 68, 68, 0.4)',
    requiredScore: 0,
    requiredCoins: 0,
    unlocked: true,
    description: 'O lendário e corajoso pássaro vermelho dos arcades.',
  },
  {
    id: 'golden_bird',
    name: 'Pássaro Dourado',
    primaryColor: '#F59E0B', // Amber 500
    secondaryColor: '#D97706', // Amber 600
    bellyColor: '#FEF3C7', // Amber 100
    beakColor: '#EF4444', // Red 500
    eyeColor: '#FFFFFF',
    trailColor: 'rgba(245, 158, 11, 0.5)',
    requiredScore: 15,
    requiredCoins: 0,
    unlocked: false,
    description: 'Um brilho reluzente para quem alcança 15 pontos.',
  },
  {
    id: 'phoenix',
    name: 'Fênix Reluzente',
    primaryColor: '#EC4899', // Pink 500
    secondaryColor: '#8B5CF6', // Purple 500
    bellyColor: '#FCE7F3',
    beakColor: '#F59E0B',
    eyeColor: '#FFFFFF',
    trailColor: 'rgba(236, 72, 153, 0.5)',
    requiredScore: 30,
    requiredCoins: 0,
    unlocked: false,
    description: 'Renascido das cinzas. Desbloqueado com 30 pontos.',
  },
  {
    id: 'cyber_neon',
    name: 'Cyber Neon',
    primaryColor: '#06B6D4', // Cyan 500
    secondaryColor: '#0284C7', // Sky 600
    bellyColor: '#E0F2FE',
    beakColor: '#F43F5E', // Rose 500
    eyeColor: '#00F0FF',
    trailColor: 'rgba(6, 182, 212, 0.6)',
    requiredScore: 0,
    requiredCoins: 25,
    unlocked: false,
    description: 'Velocidade e tecnologia. Requer 25 moedas coletadas.',
  },
  {
    id: 'emerald_green',
    name: 'Esmeralda',
    primaryColor: '#10B981', // Emerald 500
    secondaryColor: '#059669', // Emerald 600
    bellyColor: '#D1FAE5',
    beakColor: '#F59E0B',
    eyeColor: '#FFFFFF',
    trailColor: 'rgba(16, 185, 129, 0.5)',
    requiredScore: 0,
    requiredCoins: 10,
    unlocked: false,
    description: 'Inspirado na natureza. Requer 10 moedas coletadas.',
  },
  {
    id: 'dark_shadow',
    name: 'Sombra da Noite',
    primaryColor: '#374151', // Gray 700
    secondaryColor: '#1F2937', // Gray 800
    bellyColor: '#9CA3AF',
    beakColor: '#E11D48',
    eyeColor: '#F3F4F6',
    trailColor: 'rgba(156, 163, 175, 0.4)',
    requiredScore: 50,
    requiredCoins: 0,
    unlocked: false,
    description: 'Mestre da esquiva. Requer recorde supremo de 50 pontos.',
  },
];
