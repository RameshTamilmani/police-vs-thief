import { PoliceUnitConfig, ThiefUnitConfig, StageConfig, PoliceUnitType, ThiefUnitType } from '../types';

export const POLICE_UNITS: Record<PoliceUnitType, PoliceUnitConfig> = {
  basic_pistol: {
    id: 'basic_pistol',
    name: 'Basic Pistol',
    cost: 50,
    hp: 160,
    range: 5,
    damage: 28,
    fireRate: 1.25,
    description: 'Standard issue sidearm officer with steady lane fire.',
    color: '#2563eb',
    cooldown: 4,
  },
  shotgun_officer: {
    id: 'shotgun_officer',
    name: 'Shotgun Officer',
    cost: 100,
    hp: 250,
    range: 2.6,
    damage: 65,
    fireRate: 0.85,
    description: 'Close-range scatter blast effective against rushers.',
    color: '#1d4ed8',
    cooldown: 5,
  },
  patrol_officer: {
    id: 'patrol_officer',
    name: 'Patrol Rifle',
    cost: 125,
    hp: 280,
    range: 7,
    damage: 24,
    fireRate: 1.8,
    description: 'Balanced mid-to-long range semi-auto lane fire.',
    color: '#1e40af',
    cooldown: 5,
  },
  heavy_gunner: {
    id: 'heavy_gunner',
    name: 'Heavy Gunner',
    cost: 175,
    hp: 380,
    range: 6,
    damage: 20,
    fireRate: 3.4,
    description: 'Sustained rapid suppression fire with high stagger.',
    color: '#334155',
    cooldown: 7,
  },
  grenade_launcher: {
    id: 'grenade_launcher',
    name: 'Grenade Specialist',
    cost: 200,
    hp: 230,
    range: 6.5,
    damage: 85,
    fireRate: 0.55,
    description: 'Launches explosive rounds damaging grouped targets in area.',
    color: '#b45309',
    cooldown: 10,
  },
  swat_sniper: {
    id: 'swat_sniper',
    name: 'Sniper Officer',
    cost: 250,
    hp: 190,
    range: 9.5,
    damage: 145,
    fireRate: 0.65,
    description: 'Full-lane precision sniper shot, lethal against armor.',
    color: '#d97706',
    cooldown: 12,
  },
  laser_cannon: {
    id: 'laser_cannon',
    name: 'Laser Cannon',
    cost: 300,
    hp: 320,
    range: 9.5,
    damage: 95,
    fireRate: 2.1,
    description: 'Futuristic plasma turret firing thick piercing energy beams.',
    color: '#dc2626',
    cooldown: 15,
  },
  riot_shield: {
    id: 'riot_shield',
    name: 'Riot Shield',
    cost: 50,
    hp: 750,
    range: 0,
    damage: 0,
    fireRate: 0,
    description: 'Heavy ballistic barricade absorbing thief assaults.',
    color: '#0284c7',
    cooldown: 8,
  },
  bomb_squad: {
    id: 'bomb_squad',
    name: 'Bomb Squad Bot',
    cost: 75,
    hp: 180,
    range: 1.5,
    damage: 45,
    fireRate: 1.0,
    description: 'EOD unit that defuses planted C4 charges and stuns enemies.',
    color: '#16a34a',
    cooldown: 6,
  },
  shovel_tool: {
    id: 'shovel_tool',
    name: 'Shovel/Reassign',
    cost: 0,
    hp: 0,
    range: 0,
    damage: 0,
    fireRate: 0,
    description: 'Removes deployed units and refunds 75% dispatch funds.',
    color: '#b91c1c',
    cooldown: 0,
  },
};

export const THIEF_UNITS: Record<ThiefUnitType, ThiefUnitConfig> = {
  shiv_runner: {
    id: 'shiv_runner',
    name: 'Crowbar Runner',
    hp: 95,
    speed: 0.48,
    damage: 16,
    attackRate: 1.5,
    reward: 25,
    color: '#dc2626',
    tier: 1,
    range: 0.45,
  },
  smg_raider: {
    id: 'smg_raider',
    name: 'Pistol Thug',
    hp: 145,
    speed: 0.3,
    damage: 13,
    attackRate: 1.4,
    reward: 25,
    color: '#b91c1c',
    tier: 2,
    range: 2.6,
  },
  assault_thief: {
    id: 'assault_thief',
    name: 'Assault Thief',
    hp: 220,
    speed: 0.28,
    damage: 20,
    attackRate: 1.2,
    reward: 50,
    color: '#991b1b',
    tier: 3,
    range: 3.4,
  },
  riot_breacher: {
    id: 'riot_breacher',
    name: 'Shield Breacher',
    hp: 460,
    speed: 0.18,
    damage: 34,
    attackRate: 1.0,
    reward: 50,
    color: '#7f1d1d',
    tier: 4,
    range: 0.55,
  },
  demolition_saboteur: {
    id: 'demolition_saboteur',
    name: 'Bomb Saboteur',
    hp: 195,
    speed: 0.22,
    damage: 120,
    attackRate: 0.5,
    reward: 75,
    color: '#b45309',
    tier: 5,
    range: 0.6,
  },
  gadget_carrier: {
    id: 'gadget_carrier',
    name: 'RC Bomb Carrier',
    hp: 150,
    speed: 0.62,
    damage: 85,
    attackRate: 1.0,
    reward: 75,
    color: '#ca8a04',
    tier: 6,
    range: 0.5,
  },
};

export const GRID_SPACING_X = 1.6;
export const GRID_SPACING_Z = 3.8;
export const ENVIRONMENT_X_SCALE = 0.77;
export const ENVIRONMENT_Z_SCALE = 1.5;
export const DISPATCH_FUND_FREQUENCY = 0.8;
export const CONSOLE_FUND_INTERVAL_SECONDS = 6.5 / DISPATCH_FUND_FREQUENCY;
export const SKY_FUND_INTERVAL_SECONDS = 3.0 / DISPATCH_FUND_FREQUENCY;

export function getThiefSpeedForStage(type: ThiefUnitType, stageNumber: number): number {
  const stage = Math.max(1, Math.min(25, stageNumber));
  const progression = 0.72 + (stage - 1) * 0.045;
  return THIEF_UNITS[type].speed * progression;
}

const LIGHTINGS: ('daylight' | 'dusk' | 'rain' | 'night' | 'convoy')[] = [
  'daylight',
  'dusk',
  'rain',
  'night',
  'convoy',
];

const MODIFIERS = [
  'Daylight Bank Plaza - Standard Security Detail',
  'Dusk Precinct Block - Low Visibility Patrols',
  'Rain-Slicked Street - Heavy Asphalt & Tension',
  'Night Floodlight Heist - High Intensity Spotlights',
  'Armored Convoy Assault - Maximum Security Perimeter',
];

export const STAGES: StageConfig[] = Array.from({ length: 25 }, (_, i) => {
  const stageNum = i + 1;
  const lighting = LIGHTINGS[i % LIGHTINGS.length];
  const modifier = MODIFIERS[i % MODIFIERS.length];

  const unlockedUnits: PoliceUnitType[] = [
    'basic_pistol',
    'shotgun_officer',
    'patrol_officer',
    'heavy_gunner',
    'grenade_launcher',
    'swat_sniper',
    'laser_cannon',
    'riot_shield',
    'bomb_squad',
    'shovel_tool',
  ];

  const waveCount = Math.min(5, Math.floor(i / 5) + 2);
  const waves = Array.from({ length: waveCount }, (_, wIdx) => {
    const wNum = wIdx + 1;
    const enemyCount = 5 + Math.floor(i * 1.1) + wIdx * 2;

    const availableThiefTypes: ThiefUnitType[] = ['shiv_runner'];
    if (stageNum >= 1) availableThiefTypes.push('smg_raider');
    if (stageNum >= 3) availableThiefTypes.push('riot_breacher');
    if (stageNum >= 5) availableThiefTypes.push('assault_thief');
    if (stageNum >= 7) availableThiefTypes.push('demolition_saboteur');
    if (stageNum >= 12) availableThiefTypes.push('gadget_carrier');

    const enemiesInWave = Array.from({ length: Math.min(14, enemyCount) }, (_, eIdx) => {
      const type = availableThiefTypes[eIdx % availableThiefTypes.length];
      return {
        type,
        count: 1 + Math.floor(stageNum / 8),
        delay: eIdx * 2.2,
      };
    });

    return {
      waveNumber: wNum,
      enemies: enemiesInWave,
    };
  });

  return {
    stageNumber: stageNum,
    title: `Stage ${stageNum}: ${['Bank Plaza', 'Precinct Perimeter', 'Alleyway Heist', 'Subway Vault', 'Grand Syndicate'][i % 5]}`,
    modifier,
    lighting,
    startingFunds: 250 + Math.floor(i * 15),
    waves,
    unlockedUnits,
  };
});
