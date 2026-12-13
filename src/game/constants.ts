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
  taser_officer: {
    id: 'taser_officer',
    name: 'Taser Officer',
    cost: 130,
    hp: 220,
    range: 4.5,
    damage: 24,
    fireRate: 0.9,
    description: 'Volt baton officer whose shock bolts stun and arc to a nearby foe.',
    color: '#0891b2',
    cooldown: 6,
    role: 'Stun Arc',
    roleTip: 'Shock bolt paralyzes the hit thief and leaps to one adjacent attacker.',
  },
  cryo_enforcer: {
    id: 'cryo_enforcer',
    name: 'Cryo Enforcer',
    cost: 210,
    hp: 300,
    range: 4.2,
    damage: 34,
    fireRate: 0.6,
    description: 'Flashbang/cryo launcher that chills whole rusher packs at close range.',
    color: '#0ea5e9',
    cooldown: 9,
    role: 'Cryo AoE',
    roleTip: 'Cryo round freezes every thief in a short radius, slowing their advance.',
  },
  recon_drone: {
    id: 'recon_drone',
    name: 'Recon Drone',
    cost: 190,
    hp: 260,
    range: 0,
    damage: 95,
    fireRate: 0.14,
    description: 'Spotter drone calling mortar strikes and boosting nearby fire rates.',
    color: '#7c3aed',
    cooldown: 8,
    role: 'Air Support',
    roleTip: 'Calls a mortar strike down a lane and speeds up police in its row and column.',
  },
  railgun_marksman: {
    id: 'railgun_marksman',
    name: 'Railgun Marksman',
    cost: 340,
    hp: 220,
    range: 9.5,
    damage: 130,
    fireRate: 0.42,
    description: 'Hyper-velocity railgun slug that punches through armor and shields.',
    color: '#a78bfa',
    cooldown: 14,
    role: 'Rail Beam',
    roleTip: 'Full-lane hyper-beam ignores breacher shields and pierces every target.',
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
    name: 'Attack Tiger',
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
  shadow_blinker: {
    id: 'shadow_blinker',
    name: 'Shadow Blinker',
    hp: 120,
    speed: 0.42,
    damage: 18,
    attackRate: 1.3,
    reward: 45,
    color: '#7e22ce',
    tier: 3,
    range: 0.5,
  },
  iron_juggernaut: {
    id: 'iron_juggernaut',
    name: 'Iron Juggernaut',
    hp: 950,
    speed: 0.08,
    damage: 85,
    attackRate: 0.45,
    reward: 200,
    color: '#44403c',
    tier: 8,
    range: 1.1,
    shieldHp: 220,
  },
  venom_stalker: {
    id: 'venom_stalker',
    name: 'Venom Tiger',
    hp: 130,
    speed: 0.66,
    damage: 12,
    attackRate: 1.6,
    reward: 40,
    color: '#65a30d',
    tier: 4,
    range: 3.2,
  },
  plague_zombie: {
    id: 'plague_zombie',
    name: 'Plague Zombie',
    hp: 240,
    speed: 0.15,
    damage: 22,
    attackRate: 0.8,
    reward: 55,
    color: '#3f6212',
    tier: 4,
    range: 0.55,
  },
  tesla_saboteur: {
    id: 'tesla_saboteur',
    name: 'Tesla Saboteur',
    hp: 210,
    speed: 0.3,
    damage: 16,
    attackRate: 1.1,
    reward: 85,
    color: '#06b6d4',
    tier: 6,
    range: 2.9,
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

/** The pre-stage seed chooser requires exactly this many police powers. */
export const LOADOUT_POWERS = 8;

/** Base roster is 8 combat powers so the choose-your-seeds screen is always satisfiable. */
const POLICE_UNLOCK_SCHEDULE: { stage: number; unit: PoliceUnitType }[] = [
  { stage: 3, unit: 'grenade_launcher' },
  { stage: 5, unit: 'swat_sniper' },
  { stage: 7, unit: 'recon_drone' },
  { stage: 9, unit: 'laser_cannon' },
  { stage: 11, unit: 'railgun_marksman' },
];

export function getStageUnlockedUnits(stageNumber: number): PoliceUnitType[] {
  const units: PoliceUnitType[] = [
    'basic_pistol',
    'shotgun_officer',
    'patrol_officer',
    'heavy_gunner',
    'taser_officer',
    'cryo_enforcer',
    'riot_shield',
    'bomb_squad',
    'shovel_tool',
  ];
  for (const entry of POLICE_UNLOCK_SCHEDULE) {
    if (stageNumber >= entry.stage) units.push(entry.unit);
  }
  return units;
}

/** Default seed pick: the most recently unlocked powers plus the shovel. */
export function getDefaultLoadout(unlockedUnits: PoliceUnitType[]): PoliceUnitType[] {
  const shovel = unlockedUnits.includes('shovel_tool');
  const combat = unlockedUnits.filter((unit) => unit !== 'shovel_tool');
  const chosen = combat.slice(-LOADOUT_POWERS);
  return [...chosen, ...(shovel ? (['shovel_tool'] as PoliceUnitType[]) : [])];
}

/** Exact stage population: 25 enemies on Stage 1, +5 every stage after (Stage 25 = 145). */
export function getStageEnemyTotal(stageNumber: number): number {
  const stage = Math.max(1, Math.min(25, stageNumber));
  return 25 + (stage - 1) * 5;
}

export const STAGES: StageConfig[] = Array.from({ length: 25 }, (_, i) => {
  const stageNum = i + 1;
  const lighting = LIGHTINGS[i % LIGHTINGS.length];
  const modifier = MODIFIERS[i % MODIFIERS.length];

  const unlockedUnits = getStageUnlockedUnits(stageNum);

  const totalEnemies = getStageEnemyTotal(stageNum);
  const compositionPool: ThiefUnitType[] = ['shiv_runner', 'shiv_runner', 'smg_raider'];
  if (stageNum >= 2) compositionPool.push('attack_hound');
  if (stageNum >= 3) compositionPool.push('riot_breacher', 'shadow_blinker');
  if (stageNum >= 4) compositionPool.push('undead_shambler');
  if (stageNum >= 5) compositionPool.push('assault_thief', 'smg_raider', 'attack_hound');
  if (stageNum >= 6) compositionPool.push('venom_stalker');
  if (stageNum >= 7) compositionPool.push('demolition_saboteur', 'undead_shambler');
  if (stageNum >= 8) compositionPool.push('giant_enforcer');
  if (stageNum >= 9) compositionPool.push('tesla_saboteur');
  if (stageNum >= 11) compositionPool.push('iron_juggernaut');
  if (stageNum >= 12) compositionPool.push('gadget_carrier', 'assault_thief', 'giant_enforcer');
  if (stageNum >= 13) compositionPool.push('plague_zombie', 'venom_stalker');
  if (stageNum >= 16) compositionPool.push('undead_shambler', 'iron_juggernaut', 'attack_hound', 'shadow_blinker');

  const enemyTypes: ThiefUnitType[] = Array.from(
    { length: totalEnemies },
    (_, eIdx) => compositionPool[(eIdx * 2 + stageNum) % compositionPool.length]
  );

  // Three waves, each opening with a slow one-by-one trickle and closing with a
  // simultaneous multi-lane rush; the final wave converts most of its enemies
  // into the biggest surge of the stage.
  const trickleRatios = [0.65, 0.5, 0.3];
  const rushAlerts = ['WAVE 1 INCOMING!', 'WAVE 2 INCOMING!', 'FINAL WAVE!'];
  const trickleSpacing = Math.max(1.1, 2.2 - stageNum * 0.03);
  const evenWave = Math.floor(totalEnemies / 3);
  const waveSizes = [evenWave, evenWave, totalEnemies - evenWave * 2];

  let cursor = 0;
  const waves = waveSizes.map((waveSize, wIdx) => {
    const waveTypes = enemyTypes.slice(cursor, cursor + waveSize);
    cursor += waveSize;
    const trickleCount = Math.max(1, Math.round(waveSize * trickleRatios[wIdx]));
    const rushDelay = 0.5 + trickleCount * trickleSpacing;
    const enemies = waveTypes.map((type, eIdx) => {
      const isRush = eIdx >= trickleCount;
      return {
        type,
        count: 1,
        delay: isRush ? rushDelay : 0.5 + eIdx * trickleSpacing,
        ...(isRush && eIdx === trickleCount ? { alert: rushAlerts[wIdx] } : {}),
      };
    });
    return {
      waveNumber: wIdx + 1,
      enemies,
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
