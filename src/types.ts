export type GamePhase = 'menu' | 'stage_select' | 'playing' | 'paused' | 'victory' | 'defeat' | 'stage_clear';

export type ControlMode = 'mouse' | 'gamepad';

export type PoliceUnitType =
  | 'basic_pistol'
  | 'shotgun_officer'
  | 'patrol_officer'
  | 'heavy_gunner'
  | 'grenade_launcher'
  | 'swat_sniper'
  | 'laser_cannon'
  | 'riot_shield'
  | 'bomb_squad'
  | 'shovel_tool';

export type ThiefUnitType =
  | 'shiv_runner'
  | 'smg_raider'
  | 'assault_thief'
  | 'riot_breacher'
  | 'demolition_saboteur'
  | 'gadget_carrier'
  | 'attack_hound'
  | 'undead_shambler'
  | 'giant_enforcer';

export interface PoliceUnitConfig {
  id: PoliceUnitType;
  name: string;
  cost: number;
  hp: number;
  range: number; // grid columns (1 to 9)
  damage: number;
  fireRate: number; // shots per second
  description: string;
  color: string;
  cooldown: number;
  /** Crisp 1-2 word tactical role shown on the dock card. */
  role: string;
  /** Short hover explanation of the unit's signature power. */
  roleTip: string;
}

export interface ThiefUnitConfig {
  id: ThiefUnitType;
  name: string;
  hp: number;
  speed: number;
  damage: number;
  attackRate: number;
  reward: number;
  color: string;
  tier: number;
  range?: number;
  shieldHp?: number;
}

export interface StageConfig {
  stageNumber: number;
  title: string;
  modifier: string;
  lighting: 'daylight' | 'dusk' | 'rain' | 'night' | 'convoy';
  startingFunds: number;
  waves: {
    waveNumber: number;
    enemies: { type: ThiefUnitType; count: number; delay: number }[];
  }[];
  unlockedUnits: PoliceUnitType[];
}

export interface PlacedPoliceUnit {
  id: string;
  type: PoliceUnitType;
  row: number; // 0 to 4
  col: number; // 0 to 8
  hp: number;
  maxHp: number;
  lastShotTime: number;
  /** Seconds until the next shot. Decremented with the clamped simulation dt. */
  attackCooldown?: number;
  /** Seconds until the next round of a patrol burst. */
  burstCooldown?: number;
  recoilUntil?: number;
  burstShotsLeft?: number;
  nextBurstAt?: number;
  spinUp?: number;
  armedAt?: number;
}

export interface ActiveThief {
  id: string;
  type: ThiefUnitType;
  row: number;
  x: number; // 0.0 (vault left) to 9.0 (spawn right)
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  attackRate: number;
  lastAttackTime: number;
  /** Seconds until the next attack, driven by the clamped simulation dt. */
  attackCooldown?: number;
  range: number;
  shieldHp?: number;
  hasC4?: boolean;
  c4Planted?: boolean;
  stunnedUntil?: number;
  slowedUntil?: number;
}

export interface PlantedC4 {
  id: string;
  row: number;
  col: number;
  timer: number; // seconds remaining
  maxTimer: number;
}

export interface DroppedFund {
  id: string;
  row: number;
  col: number;
  amount: number;
  createdAt: number;
  source?: 'sky' | 'console';
}

export interface Projectile {
  id: string;
  startX: number;
  targetX: number;
  x: number;
  row: number;
  speed: number;
  damage: number;
  fromThief?: boolean;
  isGrenade?: boolean;
  isLaser?: boolean;
  splashRadius?: number;
  color: string;
  /** Cosmetic side trails only; damage is still calculated from the parent projectile. */
  visualPellets?: number;
  /** Continues through every thief in the lane instead of stopping on first hit. */
  pierce?: boolean;
  /** Ignores rioter frontal shields and hits raw HP. */
  pierceShield?: boolean;
  /** Multiplier applied to breacher shield damage (heavy gunner suppression). */
  shieldShred?: number;
  /** Stun duration in ms applied on hit. */
  stunMs?: number;
  /** Slow duration in ms applied on hit. */
  slowMs?: number;
  /** Shotgun cone radius in columns; splashes every thief near impact. */
  coneRadius?: number;
  /** Push-back distance in columns applied to surviving thieves. */
  knockback?: number;
  hitIds?: string[];
}

export interface VisualBurst {
  id: string;
  x: number; // world X
  y: number;
  z: number;
  color: string;
  scale: number;
  createdAt: number;
  duration: number;
}

export interface GameProgress {
  unlockedStage: number;
  stageStars: Record<number, number>;
  stageScores: Record<number, number>;
}
