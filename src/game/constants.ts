import { PoliceUnitConfig, ThiefUnitConfig, StageConfig, PoliceUnitType, ThiefUnitType, FreePlayIntensity } from '../types';

export const POLICE_UNITS: Record<PoliceUnitType, PoliceUnitConfig> = {
  basic_pistol: {
    id: 'basic_pistol',
    name: 'Basic Pistol',
    cost: 60,
    hp: 200,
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
    hp: 310,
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
    hp: 350,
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
    hp: 475,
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
    hp: 290,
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
    hp: 240,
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
    hp: 400,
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
    hp: 275,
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
    hp: 375,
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
    hp: 325,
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
    hp: 275,
    range: 9.5,
    damage: 130,
    fireRate: 0.42,
    description: 'Hyper-velocity railgun slug that punches through armor and shields.',
    color: '#a78bfa',
    cooldown: 14,
    role: 'Rail Beam',
    roleTip: 'Full-lane hyper-beam ignores breacher shields and pierces every target.',
  },
  flashbang_trooper: {
    id: 'flashbang_trooper',
    name: 'Flashbang Trooper',
    cost: 190,
    hp: 270,
    range: 5.5,
    damage: 42,
    fireRate: 0.5,
    description: 'Lobs stun grenades that freeze packed breach teams in place.',
    color: '#eab308',
    cooldown: 8,
    role: 'Flash Stun',
    roleTip: 'Flashbang shell stuns every thief caught in the blast radius.',
  },
  apc_gunner: {
    id: 'apc_gunner',
    name: 'APC Gunner',
    cost: 240,
    hp: 600,
    range: 6.5,
    damage: 14,
    fireRate: 2.5,
    description: 'Armored suppression gunner mounted behind vehicle plating.',
    color: '#475569',
    cooldown: 9,
    role: 'Sustain',
    roleTip: 'Plated hull soaks hits while the mounted gun grinds down a lane.',
  },
  dual_wielder: {
    id: 'dual_wielder',
    name: 'Dual-Wield Marshal',
    cost: 135,
    hp: 240,
    range: 4.5,
    damage: 13,
    fireRate: 2.4,
    description: 'Twin-pistol marshal delivering a blistering double-tap cadence.',
    color: '#a16207',
    cooldown: 4,
    role: 'Twin Fire',
    roleTip: 'Synced sidearms fire rapid alternating pairs at close-mid range.',
  },
  breach_shotgunner: {
    id: 'breach_shotgunner',
    name: 'Breach Shotgunner',
    cost: 170,
    hp: 385,
    range: 3,
    damage: 66,
    fireRate: 0.6,
    description: 'Door-breaching CQB load that shoves whole clusters backward.',
    color: '#365314',
    cooldown: 6,
    role: 'Breach',
    roleTip: 'Heavy breaching shell blasts a wide cone and knocks survivors back.',
  },
  sentry_gunner: {
    id: 'sentry_gunner',
    name: 'Sentry Gunner',
    cost: 260,
    hp: 540,
    range: 7.5,
    damage: 16,
    fireRate: 2.2,
    description: 'Long-range sentry rig laying steady automatic lane fire.',
    color: '#0f766e',
    cooldown: 9,
    role: 'Sentry',
    roleTip: 'Tripod-fed automatic fire reaches deep down the row.',
  },
  incendiary_trooper: {
    id: 'incendiary_trooper',
    name: 'Incendiary Trooper',
    cost: 215,
    hp: 300,
    range: 6,
    damage: 64,
    fireRate: 0.42,
    description: 'Incendiary shells that torch a wide blast area over shields.',
    color: '#c2410c',
    cooldown: 10,
    role: 'Fireburst',
    roleTip: 'Fire shell splashes a wide area and sails over breacher shields.',
  },
  supply_officer: {
    id: 'supply_officer',
    name: 'Supply Quartermaster',
    cost: 150,
    hp: 300,
    range: 0,
    damage: 0,
    fireRate: 0.13,
    description: 'Logistics officer who keeps dispatch funds flowing during sieges.',
    color: '#65a30d',
    cooldown: 7,
    role: 'Economy',
    roleTip: 'Drops +25 dispatch funds every 7.5 seconds for as long as it stands.',
  },
  mortar_operator: {
    id: 'mortar_operator',
    name: 'Mortar Operator',
    cost: 290,
    hp: 265,
    range: 8.5,
    damage: 105,
    fireRate: 0.33,
    description: 'High-arc mortar team landing heavy shells on distant lanes.',
    color: '#52525b',
    cooldown: 12,
    role: 'Indirect',
    roleTip: 'Lobbed mortar round lands far down the row with heavy splash.',
  },
  riot_shield: {
    id: 'riot_shield',
    name: 'Riot Shield',
    cost: 50,
    hp: 1125,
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
    hp: 225,
    range: 0,
    damage: 260,
    fireRate: 0,
    description: 'EOD unit that defuses planted C4 charges and stuns enemies.',
    color: '#16a34a',
    cooldown: 6,
    role: '3x3 Blast',
    roleTip: 'Arms quickly, then detonates in a huge 3x3 shockwave. Still defuses C4.',
  },
  spike_strip: {
    id: 'spike_strip',
    name: 'Spike Strip',
    cost: 85,
    hp: 750,
    range: 0,
    damage: 22,
    fireRate: 0,
    description: 'Metallic tire spikes laid across a lane tile.',
    color: '#64748b',
    cooldown: 7,
    role: 'Tire Spike',
    roleTip: 'Slashes every thief that crosses it; punctures vehicle tires, killing their momentum.',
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
    reward: 50,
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
    reward: 75,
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
    reward: 100,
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
    reward: 125,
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
    reward: 150,
    color: '#ca8a04',
    tier: 6,
    range: 0.5,
  },
  undead_shambler: {
    id: 'undead_shambler',
    name: 'Undead Shambler',
    hp: 300,
    speed: 0.13,
    damage: 30,
    attackRate: 0.7,
    reward: 100,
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
    reward: 175,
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
    reward: 75,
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
  plague_zombie: {
    id: 'plague_zombie',
    name: 'Plague Zombie',
    hp: 240,
    speed: 0.15,
    damage: 22,
    attackRate: 0.8,
    reward: 100,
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
    reward: 150,
    color: '#06b6d4',
    tier: 6,
    range: 2.9,
  },
  vault_cracker: {
    id: 'vault_cracker',
    name: 'Vault Cracker',
    hp: 430,
    speed: 0.17,
    damage: 58,
    attackRate: 0.8,
    reward: 125,
    color: '#9a3412',
    tier: 5,
    range: 0.7,
  },
  syndicate_captain: {
    id: 'syndicate_captain',
    name: 'Syndicate Captain',
    hp: 330,
    speed: 0.26,
    damage: 28,
    attackRate: 1.1,
    reward: 150,
    color: '#3f3f46',
    tier: 6,
    range: 3.6,
  },
  getaway_cyclist: {
    id: 'getaway_cyclist',
    name: 'Getaway Cyclist',
    hp: 130,
    speed: 0.7,
    damage: 14,
    attackRate: 1.5,
    reward: 100,
    color: '#b45309',
    tier: 4,
    range: 0.5,
    vehicle: 'bike',
  },
  armored_van_raider: {
    id: 'armored_van_raider',
    name: 'Armored Van Raider',
    hp: 980,
    speed: 0.13,
    damage: 60,
    attackRate: 0.55,
    reward: 175,
    color: '#57534e',
    tier: 7,
    range: 2.8,
    shieldHp: 220,
    vehicle: 'van',
  },
  bone_sprinter: {
    id: 'bone_sprinter',
    name: 'Bone Sprinter',
    hp: 105,
    speed: 0.66,
    damage: 18,
    attackRate: 1.6,
    reward: 75,
    color: '#d6d3b4',
    tier: 3,
    range: 0.5,
  },
  toxic_bloater: {
    id: 'toxic_bloater',
    name: 'Toxic Bloater',
    hp: 460,
    speed: 0.1,
    damage: 34,
    attackRate: 0.6,
    reward: 125,
    color: '#4d7c0f',
    tier: 5,
    range: 0.6,
    deathBurst: 1.9,
  },
  titan_colossus: {
    id: 'titan_colossus',
    name: 'Titan Colossus',
    hp: 1250,
    speed: 0.07,
    damage: 95,
    attackRate: 0.42,
    reward: 200,
    color: '#3f3f46',
    tier: 9,
    range: 1.2,
    groundSlam: true,
  },
  warlord_goliath: {
    id: 'warlord_goliath',
    name: 'Warlord Goliath',
    hp: 1500,
    speed: 0.06,
    damage: 110,
    attackRate: 0.4,
    reward: 200,
    color: '#292524',
    tier: 10,
    range: 1.0,
    rally: true,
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

/** Campaign starts with this many combat powers so the picker is always satisfiable. */
export const STARTING_COMBAT_POWERS: PoliceUnitType[] = [
  'basic_pistol',
  'shotgun_officer',
  'patrol_officer',
  'heavy_gunner',
  'taser_officer',
  'cryo_enforcer',
  'riot_shield',
  'bomb_squad',
];

/**
 * Power progression. Clearing stage N unlocks the power listed for stage N + 1,
 * so the campaign alternates power drops with new syndicate enemy intel.
 */
const POLICE_UNLOCK_SCHEDULE: { stage: number; unit: PoliceUnitType }[] = [
  { stage: 2, unit: 'grenade_launcher' },
  // Counter to the vehicle wave that debuts on stage 4.
  { stage: 3, unit: 'spike_strip' },
  { stage: 4, unit: 'swat_sniper' },
  { stage: 6, unit: 'recon_drone' },
  { stage: 8, unit: 'laser_cannon' },
  { stage: 10, unit: 'railgun_marksman' },
  { stage: 12, unit: 'flashbang_trooper' },
  { stage: 14, unit: 'apc_gunner' },
  { stage: 16, unit: 'dual_wielder' },
  { stage: 18, unit: 'breach_shotgunner' },
  { stage: 20, unit: 'sentry_gunner' },
  { stage: 22, unit: 'incendiary_trooper' },
  { stage: 24, unit: 'supply_officer' },
  { stage: 25, unit: 'mortar_operator' },
];

/**
 * Enemy progression. Clearing stage N introduces the enemy listed for stage N + 1.
 * Stage 1 only fields baseline street criminals; each clear escalates the syndicate.
 */
const ENEMY_INTRO_SCHEDULE: { stage: number; unit: ThiefUnitType }[] = [
  { stage: 3, unit: 'shadow_blinker' },
  { stage: 4, unit: 'getaway_cyclist' },
  { stage: 5, unit: 'riot_breacher' },
  { stage: 6, unit: 'bone_sprinter' },
  { stage: 7, unit: 'gadget_carrier' },
  { stage: 8, unit: 'toxic_bloater' },
  { stage: 9, unit: 'assault_thief' },
  { stage: 10, unit: 'armored_van_raider' },
  { stage: 11, unit: 'demolition_saboteur' },
  { stage: 12, unit: 'titan_colossus' },
  { stage: 13, unit: 'undead_shambler' },
  { stage: 14, unit: 'warlord_goliath' },
  { stage: 15, unit: 'giant_enforcer' },
  { stage: 17, unit: 'tesla_saboteur' },
  { stage: 19, unit: 'plague_zombie' },
  { stage: 21, unit: 'iron_juggernaut' },
  { stage: 23, unit: 'vault_cracker' },
  { stage: 25, unit: 'syndicate_captain' },
];

export function getStageUnlockedUnits(stageNumber: number): PoliceUnitType[] {
  const units: PoliceUnitType[] = [...STARTING_COMBAT_POWERS];
  for (const entry of POLICE_UNLOCK_SCHEDULE) {
    if (stageNumber >= entry.stage) units.push(entry.unit);
  }
  units.push('shovel_tool');
  return units;
}

/** Powers that just became available when entering this stage (for NEW badges). */
export function getPowersUnlockedForStage(stageNumber: number): PoliceUnitType[] {
  return POLICE_UNLOCK_SCHEDULE.filter((entry) => entry.stage === stageNumber).map((entry) => entry.unit);
}

/** Power rewarded for clearing this stage (available on the next stage). */
export function getPowerUnlockedByClear(clearedStage: number): PoliceUnitType | null {
  return POLICE_UNLOCK_SCHEDULE.find((entry) => entry.stage === clearedStage + 1)?.unit ?? null;
}

/** Enemy type first fielded in this stage. */
export function getNewEnemyForStage(stageNumber: number): ThiefUnitType | null {
  return ENEMY_INTRO_SCHEDULE.find((entry) => entry.stage === stageNumber)?.unit ?? null;
}

/** Enemy type introduced by clearing this stage (debuts on the next stage). */
export function getEnemyIntroducedByClear(clearedStage: number): ThiefUnitType | null {
  return ENEMY_INTRO_SCHEDULE.find((entry) => entry.stage === clearedStage + 1)?.unit ?? null;
}

/** Enemy roster fielded on a campaign stage: baseline thugs plus everything introduced so far. */
export function getStageEnemyPool(stageNumber: number): ThiefUnitType[] {
  const pool: ThiefUnitType[] = ['shiv_runner', 'shiv_runner', 'smg_raider'];
  for (const entry of ENEMY_INTRO_SCHEDULE) {
    if (stageNumber >= entry.stage) pool.push(entry.unit);
  }
  return pool;
}

/** Default seed pick: the most recently unlocked powers plus the shovel. */
export function getDefaultLoadout(unlockedUnits: PoliceUnitType[]): PoliceUnitType[] {
  const shovel = unlockedUnits.includes('shovel_tool');
  const combat = unlockedUnits.filter((unit) => unit !== 'shovel_tool');
  const chosen = combat.slice(-LOADOUT_POWERS);
  return [...chosen, ...(shovel ? (['shovel_tool'] as PoliceUnitType[]) : [])];
}

export interface FreePlayConfig {
  label: string;
  description: string;
  startingFunds: number;
  waveGap: number;
  baseWaveSize: number;
  waveGrowth: number;
  maxWaveSize: number;
  spawnSpacing: number;
  hpMult: number;
  damageMult: number;
  speedMult: number;
}

export const FREE_PLAY_CONFIG: Record<FreePlayIntensity, FreePlayConfig> = {
  relaxed: {
    label: 'Relaxed Siege',
    description: 'Slow endless waves, softer syndicate, generous dispatch funds.',
    startingFunds: 450,
    waveGap: 26,
    baseWaveSize: 6,
    waveGrowth: 1.2,
    maxWaveSize: 18,
    spawnSpacing: 1.1,
    hpMult: 0.82,
    damageMult: 0.85,
    speedMult: 0.92,
  },
  standard: {
    label: 'Standard Siege',
    description: 'Steady endless escalation with the full syndicate roster.',
    startingFunds: 350,
    waveGap: 19,
    baseWaveSize: 8,
    waveGrowth: 1.6,
    maxWaveSize: 22,
    spawnSpacing: 0.85,
    hpMult: 1,
    damageMult: 1,
    speedMult: 1,
  },
  intense: {
    label: 'Intense Siege',
    description: 'Fast, packed waves with hardened syndicate elites. No breathing room.',
    startingFunds: 280,
    waveGap: 13,
    baseWaveSize: 10,
    waveGrowth: 2,
    maxWaveSize: 26,
    spawnSpacing: 0.65,
    hpMult: 1.2,
    damageMult: 1.12,
    speedMult: 1.06,
  },
};

/** Free Play draws from the whole syndicate roster, not just campaign intros. */
export function getFreePlayEnemyPool(): ThiefUnitType[] {
  const pool: ThiefUnitType[] = ['shiv_runner', 'shiv_runner', 'smg_raider'];
  for (const type of Object.keys(THIEF_UNITS) as ThiefUnitType[]) {
    if (type !== 'shiv_runner' && type !== 'smg_raider') pool.push(type);
  }
  return pool;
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
  // Only enemies already introduced by this stage can appear in its waves.
  const compositionPool: ThiefUnitType[] = getStageEnemyPool(stageNum);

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
