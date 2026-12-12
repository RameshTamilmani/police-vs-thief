import { PoliceUnitConfig, ThiefUnitConfig, StageConfig, PoliceUnitType, ThiefUnitType } from '../types';

export const POLICE_UNITS: Record<PoliceUnitType, PoliceUnitConfig> = {
  basic_pistol: {
    id: 'basic_pistol',
    name: 'Basic Pistol',
    cost: 60,
    hp: 160,
    range: 5,
    damage: 18,
    fireRate: 1.15,
    description: 'Standard issue sidearm officer with steady lane fire.',
    color: '#2563eb',
    cooldown: 3,
    role: 'Lane Fire',
    roleTip: 'Cheap peashooter with steady single-lane fire and a fast redeploy.',
  },
  shotgun_officer: {
    id: 'shotgun_officer',
    name: 'Shotgun Officer',
    cost: 115,
    hp: 250,
    range: 2.5,
    damage: 52,
    fireRate: 0.7,
    description: 'Close-range scatter blast effective against rushers.',
    color: '#1d4ed8',
    cooldown: 5,
    role: 'Knockback',
    roleTip: 'Buckshot hits every thief clustered within 2.5 tiles and shoves them back.',
  },
  patrol_officer: {
    id: 'patrol_officer',
    name: 'Patrol Rifle',
    cost: 145,
    hp: 280,
    range: 7,
    damage: 15,
    fireRate: 0.95,
    description: 'Balanced mid-to-long range semi-auto lane fire.',
    color: '#1e40af',
    cooldown: 5,
    role: 'Burst',
    roleTip: 'Repeater — fires rapid 3-round bursts for steady lane suppression.',
  },
  heavy_gunner: {
    id: 'heavy_gunner',
    name: 'Heavy Gunner',
    cost: 175,
    hp: 380,
    range: 6,
    damage: 12,
    fireRate: 3.0,
    description: 'Sustained rapid suppression fire with high stagger.',
    color: '#334155',
    cooldown: 7,
    role: 'Suppress',
    roleTip: 'Gatling spin-up ramps fire rate the longer it fires and shreds Breacher shields.',
  },
  grenade_launcher: {
    id: 'grenade_launcher',
    name: 'Grenade Specialist',
    cost: 200,
    hp: 230,
    range: 6.5,
    damage: 78,
    fireRate: 0.45,
    description: 'Launches explosive rounds damaging grouped targets in area.',
    color: '#b45309',
    cooldown: 10,
    role: 'Splash',
    roleTip: 'Lobbed shell sails over shields and scorches a 3x3 area.',
  },
  swat_sniper: {
    id: 'swat_sniper',
    name: 'Sniper Officer',
    cost: 250,
    hp: 190,
    range: 9.5,
    damage: 150,
    fireRate: 0.5,
    description: 'Full-lane precision sniper shot, lethal against armor.',
    color: '#d97706',
    cooldown: 12,
    role: 'Marksman',
    roleTip: 'Armor-piercing shot at the strongest threat in the lane, briefly stunning it.',
  },
  laser_cannon: {
    id: 'laser_cannon',
    name: 'Laser Cannon',
    cost: 300,
    hp: 320,
    range: 9.5,
    damage: 72,
    fireRate: 1.2,
    description: 'Futuristic plasma turret firing thick piercing energy beams.',
    color: '#dc2626',
    cooldown: 15,
    role: 'Pierce',
    roleTip: 'Beam pierces every thief in the lane at once and slows them with a shock.',
  },
  riot_shield: {
    id: 'riot_shield',
    name: 'Riot Shield',
    cost: 50,
    hp: 900,
    range: 0,
    damage: 0,
    fireRate: 0,
    description: 'Heavy ballistic barricade absorbing thief assaults.',
    color: '#0284c7',
    cooldown: 8,
    role: 'Wall',
    roleTip: 'Wall-nut barricade: soaks melee, reflects chip damage, and visibly wears as HP drops.',
  },
  bomb_squad: {
    id: 'bomb_squad',
    name: 'Bomb Squad Bot',
    cost: 75,
    hp: 180,
    range: 0,
    damage: 260,
    fireRate: 0,
    description: 'EOD unit that defuses planted C4 charges and stuns enemies.',
    color: '#16a34a',
    cooldown: 6,
    role: '3x3 Blast',
    roleTip: 'Arms quickly, then detonates in a huge 3x3 shockwave. Still defuses C4.',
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
    role: 'Refund',
    roleTip: 'Shovel — removes a deployed unit and refunds 75% of its dispatch cost.',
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
    hp: 380,
    speed: 0.18,
    damage: 34,
    attackRate: 1.0,
    reward: 50,
    color: '#7f1d1d',
    tier: 4,
    range: 0.55,
    shieldHp: 180,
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
  attack_hound: {
    id: 'attack_hound',
    name: 'Attack Hound',
    hp: 70,
    speed: 0.82,
    damage: 11,
    attackRate: 2.1,
    reward: 20,
    color: '#92400e',
    tier: 2,
    range: 0.45,
  },
  undead_shambler: {
    id: 'undead_shambler',
    name: 'Undead Shambler',
    hp: 300,
    speed: 0.13,
    damage: 30,
    attackRate: 0.7,
    reward: 60,
    color: '#4d7c0f',
    tier: 4,
    range: 0.5,
  },
  giant_enforcer: {
    id: 'giant_enforcer',
    name: 'Giant Enforcer',
    hp: 720,
    speed: 0.11,
    damage: 70,
    attackRate: 0.5,
    reward: 160,
    color: '#57534e',
    tier: 7,
    range: 0.95,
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
    const enemyCount = Math.min(18, 3 + Math.floor(stageNum * 0.5) + Math.floor(wIdx * 1.25));
    const compositionPool: ThiefUnitType[] = ['shiv_runner', 'shiv_runner', 'smg_raider'];
    if (stageNum >= 2) compositionPool.push('attack_hound');
    if (stageNum >= 3) compositionPool.push('riot_breacher');
    if (stageNum >= 4) compositionPool.push('undead_shambler');
    if (stageNum >= 5) compositionPool.push('assault_thief', 'smg_raider', 'attack_hound');
    if (stageNum >= 7) compositionPool.push('demolition_saboteur', 'undead_shambler');
    if (stageNum >= 8) compositionPool.push('giant_enforcer');
    if (stageNum >= 12) compositionPool.push('gadget_carrier', 'assault_thief', 'giant_enforcer');
    if (stageNum >= 16) compositionPool.push('undead_shambler', 'giant_enforcer', 'attack_hound');

    const spawnSpacing = Math.max(2.35, 4.4 - stageNum * 0.075);
    const enemiesInWave = Array.from({ length: enemyCount }, (_, eIdx) => {
      const poolIndex = (eIdx * 2 + wIdx * 3 + i) % compositionPool.length;
      const type = compositionPool[poolIndex];
      return {
        type,
        count: 1,
        delay: eIdx * spawnSpacing,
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
