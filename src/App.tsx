import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  GamePhase,
  ControlMode,
  PoliceUnitType,
  ThiefUnitType,
  PlacedPoliceUnit,
  ActiveThief,
  DroppedFund,
  Projectile,
  PlantedC4,
  VisualBurst,
  GameProgress,
  FreePlayIntensity,
  StageConfig,
} from './types';
import {
  STAGES,
  POLICE_UNITS,
  THIEF_UNITS,
  getThiefSpeedForStage,
  getDefaultLoadout,
  LOADOUT_POWERS,
  GRID_SPACING_X,
  GRID_SPACING_Z,
  CONSOLE_FUND_INTERVAL_SECONDS,
  SKY_FUND_INTERVAL_SECONDS,
  FREE_PLAY_CONFIG,
  getFreePlayEnemyPool,
  getPowersUnlockedForStage,
  getPowerUnlockedByClear,
  getEnemyIntroducedByClear,
  getStageUnlockedUnits,
} from './game/constants';
import { ThreeSceneManager } from './game/ThreeScene';
import { audio } from './game/AudioSystem';
import { StageSelectorModal } from './components/StageSelectorModal';
import { GameHUD } from './components/GameHUD';
import { StageClearModal, GameOverModal, VictoryModal, PauseModal, LoadoutModal, FreePlayModal } from './components/Modals';
import { Shield } from 'lucide-react';

// Exact stage pacing clock (seconds): calm grace, relaxed trickle, then three
// fixed rush waves spaced 45 seconds apart.
const PREP_SECONDS = 15;
const WAVE1_RUSH_AT = 60;
const WAVE2_RUSH_AT = 105;
const FINAL_RUSH_AT = 150;
// Wall-clock duration of the enemy death fall before the corpse is cleaned up.
const DEATH_FALL_MS = 900;

/** Locks exactly 8 legal powers from a roster, keeping the requested order where possible. */
function composeStageLoadout(
  roster: PoliceUnitType[],
  nextLoadout: PoliceUnitType[]
): PoliceUnitType[] {
  const seen = new Set<PoliceUnitType>();
  const chosen: PoliceUnitType[] = [];
  for (const type of nextLoadout) {
    if (roster.includes(type) && !seen.has(type)) {
      seen.add(type);
      chosen.push(type);
    }
    if (chosen.length === LOADOUT_POWERS) break;
  }
  for (const type of roster) {
    if (chosen.length === LOADOUT_POWERS) break;
    if (!seen.has(type)) {
      seen.add(type);
      chosen.push(type);
    }
  }
  return [...chosen.slice(0, LOADOUT_POWERS), 'shovel_tool'];
}

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameShellRef = useRef<HTMLDivElement>(null);
  const sceneManagerRef = useRef<ThreeSceneManager | null>(null);

  const [progress, setProgress] = useState<GameProgress>(() => {
    try {
      const saved = localStorage.getItem('precinct_defense_progress');
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore
    }
    return { unlockedStage: 1, stageStars: {}, stageScores: {} };
  });

  const [currentStageNum, setCurrentStageNum] = useState<number>(1);
  const [gamePhase, setGamePhase] = useState<GamePhase>('menu');
  const [controlMode, setControlMode] = useState<ControlMode>('mouse');
  const [audioEnabled, setAudioEnabled] = useState<boolean>(true);
  const [gameSpeed, setGameSpeed] = useState<1 | 2>(1);
  const [isStageSelectOpen, setIsStageSelectOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState<string | null>(null);

  const [funds, setFunds] = useState<number>(250);
  const [score, setScore] = useState<number>(0);
  const [currentWave, setCurrentWave] = useState<number>(1);
  const [waveProgress, setWaveProgress] = useState<number>(0);
  const [waveIncoming, setWaveIncoming] = useState<boolean>(false);
  const [selectedUnitType, setSelectedUnitType] = useState<PoliceUnitType | null>('basic_pistol');
  const [plantedC4Count, setPlantedC4Count] = useState<number>(0);

  // Step 8: mandatory pre-stage seed picker, locked 8-power loadout and wave alerts.
  const [loadout, setLoadout] = useState<PoliceUnitType[]>(() => getDefaultLoadout(STAGES[0].unlockedUnits));
  const [picker, setPicker] = useState<{ stageNumber: number } | { freePlay: FreePlayIntensity } | null>(null);
  const [freePlayIntensity, setFreePlayIntensity] = useState<FreePlayIntensity | null>(null);
  const [isFreePlaySelectOpen, setIsFreePlaySelectOpen] = useState(false);
  const [waveAlert, setWaveAlert] = useState<string | null>(null);
  const [prepareSeconds, setPrepareSeconds] = useState<number>(PREP_SECONDS);
  const [enemiesRemaining, setEnemiesRemaining] = useState(0);
  const [activeEnemies, setActiveEnemies] = useState(0);
  const [stageKills, setStageKills] = useState(0);
  const [stageTarget, setStageTarget] = useState(0);
  const [vaultIntegrity, setVaultIntegrity] = useState(100);
  const [stageSummary, setStageSummary] = useState({ vaultIntegrity: 100, bonusFunds: 0, score: 0, defeated: 0 });
  const [stageUnlocks, setStageUnlocks] = useState<{ power: PoliceUnitType | null; enemy: ThiefUnitType | null }>({
    power: null,
    enemy: null,
  });

  // Simulation refs
  const unitsRef = useRef<PlacedPoliceUnit[]>([]);
  const thievesRef = useRef<ActiveThief[]>([]);
  const dropsRef = useRef<DroppedFund[]>([]);
  const pendingSkyBadgesRef = useRef<DroppedFund[]>([]);
  const skyBadgeTimerRef = useRef(0);
  const projectilesRef = useRef<Projectile[]>([]);
  const c4sRef = useRef<PlantedC4[]>([]);
  const burstsRef = useRef<VisualBurst[]>([]);
  const stageSpawnedRef = useRef(0);
  const stageKillsRef = useRef(0);
  const stageClockRef = useRef(0);
  const spawnCursorRef = useRef(0);
  const laneCursorRef = useRef(0);
  const waveAlertUntilRef = useRef(0);

  // Latest state refs so ThreeSceneManager callbacks never go stale
  const gamePhaseRef = useRef(gamePhase);
  gamePhaseRef.current = gamePhase;
  const selectedUnitRef = useRef(selectedUnitType);
  selectedUnitRef.current = selectedUnitType;
  const loadoutRef = useRef(loadout);
  loadoutRef.current = loadout;
  const fundsRef = useRef(funds);
  fundsRef.current = funds;
  const scoreRef = useRef(score);
  scoreRef.current = score;
  const controlModeRef = useRef(controlMode);
  controlModeRef.current = controlMode;
  const gameSpeedRef = useRef(gameSpeed);
  gameSpeedRef.current = gameSpeed;

  const freePlayStage = useMemo<StageConfig | null>(() => {
    if (!freePlayIntensity) return null;
    const config = FREE_PLAY_CONFIG[freePlayIntensity];
    return {
      stageNumber: 25,
      title: `Free Play: ${config.label}`,
      modifier: config.description,
      lighting: 'night',
      startingFunds: config.startingFunds,
      waves: [],
      unlockedUnits: getStageUnlockedUnits(25),
    };
  }, [freePlayIntensity]);

  const currentStage = freePlayStage ?? STAGES[currentStageNum - 1] ?? STAGES[0];
  const currentStageRef = useRef(currentStage);
  currentStageRef.current = currentStage;

  const toggleFullscreen = useCallback(async () => {
    const gameShell = gameShellRef.current;
    if (!gameShell) return;

    try {
      if (document.fullscreenElement === gameShell) {
        await document.exitFullscreen();
      } else {
        await gameShell.requestFullscreen();
      }
      setFullscreenError(null);
    } catch (error) {
      console.error('Unable to toggle fullscreen mode:', error);
      setFullscreenError('Fullscreen could not be changed. Check your browser permissions and try again.');
    }
  }, []);

  useEffect(() => {
    const syncFullscreenState = () => {
      setIsFullscreen(document.fullscreenElement === gameShellRef.current);
    };

    document.addEventListener('fullscreenchange', syncFullscreenState);
    return () => document.removeEventListener('fullscreenchange', syncFullscreenState);
  }, []);

  useEffect(() => {
    audio.setEnabled(audioEnabled);
  }, [audioEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem('precinct_defense_progress', JSON.stringify(progress));
    } catch {
      // Ignore
    }
  }, [progress]);

  // Sync ghost preview and controller cursor visibility
  useEffect(() => {
    if (!sceneManagerRef.current) return;
    sceneManagerRef.current.setSelectedGhost(
      gamePhase === 'playing' && controlMode === 'mouse' ? selectedUnitType : null
    );
    const pos = sceneManagerRef.current.getCursorPosition();
    sceneManagerRef.current.updateCursor(pos.row, pos.col, controlMode === 'gamepad' && gamePhase === 'playing');
  }, [selectedUnitType, controlMode, gamePhase]);

  const removeUnitAt = useCallback((row: number, col: number) => {
    if (gamePhaseRef.current !== 'playing') return false;
    const existingIndex = unitsRef.current.findIndex((u) => u.row === row && u.col === col);
    if (existingIndex >= 0) {
      const u = unitsRef.current[existingIndex];
      const config = POLICE_UNITS[u.type];
      const refund = Math.floor(config.cost * 0.75);
      setFunds((f) => f + refund);
      unitsRef.current.splice(existingIndex, 1);
      audio.playPlace();
      return true;
    }
    return false;
  }, []);

  const handleTileClick = useCallback(
    (row: number, col: number) => {
      if (gamePhaseRef.current !== 'playing') return;

      const existingIndex = unitsRef.current.findIndex((u) => u.row === row && u.col === col);
      const sel = selectedUnitRef.current;

      if (sel === 'shovel_tool') {
        if (existingIndex >= 0 && removeUnitAt(row, col)) setSelectedUnitType(null);
        return;
      }

      if (existingIndex >= 0) return;
      if (!sel) return;

      const config = POLICE_UNITS[sel];
      if (fundsRef.current < config.cost) return;

      setFunds((f) => f - config.cost);
      unitsRef.current.push({
        id: `u_${Date.now()}_${Math.random()}`,
        type: sel,
        row,
        col,
        hp: config.hp,
        maxHp: config.hp,
        lastShotTime: 0,
        attackCooldown: sel === 'supply_officer' ? 7.5 : undefined,
      });
      audio.playPlace();
      setSelectedUnitType(null);
    },
    [removeUnitAt]
  );

  const handleCollectDrop = useCallback((dropId?: string) => {
    const collectOne = (id: string) => {
      const finishCollection = () => {
        const idx = dropsRef.current.findIndex((drop) => drop.id === id);
        if (idx < 0) return;
        const [drop] = dropsRef.current.splice(idx, 1);
        setFunds((amount) => amount + drop.amount);
        audio.playCash();
      };
      const started = sceneManagerRef.current?.collectDrop(id, finishCollection) ?? false;
      if (!started) finishCollection();
    };

    if (dropId) collectOne(dropId);
    else [...dropsRef.current].forEach((drop) => collectOne(drop.id));
  }, []);

  // Initialize ThreeScene once
  useEffect(() => {
    if (!containerRef.current) return;
    const manager = new ThreeSceneManager(containerRef.current);
    sceneManagerRef.current = manager;

    manager.setCallbacks(
      (row, col) => {
        if (controlModeRef.current !== 'mouse') setControlMode('mouse');
        handleTileClick(row, col);
      },
      (dropId) => {
        handleCollectDrop(dropId);
      },
      (row, col) => {
        removeUnitAt(row, col);
      }
    );

    return () => {
      manager.dispose();
      sceneManagerRef.current = null;
    };
  }, [handleTileClick, handleCollectDrop, removeUnitAt]);

  useEffect(() => {
    if (sceneManagerRef.current) {
      sceneManagerRef.current.setLightingMode(currentStage.lighting);
    }
  }, [currentStage.lighting]);

  const startStage = useCallback((stageNum: number, nextLoadout: PoliceUnitType[]) => {
    setFreePlayIntensity(null);
    setCurrentStageNum(stageNum);
    const stage = STAGES[stageNum - 1] || STAGES[0];
    const roster: PoliceUnitType[] = stage.unlockedUnits.filter((type) => type !== 'shovel_tool');
    const stageLoadout = composeStageLoadout(roster, nextLoadout);
    setLoadout(stageLoadout);
    loadoutRef.current = stageLoadout;
    setFunds(stage.startingFunds);
    setScore(0);
    setCurrentWave(1);
    setWaveProgress(0);
    setWaveIncoming(false);
    setWaveAlert(null);
    setPrepareSeconds(PREP_SECONDS);
    const target = stage.waves.reduce(
      (sum, wave) => sum + wave.enemies.reduce((waveSum, enemy) => waveSum + enemy.count, 0),
      0
    );
    stageSpawnedRef.current = 0;
    stageKillsRef.current = 0;
    stageClockRef.current = 0;
    spawnCursorRef.current = 0;
    laneCursorRef.current = 0;
    waveAlertUntilRef.current = 0;
    setStageTarget(target);
    setStageKills(0);
    setEnemiesRemaining(target);
    setActiveEnemies(0);
    setVaultIntegrity(100);
    setStageSummary({ vaultIntegrity: 100, bonusFunds: 0, score: 0, defeated: 0 });
    setStageUnlocks({ power: null, enemy: null });
    unitsRef.current = [];
    thievesRef.current = [];
    dropsRef.current = [
      { id: 'init_1', row: 0, col: 4, amount: 25, createdAt: Date.now(), source: 'console' },
      { id: 'init_2', row: 2, col: 4, amount: 25, createdAt: Date.now(), source: 'console' },
      { id: 'init_3', row: 4, col: 4, amount: 25, createdAt: Date.now(), source: 'console' },
    ];
    pendingSkyBadgesRef.current = [];
    skyBadgeTimerRef.current = 0;
    c4sRef.current = [];
    setPlantedC4Count(0);
    projectilesRef.current = [];
    burstsRef.current = [];
    setSelectedUnitType(stageLoadout[0] ?? null);
    setGamePhase('playing');
    audio.playPlace();

    if (sceneManagerRef.current) {
      sceneManagerRef.current.setLightingMode(stage.lighting);
      sceneManagerRef.current.updateScene([], [], dropsRef.current, [], [], []);
    }
  }, []);

  const startFreePlay = useCallback((intensity: FreePlayIntensity, nextLoadout: PoliceUnitType[]) => {
    const config = FREE_PLAY_CONFIG[intensity];
    setFreePlayIntensity(intensity);
    // Free Play is a sandbox: the whole campaign arsenal and syndicate roster are on the table.
    const roster = getStageUnlockedUnits(25).filter((type) => type !== 'shovel_tool');
    const stageLoadout = composeStageLoadout(roster, nextLoadout);
    setLoadout(stageLoadout);
    loadoutRef.current = stageLoadout;
    setFunds(config.startingFunds);
    setScore(0);
    setCurrentWave(1);
    setWaveProgress(0);
    setWaveIncoming(false);
    setWaveAlert(null);
    setPrepareSeconds(PREP_SECONDS);
    stageSpawnedRef.current = 0;
    stageKillsRef.current = 0;
    stageClockRef.current = 0;
    spawnCursorRef.current = 0;
    laneCursorRef.current = 0;
    waveAlertUntilRef.current = 0;
    setStageTarget(0);
    setStageKills(0);
    setEnemiesRemaining(0);
    setActiveEnemies(0);
    setVaultIntegrity(100);
    setStageSummary({ vaultIntegrity: 100, bonusFunds: 0, score: 0, defeated: 0 });
    setStageUnlocks({ power: null, enemy: null });
    unitsRef.current = [];
    thievesRef.current = [];
    dropsRef.current = [
      { id: 'init_1', row: 0, col: 4, amount: 25, createdAt: Date.now(), source: 'console' },
      { id: 'init_2', row: 2, col: 4, amount: 25, createdAt: Date.now(), source: 'console' },
      { id: 'init_3', row: 4, col: 4, amount: 25, createdAt: Date.now(), source: 'console' },
    ];
    pendingSkyBadgesRef.current = [];
    skyBadgeTimerRef.current = 0;
    c4sRef.current = [];
    setPlantedC4Count(0);
    projectilesRef.current = [];
    burstsRef.current = [];
    setSelectedUnitType(stageLoadout[0] ?? null);
    setGamePhase('playing');
    audio.playPlace();

    if (sceneManagerRef.current) {
      sceneManagerRef.current.setLightingMode('night');
      sceneManagerRef.current.updateScene([], [], dropsRef.current, [], [], []);
    }
  }, []);

  /** Every fresh run must pass through the mandatory 8-power seed picker. */
  const requestStageStart = useCallback((stageNum: number) => {
    setPicker({ stageNumber: Math.max(1, Math.min(25, stageNum)) });
  }, []);

  const requestFreePlayStart = useCallback((intensity: FreePlayIntensity) => {
    setIsFreePlaySelectOpen(false);
    setPicker({ freePlay: intensity });
  }, []);

  const confirmLoadout = useCallback(
    (selected: PoliceUnitType[]) => {
      const pending = picker;
      if (!pending) return;
      setPicker(null);
      if ('freePlay' in pending) startFreePlay(pending.freePlay, selected);
      else startStage(pending.stageNumber, selected);
    },
    [picker, startFreePlay, startStage]
  );

  /** Replays the current mode with the locked loadout. */
  const restartRun = useCallback(() => {
    if (freePlayIntensity) startFreePlay(freePlayIntensity, loadoutRef.current);
    else startStage(currentStageRef.current.stageNumber, loadoutRef.current);
  }, [freePlayIntensity, startFreePlay, startStage]);

  // Main Simulation Loop
  useEffect(() => {
    if (gamePhase !== 'playing') return;

    let lastTime = performance.now();
    let badgeTimer = 0;
    const isFreePlay = freePlayIntensity !== null;
    const freeConfig = freePlayIntensity ? FREE_PLAY_CONFIG[freePlayIntensity] : null;
    const simStageNum = isFreePlay ? 25 : currentStageNum;
    const stageEnemiesTotal = currentStage.waves.reduce(
      (sum, wave) => sum + wave.enemies.reduce((waveSum, enemy) => waveSum + enemy.count, 0),
      0
    );
    let lastRemaining = -1;
    let lastActive = -1;
    let lastKills = -1;
    let lastWaveProgress = -1;
    let lastPrepareShown = PREP_SECONDS;
    let displayedWave = 1;
    const stageHpScale = isFreePlay
      ? freeConfig!.hpMult
      : 1 + (currentStageNum - 1) * 0.045;
    const stageDamageScale = isFreePlay
      ? freeConfig!.damageMult
      : 1 + (currentStageNum - 1) * 0.025;
    const stageSpeedScale = freeConfig?.speedMult ?? 1;

    // Campaign pacing: 0-15s calm preparation, 15-60s relaxed trickle, 60s
    // WAVE 1 rush, 105s WAVE 2 rush, 150s WAVE 3 final rush drawn from the
    // fixed stage quota. Free Play instead appends endless waves on a cadence.
    type ScheduledSpawn = { at: number; waveNumber: number; type: ThiefUnitType; alert?: string };
    const spawnSchedule: ScheduledSpawn[] = [];
    const waveBounds: { first: number; count: number }[] = [];

    if (!isFreePlay) {
      const enemyTypes = currentStage.waves.flatMap((wave) =>
        wave.enemies.flatMap((enemy) => Array.from({ length: enemy.count }, () => enemy.type))
      );
      const totalEnemies = Math.max(1, enemyTypes.length);
      // Quota shares per phase; the final wave always receives the remainder so
      // the released count matches the stage quota exactly.
      const trickleCount = Math.max(1, Math.round(totalEnemies * 0.3));
      const wave1RushCount = Math.max(1, Math.round(totalEnemies * 0.1));
      const steadyCount = Math.max(1, Math.round(totalEnemies * 0.15));
      const wave2RushCount = Math.max(1, Math.round(totalEnemies * 0.15));
      const escalateCount = Math.max(1, Math.round(totalEnemies * 0.12));
      const finalCount = Math.max(
        0,
        totalEnemies - (trickleCount + wave1RushCount + steadyCount + wave2RushCount + escalateCount)
      );

      let typeIdx = 0;
      const pushSpawn = (at: number, waveNumber: number, alert?: string) => {
        spawnSchedule.push({
          at,
          waveNumber,
          type: enemyTypes[typeIdx] ?? 'shiv_runner',
          ...(alert ? { alert } : {}),
        });
        typeIdx += 1;
      };

      // Each non-rush window lasts 45s with a 2s settle gap after its rush.
      const trickleSpan = WAVE1_RUSH_AT - PREP_SECONDS;
      const steadySpan = WAVE2_RUSH_AT - WAVE1_RUSH_AT - 4;
      const escalateSpan = FINAL_RUSH_AT - WAVE2_RUSH_AT - 4;

      waveBounds.push({ first: spawnSchedule.length, count: trickleCount + wave1RushCount });
      for (let i = 0; i < trickleCount; i++) pushSpawn(PREP_SECONDS + (i * trickleSpan) / trickleCount, 1);
      for (let i = 0; i < wave1RushCount; i++) pushSpawn(WAVE1_RUSH_AT, 1, i === 0 ? 'WAVE 1 INCOMING!' : undefined);

      waveBounds.push({ first: spawnSchedule.length, count: steadyCount + wave2RushCount });
      for (let i = 0; i < steadyCount; i++) pushSpawn(WAVE1_RUSH_AT + 2 + (i * steadySpan) / steadyCount, 2);
      for (let i = 0; i < wave2RushCount; i++) pushSpawn(WAVE2_RUSH_AT, 2, i === 0 ? 'WAVE 2 INCOMING!' : undefined);

      waveBounds.push({ first: spawnSchedule.length, count: escalateCount + finalCount });
      for (let i = 0; i < escalateCount; i++) pushSpawn(WAVE2_RUSH_AT + 2 + (i * escalateSpan) / escalateCount, 3);
      for (let i = 0; i < finalCount; i++) pushSpawn(FINAL_RUSH_AT, 3, i === 0 ? 'WAVE 3 INCOMING!' : undefined);
    }

    const MAX_CROWD = 60;
    const freePool = isFreePlay ? getFreePlayEnemyPool() : [];
    let freeNextWaveAt = PREP_SECONDS + 4;
    let freeWaveNumber = 0;

    // Endless Free Play pacing: append the next wave whenever its slot arrives.
    const appendFreePlayWave = (simTime: number) => {
      if (!freeConfig) return;
      freeWaveNumber += 1;
      const size = Math.min(
        freeConfig.maxWaveSize,
        Math.round(freeConfig.baseWaveSize + (freeWaveNumber - 1) * freeConfig.waveGrowth)
      );
      const first = spawnSchedule.length;
      for (let i = 0; i < size; i++) {
        spawnSchedule.push({
          at: simTime + i * freeConfig.spawnSpacing,
          waveNumber: freeWaveNumber,
          type: freePool[Math.floor(Math.random() * freePool.length)] ?? 'shiv_runner',
          ...(i === 0 ? { alert: `WAVE ${freeWaveNumber} INCOMING!` } : {}),
        });
      }
      waveBounds.push({ first, count: size });
      freeNextWaveAt = simTime + size * freeConfig.spawnSpacing + freeConfig.waveGap;
    };

    const interval = setInterval(() => {
      const now = performance.now();
      const elapsedSeconds = (now - lastTime) / 1000;
      const rawDt = Number.isFinite(elapsedSeconds) ? Math.min(0.1, Math.max(0, elapsedSeconds)) : 0.016;
      const speedMultiplier = Number.isFinite(gameSpeedRef.current) && gameSpeedRef.current > 0
        ? gameSpeedRef.current
        : 1;
      const dt = rawDt * speedMultiplier;
      lastTime = now;

      stageClockRef.current += dt;
      const simTime = stageClockRef.current;
      const prepareLeft = Math.max(0, Math.ceil(PREP_SECONDS - simTime));
      if (prepareLeft !== lastPrepareShown) {
        lastPrepareShown = prepareLeft;
        setPrepareSeconds(prepareLeft);
      }

      // 1. Periodic Dispatch Badge drops from the 3 Vault Consoles
      if (dropsRef.current.length < 8) badgeTimer += dt;
      if (badgeTimer >= CONSOLE_FUND_INTERVAL_SECONDS && dropsRef.current.length < 8) {
        badgeTimer -= CONSOLE_FUND_INTERVAL_SECONDS;
        const rows = [0, 2, 4];
        const r = rows[Math.floor(Math.random() * rows.length)];
        const c = 1 + Math.floor(Math.random() * 5);
        dropsRef.current.push({
          id: `drop_${now}_${Math.random()}`,
          row: r,
          col: c,
          amount: 25,
          createdAt: now,
          source: 'console',
        });
      }

      if (pendingSkyBadgesRef.current.length > 0 && dropsRef.current.length < 8) skyBadgeTimerRef.current += dt;
      if (skyBadgeTimerRef.current >= SKY_FUND_INTERVAL_SECONDS && pendingSkyBadgesRef.current.length > 0 && dropsRef.current.length < 8) {
        skyBadgeTimerRef.current -= SKY_FUND_INTERVAL_SECONDS;
        const pendingDrop = pendingSkyBadgesRef.current.shift()!;
        dropsRef.current.push({ ...pendingDrop, createdAt: now });
      }

      if (isFreePlay) {
        while (simTime >= freeNextWaveAt) appendFreePlayWave(simTime);
      }

      // 2. Spawn every due schedule entry this tick. Trickle entries arrive one
      // by one; all entries of a rush share one timestamp, so the entire group
      // floods multiple lanes simultaneously.
      const crowdRoom = Math.max(0, MAX_CROWD - thievesRef.current.filter((t) => t.hp > 0).length);
      let spawnedThisTick = 0;
      let rushAlert: string | null = null;
      while (
        spawnCursorRef.current < spawnSchedule.length &&
        spawnSchedule[spawnCursorRef.current].at <= simTime &&
        spawnedThisTick < crowdRoom
      ) {
        const entry = spawnSchedule[spawnCursorRef.current];
        spawnCursorRef.current += 1;
        spawnedThisTick += 1;
        if (entry.alert) rushAlert = entry.alert;
        const config = THIEF_UNITS[entry.type];
        const scaledHp = Math.round(config.hp * stageHpScale);
        thievesRef.current.push({
          id: `t_${now}_${spawnCursorRef.current}_${Math.random()}`,
          type: entry.type,
          row: laneCursorRef.current % 5,
          x: 8.8,
          hp: scaledHp,
          maxHp: scaledHp,
          speed: getThiefSpeedForStage(entry.type, simStageNum) * stageSpeedScale,
          damage: Math.round(config.damage * stageDamageScale),
          attackRate: config.attackRate,
          lastAttackTime: 0,
          attackCooldown: 0,
          range: config.range ?? 0.5,
          shieldHp: config.shieldHp,
          hasC4: entry.type === 'demolition_saboteur',
          c4Planted: false,
          lastHp: scaledHp,
        });
        laneCursorRef.current += 1;
        stageSpawnedRef.current += 1;
      }

      if (rushAlert) {
        waveAlertUntilRef.current = simTime + 3.2;
        setWaveAlert(rushAlert);
        setWaveIncoming(true);
      } else if (waveAlertUntilRef.current > 0 && simTime >= waveAlertUntilRef.current) {
        waveAlertUntilRef.current = 0;
        setWaveAlert(null);
        setWaveIncoming(false);
      }

      // 3. Update Projectiles
      for (let i = projectilesRef.current.length - 1; i >= 0; i--) {
        const p = projectilesRef.current[i];
        p.x += p.speed * dt;

        if (p.fromThief) {
          const hitUnit = unitsRef.current.find(
            (u) => u.row === p.row && Math.abs(u.col - p.x) < 0.45
          );
          if (hitUnit) {
            hitUnit.hp -= p.damage;
            burstsRef.current.push({
              id: `b_${now}_${Math.random()}`,
              x: (hitUnit.col - 4) * GRID_SPACING_X,
              y: 1.0,
              z: (hitUnit.row - 2) * GRID_SPACING_Z,
              color: hitUnit.type === 'riot_shield' ? '#38bdf8' : '#f97316',
              scale: 0.75,
              createdAt: now,
              duration: 180,
            });
            if (hitUnit.hp <= 0) {
              sceneManagerRef.current?.markUnitDefeated(hitUnit.id);
              unitsRef.current = unitsRef.current.filter((u) => u.id !== hitUnit.id);
            }
            projectilesRef.current.splice(i, 1);
            continue;
          }
          if (p.x < -0.5) {
            projectilesRef.current.splice(i, 1);
          }
        } else {
          // Piercing beams skip thieves they already damaged this pass.
          const hitThief = thievesRef.current.find(
            (t) =>
              t.hp > 0 &&
              t.row === p.row &&
              Math.abs(t.x - p.x) < 0.55 &&
              (!p.pierce || !(p.hitIds ?? []).includes(t.id))
          );
          if (hitThief) {
            if (p.isGrenade && p.splashRadius) {
              audio.playBomb(p.sourceType ?? 'grenade');
              thievesRef.current.forEach((t) => {
                if (t.hp <= 0) return;
                if (Math.abs(t.row - p.row) <= 1 && Math.abs(t.x - p.x) <= p.splashRadius!) {
                  // Lobbed shells sail over the breacher's frontal shield.
                  t.hp -= p.damage;
                  if (p.stunMs) t.stunnedUntil = Math.max(t.stunnedUntil ?? 0, now + p.stunMs);
                }
              });
              burstsRef.current.push({
                id: `b_${now}_${Math.random()}`,
                x: (p.x - 4) * GRID_SPACING_X,
                y: 0.8,
                z: (p.row - 2) * GRID_SPACING_Z,
                color: '#f97316',
                scale: 2.6,
                createdAt: now,
                duration: 380,
              });
              // Lingering scorch glow over the blast crater.
              burstsRef.current.push({
                id: `scorch_${now}_${Math.random()}`,
                x: (p.x - 4) * GRID_SPACING_X,
                y: 0.35,
                z: (p.row - 2) * GRID_SPACING_Z,
                color: '#f59e0b',
                scale: 1.7,
                createdAt: now,
                duration: 640,
              });
              projectilesRef.current.splice(i, 1);
              continue;
            }

            if (p.cryoRadius) {
              // Cryo round: chills every thief in the burst and nudges them back.
              thievesRef.current
                .filter((t) => t.hp > 0 && t.row === p.row && Math.abs(t.x - p.x) <= p.cryoRadius!)
                .forEach((t) => {
                  t.hp -= p.damage;
                  if (t.hp > 0) {
                    t.slowedUntil = Math.max(t.slowedUntil ?? 0, now + (p.slowMs ?? 2500));
                    t.x = Math.min(9.0, t.x + (p.knockback ?? 0));
                  }
                  burstsRef.current.push({
                    id: `b_${now}_${Math.random()}`,
                    x: (t.x - 4) * GRID_SPACING_X,
                    y: 1.0,
                    z: (t.row - 2) * GRID_SPACING_Z,
                    color: '#7dd3fc',
                    scale: 1.3,
                    createdAt: now,
                    duration: 240,
                  });
                });
              projectilesRef.current.splice(i, 1);
              continue;
            }

            if (p.coneRadius) {
              // Shotgun buckshot: hit the whole cluster and shove survivors back.
              thievesRef.current
                .filter((t) => t.hp > 0 && t.row === p.row && Math.abs(t.x - p.x) <= p.coneRadius!)
                .forEach((t) => {
                  t.hp -= p.damage;
                  if (t.hp > 0) t.x = Math.min(9.0, t.x + (p.knockback ?? 0));
                  burstsRef.current.push({
                    id: `b_${now}_${Math.random()}`,
                    x: (t.x - 4) * GRID_SPACING_X,
                    y: 1.0,
                    z: (t.row - 2) * GRID_SPACING_Z,
                    color: t.type === 'riot_breacher' && (t.shieldHp ?? 0) > 0 ? '#38bdf8' : '#fbbf24',
                    scale: 0.9,
                    createdAt: now,
                    duration: 170,
                  });
                });
              projectilesRef.current.splice(i, 1);
              continue;
            }

            if (p.pierce) {
              p.hitIds = p.hitIds ?? [];
              p.hitIds.push(hitThief.id);
              const shielded = hitThief.type === 'riot_breacher' && (hitThief.shieldHp ?? 0) > 0 && !p.pierceShield;
              if (shielded) hitThief.shieldHp = Math.max(0, (hitThief.shieldHp ?? 0) - p.damage);
              else hitThief.hp -= p.damage;
              if (p.slowMs) hitThief.slowedUntil = now + p.slowMs;
              burstsRef.current.push({
                id: `b_${now}_${Math.random()}`,
                x: (hitThief.x - 4) * GRID_SPACING_X,
                y: 1.05,
                z: (hitThief.row - 2) * GRID_SPACING_Z,
                color: '#22d3ee',
                scale: 1.15,
                createdAt: now,
                duration: 170,
              });
              // Keep flying: the beam damages every thief in the lane.
            } else {
              const shielded = hitThief.type === 'riot_breacher' && (hitThief.shieldHp ?? 0) > 0 && !p.pierceShield;
              if (shielded) {
                hitThief.shieldHp = Math.max(0, (hitThief.shieldHp ?? 0) - p.damage * (p.shieldShred ?? 1));
              } else {
                hitThief.hp -= p.damage;
              }
              if (p.stunMs) hitThief.stunnedUntil = Math.max(hitThief.stunnedUntil ?? 0, now + p.stunMs);
              if (p.arc) {
                // Taser bolt leaps to one nearby attacker at reduced power.
                const arcTarget = thievesRef.current.find(
                  (t) => t.hp > 0 && t.id !== hitThief.id && Math.abs(t.row - hitThief.row) <= 1 && Math.abs(t.x - hitThief.x) <= 1.35
                );
                if (arcTarget) {
                  arcTarget.hp -= p.damage * 0.6;
                  arcTarget.stunnedUntil = Math.max(arcTarget.stunnedUntil ?? 0, now + (p.stunMs ?? 600) * 0.7);
                  burstsRef.current.push({
                    id: `arc_${now}_${Math.random()}`,
                    x: (arcTarget.x - 4) * GRID_SPACING_X,
                    y: 1.05,
                    z: (arcTarget.row - 2) * GRID_SPACING_Z,
                    color: '#67e8f9',
                    scale: 1.2,
                    createdAt: now,
                    duration: 200,
                  });
                }
              }
              burstsRef.current.push({
                id: `b_${now}_${Math.random()}`,
                x: (hitThief.x - 4) * GRID_SPACING_X,
                y: 1.0,
                z: (hitThief.row - 2) * GRID_SPACING_Z,
                color: shielded ? '#38bdf8' : '#fb923c',
                scale: p.stunMs ? 1.3 : 0.8,
                createdAt: now,
                duration: 180,
              });
              projectilesRef.current.splice(i, 1);
              continue;
            }
          }
          if (p.x > 9.3) {
            projectilesRef.current.splice(i, 1);
          }
        }
      }

      // 4. Update Police Units (distinct PvZ-style tactical roles)
      unitsRef.current.forEach((u) => {
        const config = POLICE_UNITS[u.type];

        // Juggernaut stomps and shock locks freeze defenders briefly.
        if (u.stunnedUntil && now < u.stunnedUntil) return;

        // Spike Strip: static tire trap. Grinds every thief that crosses its tile;
        // vehicles take heavy puncture damage and lose their momentum.
        if (u.type === 'spike_strip') {
          thievesRef.current.forEach((t) => {
            if (t.hp <= 0 || t.row !== u.row || Math.abs(t.x - u.col) > 0.55) return;
            if (now < (t.spikeNextAt ?? 0)) return;
            const vehicle = Boolean(THIEF_UNITS[t.type].vehicle);
            t.spikeNextAt = now + (vehicle ? 420 : 620);
            t.hp -= vehicle ? config.damage * 3.2 : config.damage;
            if (vehicle) {
              t.spikeSlowUntil = now + 2600;
              t.stunnedUntil = Math.max(t.stunnedUntil ?? 0, now + 350);
              sceneManagerRef.current?.spawnVehicleSparks(t.x, t.row);
            } else {
              t.spikeSlowUntil = Math.max(t.spikeSlowUntil ?? 0, now + 900);
            }
            burstsRef.current.push({
              id: `spike_${now}_${Math.random()}`,
              x: (t.x - 4) * GRID_SPACING_X,
              y: 0.35,
              z: (t.row - 2) * GRID_SPACING_Z,
              color: vehicle ? '#fbbf24' : '#94a3b8',
              scale: vehicle ? 1.1 : 0.65,
              createdAt: now,
              duration: 180,
            });
          });
          return;
        }

        // Bomb Squad Bot: EOD defusal, then contact-trigger 3x3 demolition charge.
        if (u.type === 'bomb_squad') {
          for (let ci = c4sRef.current.length - 1; ci >= 0; ci--) {
            const c4 = c4sRef.current[ci];
            if (Math.abs(c4.row - u.row) <= 1 && Math.abs(c4.col - u.col) <= 2.2) {
              c4sRef.current.splice(ci, 1);
              setPlantedC4Count(c4sRef.current.length);
              setFunds((f) => f + 25);
              audio.playCash();
              burstsRef.current.push({
                id: `b_${now}_${Math.random()}`,
                x: (c4.col - 4) * GRID_SPACING_X,
                y: 0.6,
                z: (c4.row - 2) * GRID_SPACING_Z,
                color: '#22c55e',
                scale: 1.4,
                createdAt: now,
                duration: 280,
              });
            }
          }

          if (u.armedAt === undefined) u.armedAt = now + 1200;
          if (now >= u.armedAt) {
            const blastTargets = thievesRef.current.filter(
              (t) => t.hp > 0 && Math.abs(t.row - u.row) <= 1 && Math.abs(t.x - u.col) <= 1.6
            );
            if (blastTargets.length > 0) {
              audio.playBomb('bomb_squad');
              blastTargets.forEach((t) => {
                t.hp -= config.damage;
                t.stunnedUntil = now + 500;
              });
              const bx = (u.col - 4) * GRID_SPACING_X;
              const bz = (u.row - 2) * GRID_SPACING_Z;
              burstsRef.current.push({
                id: `bomb_${now}_${Math.random()}`,
                x: bx,
                y: 0.9,
                z: bz,
                color: '#fb923c',
                scale: 3.4,
                createdAt: now,
                duration: 460,
              });
              burstsRef.current.push({
                id: `bomb_scorch_${now}_${Math.random()}`,
                x: bx,
                y: 0.3,
                z: bz,
                color: '#f59e0b',
                scale: 2.1,
                createdAt: now,
                duration: 720,
              });
              sceneManagerRef.current?.markUnitDefeated(u.id);
              unitsRef.current = unitsRef.current.filter((unit) => unit.id !== u.id);
            }
          }
          return;
        }

        // Recon Drone: no direct gun; calls a mortar strike down a lane on a slow timer.
        if (u.type === 'recon_drone') {
          if (!Number.isFinite(u.attackCooldown) || (u.attackCooldown ?? 0) < 0) u.attackCooldown = 0;
          u.attackCooldown = Math.max(0, (u.attackCooldown ?? 0) - dt);
          if ((u.attackCooldown ?? 0) > 0) return;
          const strikeTarget = thievesRef.current.filter((t) => t.hp > 0).sort((a, b) => a.x - b.x)[0];
          if (!strikeTarget) {
            u.attackCooldown = 0.4;
            return;
          }
          u.attackCooldown = 1 / Math.max(0.05, config.fireRate);
          u.lastShotTime = now;
          projectilesRef.current.push({
            id: `p_${now}_${Math.random()}`,
            startX: u.col + 0.4,
            targetX: strikeTarget.x,
            x: u.col + 0.4,
            row: strikeTarget.row,
            speed: 5.5,
            damage: config.damage,
            isGrenade: true,
            splashRadius: 2.1,
            sourceType: 'drone',
            color: '#a78bfa',
            visualPellets: 0,
          });
          burstsRef.current.push({
            id: `drone_${now}_${Math.random()}`,
            x: (u.col - 4) * GRID_SPACING_X,
            y: 1.3,
            z: (u.row - 2) * GRID_SPACING_Z,
            color: '#a78bfa',
            scale: 0.9,
            createdAt: now,
            duration: 220,
          });
          return;
        }

        // Supply Officer: no gun; drops +25 dispatch funds on a fixed 7.5s cycle.
        if (u.type === 'supply_officer') {
          if (u.attackCooldown === undefined) {
            u.attackCooldown = 7.5;
            return;
          }
          u.attackCooldown = Math.max(0, u.attackCooldown - dt);
          if (u.attackCooldown <= 0) {
            u.attackCooldown = 7.5;
            setFunds((f) => f + 25);
            audio.playCash();
            burstsRef.current.push({
              id: `supply_${now}_${Math.random()}`,
              x: (u.col - 4) * GRID_SPACING_X,
              y: 1.1,
              z: (u.row - 2) * GRID_SPACING_Z,
              color: '#facc15',
              scale: 0.9,
              createdAt: now,
              duration: 260,
            });
          }
          return;
        }

        // Riot Shield is a pure barricade: no gun attack.
        if (u.type === 'riot_shield' || config.range <= 0) return;

        // Attack clocks advance with the clamped simulation dt, so speed toggles,
        // tab throttling and long fights can never strand a shooter on a stale timer.
        if (!Number.isFinite(u.attackCooldown) || (u.attackCooldown ?? 0) < 0) u.attackCooldown = 0;
        if (!Number.isFinite(u.burstCooldown) || (u.burstCooldown ?? 0) < 0) u.burstCooldown = 0;
        u.attackCooldown = Math.max(0, (u.attackCooldown ?? 0) - dt);
        u.burstCooldown = Math.max(0, (u.burstCooldown ?? 0) - dt);

        const inRange = thievesRef.current.filter(
          (t) => t.hp > 0 && t.row === u.row && t.x >= u.col - 0.3 && t.x <= u.col + config.range
        );
        const pickTarget = () =>
          u.type === 'swat_sniper'
            ? [...inRange].sort((a, b) => b.hp - a.hp || a.x - b.x)[0]
            : [...inRange].sort((a, b) => a.x - b.x)[0];

        const fireAt = (shotTarget: ActiveThief) => {
          if (u.type === 'railgun_marksman') {
            // Hyper-velocity rail slug: full-lane pierce, ignores breacher shields.
            projectilesRef.current.push({
              id: `p_${now}_${Math.random()}`,
              startX: u.col + 0.4,
              targetX: 9.5,
              x: u.col + 0.4,
              row: u.row,
              speed: 34,
              damage: config.damage,
              isRail: true,
              pierce: true,
              pierceShield: true,
              shieldShred: 3,
              color: '#a78bfa',
              visualPellets: 0,
            });
            return;
          }
          if (u.type === 'taser_officer') {
            projectilesRef.current.push({
              id: `p_${now}_${Math.random()}`,
              startX: u.col + 0.4,
              targetX: shotTarget.x,
              x: u.col + 0.4,
              row: u.row,
              speed: 16,
              damage: config.damage,
              stunMs: 800,
              arc: true,
              color: '#67e8f9',
              visualPellets: 0,
            });
            return;
          }
          if (u.type === 'cryo_enforcer') {
            projectilesRef.current.push({
              id: `p_${now}_${Math.random()}`,
              startX: u.col + 0.4,
              targetX: shotTarget.x + 0.4,
              x: u.col + 0.4,
              row: u.row,
              speed: 13,
              damage: config.damage,
              cryoRadius: 2.1,
              slowMs: 2600,
              knockback: 0.18,
              color: '#7dd3fc',
              visualPellets: 2,
            });
            return;
          }
          if (u.type === 'laser_cannon') {
            // Piercing beam: keeps travelling and hits every thief in the lane.
            projectilesRef.current.push({
              id: `p_${now}_${Math.random()}`,
              startX: u.col + 0.4,
              targetX: 9.5,
              x: u.col + 0.4,
              row: u.row,
              speed: 26,
              damage: config.damage,
              isLaser: true,
              pierce: true,
              pierceShield: true,
              slowMs: 1500,
              color: '#22d3ee',
              visualPellets: 0,
            });
            return;
          }
          if (u.type === 'flashbang_trooper') {
            // Flashbang shell: stuns the whole cluster it lands in.
            projectilesRef.current.push({
              id: `p_${now}_${Math.random()}`,
              startX: u.col + 0.4,
              targetX: shotTarget.x,
              x: u.col + 0.4,
              row: u.row,
              speed: 7,
              damage: config.damage,
              isGrenade: true,
              splashRadius: 2.2,
              stunMs: 1600,
              sourceType: 'flashbang',
              color: '#e0f2fe',
              visualPellets: 0,
            });
            return;
          }
          if (u.type === 'mortar_operator') {
            // Indirect shell arcs down the lane with the widest blast radius.
            projectilesRef.current.push({
              id: `p_${now}_${Math.random()}`,
              startX: u.col + 0.4,
              targetX: shotTarget.x,
              x: u.col + 0.4,
              row: u.row,
              speed: 5.5,
              damage: config.damage,
              isGrenade: true,
              splashRadius: 2.6,
              sourceType: 'mortar',
              color: '#f97316',
              visualPellets: 0,
            });
            return;
          }
          if (u.type === 'incendiary_trooper') {
            // Incendiary burst: fast arcing shell with a burning splash.
            projectilesRef.current.push({
              id: `p_${now}_${Math.random()}`,
              startX: u.col + 0.4,
              targetX: shotTarget.x,
              x: u.col + 0.4,
              row: u.row,
              speed: 7.5,
              damage: config.damage,
              isGrenade: true,
              splashRadius: 2.0,
              sourceType: 'incendiary',
              color: '#ef4444',
              visualPellets: 0,
            });
            return;
          }
          if (u.type === 'breach_shotgunner') {
            // Door-breacher spread: wide cone that shoves survivors back.
            projectilesRef.current.push({
              id: `p_${now}_${Math.random()}`,
              startX: u.col + 0.4,
              targetX: shotTarget.x,
              x: u.col + 0.4,
              row: u.row,
              speed: 14,
              damage: config.damage,
              coneRadius: 3.1,
              knockback: 0.5,
              color: '#fb923c',
              visualPellets: 6,
            });
            return;
          }

          projectilesRef.current.push({
            id: `p_${now}_${Math.random()}`,
            startX: u.col + 0.4,
            targetX: shotTarget.x,
            x: u.col + 0.4,
            row: u.row,
            speed: u.type === 'swat_sniper' ? 24 : u.type === 'grenade_launcher' ? 6.5 : u.type === 'shotgun_officer' ? 14 : 11,
            damage: config.damage,
            isGrenade: u.type === 'grenade_launcher',
            splashRadius: u.type === 'grenade_launcher' ? 1.9 : undefined,
            sourceType: u.type === 'grenade_launcher' ? 'grenade' : undefined,
            coneRadius: u.type === 'shotgun_officer' ? 2.5 : undefined,
            knockback: u.type === 'shotgun_officer' ? 0.35 : undefined,
            shieldShred: u.type === 'heavy_gunner' ? 2.2 : undefined,
            pierceShield: u.type === 'swat_sniper' ? true : undefined,
            stunMs: u.type === 'swat_sniper' ? 650 : undefined,
            color: u.type === 'swat_sniper' ? '#facc15' : '#38bdf8',
            visualPellets: u.type === 'shotgun_officer' ? 5 : u.type === 'patrol_officer' ? 2 : u.type === 'heavy_gunner' ? 3 : 0,
          });
        };

        // Invariant guard: a live shooter in range must always have a valid, ticking clock.
        const target = pickTarget();
        if (!target) {
          u.burstShotsLeft = 0;
          u.burstCooldown = 0;
          if (u.type === 'heavy_gunner') u.spinUp = Math.max(0, (u.spinUp ?? 0) - dt * 2.4);
          return;
        }

        // Patrol Rifle: rounds 2 and 3 of the burst fire on a short dt cadence.
        if ((u.burstShotsLeft ?? 0) > 0) {
          if ((u.burstCooldown ?? 0) > 0) return;
          fireAt(target);
          u.burstShotsLeft = (u.burstShotsLeft ?? 1) - 1;
          u.burstCooldown = 0.09;
          u.recoilUntil = now + 70;
          return;
        }

        if ((u.attackCooldown ?? 0) > 0) return;

        // Gatling fire rate ramps with sustained fire; drone support and EMP jams modulate it.
        const hasDroneSupport = unitsRef.current.some(
          (d) => d.type === 'recon_drone' && d.id !== u.id && (d.row === u.row || d.col === u.col)
        );
        const empJammed = u.empUntil && now < u.empUntil ? 0.35 : 1;
        const effectiveRate =
          (u.type === 'heavy_gunner' ? config.fireRate * (1 + (u.spinUp ?? 0)) : config.fireRate) *
          (hasDroneSupport ? 1.2 : 1) *
          empJammed;
        const safeRate = Math.max(0.05, Number.isFinite(effectiveRate) ? effectiveRate : config.fireRate);
        u.attackCooldown = 1 / safeRate;
        u.lastShotTime = now;
        u.recoilUntil = now + 90;
        audio.playShot(u.type);

        if (u.type === 'patrol_officer') {
          u.burstShotsLeft = 2;
          u.burstCooldown = 0.09;
        }
        if (u.type === 'heavy_gunner') u.spinUp = Math.min(1.4, (u.spinUp ?? 0) + 0.22);

        // Muzzle flash burst
        burstsRef.current.push({
          id: `mf_${now}_${Math.random()}`,
          x: (u.col - 4) * GRID_SPACING_X + 0.75,
          y: 1.05,
          z: (u.row - 2) * GRID_SPACING_Z,
          color: u.type === 'laser_cannon' ? '#22d3ee' : '#fbbf24',
          scale: 0.65,
          createdAt: now,
          duration: 110,
        });

        fireAt(target);
      });

      // 5. Update Thieves (Move, Attack, Plant C4)
      for (let i = thievesRef.current.length - 1; i >= 0; i--) {
        const t = thievesRef.current[i];

        if (t.hp <= 0) {
          if (t.dyingSince === undefined) {
            // First frame at 0 HP: award the kill once, then hold the body in a
            // dying state while the scene plays its fall. It cannot move or
            // attack again, and it is cleaned up only after the fall lands.
            t.dyingSince = now;
            t.dyingUntil = now + DEATH_FALL_MS;
            const config = THIEF_UNITS[t.type];
            stageKillsRef.current += 1;
            setScore((s) => s + config.reward * 2);
            pendingSkyBadgesRef.current.push({
              id: `td_${now}_${Math.random()}`,
              row: t.row,
              col: Math.max(0, Math.min(8, Math.round(t.x))),
              amount: config.reward,
              createdAt: now,
              source: 'sky',
            });
            // Plague Zombie raises one weak runner from its corpse.
            if (t.type === 'plague_zombie') {
              const raised = THIEF_UNITS.shiv_runner;
              const raisedHp = Math.max(18, Math.round(raised.hp * 0.5 * stageHpScale));
              thievesRef.current.push({
                id: `rise_${now}_${Math.random()}`,
                type: 'shiv_runner',
                row: t.row,
                x: Math.min(8.8, t.x + 0.2),
                hp: raisedHp,
                maxHp: raisedHp,
                speed: getThiefSpeedForStage('shiv_runner', currentStageNum),
                damage: Math.round(raised.damage * stageDamageScale),
                attackRate: raised.attackRate,
                lastAttackTime: 0,
                attackCooldown: 0.4,
                range: raised.range ?? 0.5,
                lastHp: raisedHp,
                summoned: true,
              });
              burstsRef.current.push({
                id: `rise_${now}_${Math.random()}`,
                x: (t.x - 4) * GRID_SPACING_X,
                y: 0.6,
                z: (t.row - 2) * GRID_SPACING_Z,
                color: '#84cc16',
                scale: 1.6,
                createdAt: now,
                duration: 420,
              });
            }
            // Toxic Bloater ruptures into a caustic cloud that chokes nearby officers.
            if (t.type === 'toxic_bloater') {
              const burstRadius = config.deathBurst ?? 1.9;
              const choked = unitsRef.current.filter(
                (u) => Math.abs(u.row - t.row) <= 1 && Math.abs(u.col - t.x) <= burstRadius
              );
              choked.forEach((u) => {
                u.hp -= 70;
                u.stunnedUntil = Math.max(u.stunnedUntil ?? 0, now + 1400);
              });
              const deadIds = new Set(choked.filter((u) => u.hp <= 0).map((u) => u.id));
              if (deadIds.size > 0) {
                deadIds.forEach((id) => sceneManagerRef.current?.markUnitDefeated(id));
                unitsRef.current = unitsRef.current.filter((u) => !deadIds.has(u.id));
              }
              sceneManagerRef.current?.spawnToxicBurst(t.x, t.row);
              burstsRef.current.push({
                id: `toxic_${now}_${Math.random()}`,
                x: (t.x - 4) * GRID_SPACING_X,
                y: 0.7,
                z: (t.row - 2) * GRID_SPACING_Z,
                color: '#84cc16',
                scale: 2.4,
                createdAt: now,
                duration: 520,
              });
            }
          } else if (now >= (t.dyingUntil ?? 0)) {
            thievesRef.current.splice(i, 1);
          }
          continue;
        }

        // Shadow Blinker phases forward with an afterimage trail when shot.
        if (t.type === 'shadow_blinker') {
          if (t.hp < (t.lastHp ?? t.hp) && (t.dashCooldown ?? 0) <= 0) {
            const originX = t.x;
            t.x = Math.max(-0.1, t.x - 0.85);
            t.dashCooldown = 2600;
            for (let ghost = 0; ghost < 3; ghost++) {
              burstsRef.current.push({
                id: `blink_${now}_${ghost}_${Math.random()}`,
                x: (originX - ghost * 0.28 - 4) * GRID_SPACING_X,
                y: 1.0,
                z: (t.row - 2) * GRID_SPACING_Z,
                color: '#a855f7',
                scale: 0.95 - ghost * 0.16,
                createdAt: now,
                duration: 260 + ghost * 60,
              });
            }
          }
          t.lastHp = t.hp;
          t.dashCooldown = Math.max(0, (t.dashCooldown ?? 0) - dt * 1000);
        }

        if (t.stunnedUntil && now < t.stunnedUntil) {
          continue;
        }

        if (!Number.isFinite(t.attackCooldown) || (t.attackCooldown ?? 0) < 0) t.attackCooldown = 0;
        t.attackCooldown = Math.max(0, (t.attackCooldown ?? 0) - dt);

        // Iron Juggernaut seismic stomp: shakes and stuns nearby defenders.
        // The Titan Colossus slams harder but recovers more slowly.
        if (t.type === 'iron_juggernaut' || t.type === 'titan_colossus') {
          const isTitan = t.type === 'titan_colossus';
          t.stompCooldown = Math.max(0, (t.stompCooldown ?? 0) - dt * 1000);
          if ((t.stompCooldown ?? 0) <= 0) {
            const shaken = unitsRef.current.filter(
              (u) => Math.abs(u.row - t.row) <= 1 && Math.abs(u.col - t.x) <= (isTitan ? 2.8 : 2.3)
            );
            if (shaken.length > 0) {
              t.stompCooldown = isTitan ? 6200 : 5200;
              shaken.forEach((u) => { u.stunnedUntil = Math.max(u.stunnedUntil ?? 0, now + (isTitan ? 1300 : 1000)); });
              burstsRef.current.push({
                id: `stomp_${now}_${Math.random()}`,
                x: (t.x - 4) * GRID_SPACING_X,
                y: 0.55,
                z: (t.row - 2) * GRID_SPACING_Z,
                color: '#a8a29e',
                scale: isTitan ? 4.0 : 3.2,
                createdAt: now,
                duration: 480,
              });
            }
          }
        }

        // Tesla Saboteur EMP pulse jams the trigger cadence of nearby police.
        if (t.type === 'tesla_saboteur') {
          t.empCooldown = Math.max(0, (t.empCooldown ?? 0) - dt * 1000);
          if ((t.empCooldown ?? 0) <= 0) {
            const jammed = unitsRef.current.filter(
              (u) => Math.abs(u.row - t.row) <= 1 && Math.abs(u.col - t.x) <= 3
            );
            if (jammed.length > 0) {
              t.empCooldown = 4200;
              jammed.forEach((u) => { u.empUntil = Math.max(u.empUntil ?? 0, now + 2300); });
              for (let spark = 0; spark < 3; spark++) {
                burstsRef.current.push({
                  id: `emp_${now}_${spark}_${Math.random()}`,
                  x: (t.x - 4) * GRID_SPACING_X - spark * 0.6,
                  y: 1.0,
                  z: (t.row - 2) * GRID_SPACING_Z,
                  color: '#22d3ee',
                  scale: 1.5 - spark * 0.2,
                  createdAt: now,
                  duration: 320 + spark * 60,
                });
              }
            }
          }
        }

        // Saboteur plants C4 when reaching column <= 5
        if (t.type === 'demolition_saboteur' && !t.c4Planted && t.x <= 5.2) {
          t.c4Planted = true;
          c4sRef.current.push({
            id: `c4_${now}_${Math.random()}`,
            row: t.row,
            col: Math.max(0, Math.min(8, Math.round(t.x))),
            timer: 8.0,
            maxTimer: 8.0,
          });
          setPlantedC4Count(c4sRef.current.length);
        }

        // Find closest police unit in front of thief within thief's attack range.
        // Spike strips are passive hazards, never a target.
        const targetUnit = unitsRef.current
          .filter((u) => u.type !== 'spike_strip' && u.row === t.row && u.col <= t.x + 0.25 && t.x - u.col <= t.range)
          .sort((a, b) => b.col - a.col)[0];

        if (targetUnit) {
          if ((t.attackCooldown ?? 0) <= 0) {
            const safeAttackRate = Math.max(0.05, Number.isFinite(t.attackRate) ? t.attackRate : 1);
            t.attackCooldown = 1 / safeAttackRate;
            t.lastAttackTime = now;
            if (t.range > 1.0) {
              // Ranged thief fires orange tracer
              projectilesRef.current.push({
                id: `tp_${now}_${Math.random()}`,
                startX: t.x - 0.3,
                targetX: targetUnit.col,
                x: t.x - 0.3,
                row: t.row,
                speed: -8.5,
                damage: t.damage,
                fromThief: true,
                color: '#fb923c',
              });
            } else {
              // Melee attack — the riot barricade reflects a chip of the blow.
              targetUnit.hp -= t.damage;
              if (targetUnit.type === 'riot_shield') {
                t.hp -= t.damage * 0.3;
                t.x = Math.min(9.2, t.x + 0.18);
              }
              burstsRef.current.push({
                id: `mb_${now}_${Math.random()}`,
                x: (targetUnit.col - 4) * GRID_SPACING_X,
                y: 0.9,
                z: (targetUnit.row - 2) * GRID_SPACING_Z,
                color: targetUnit.type === 'riot_shield' ? '#38bdf8' : '#ef4444',
                scale: 0.7,
                createdAt: now,
                duration: 160,
              });
              if (targetUnit.hp <= 0) {
                sceneManagerRef.current?.markUnitDefeated(targetUnit.id);
                unitsRef.current = unitsRef.current.filter((u) => u.id !== targetUnit.id);
              }
            }
          }
        } else {
          // Laser shock slows movement; a nearby Plague Zombie whips undead into a faster shamble.
          const slowFactor = t.slowedUntil && now < t.slowedUntil ? 0.55 : 1;
          const plagueBuff = (t.type === 'undead_shambler' || t.type === 'plague_zombie') &&
            thievesRef.current.some(
              (other) => other.hp > 0 && other.type === 'plague_zombie' && other.id !== t.id && Math.abs(other.x - t.x) < 4
            );
          const rallyBuff = t.type !== 'warlord_goliath' && thievesRef.current.some(
            (other) => other.hp > 0 && other.type === 'warlord_goliath' && other.id !== t.id && Math.abs(other.x - t.x) < 4
          );
          const spikeFactor = t.spikeSlowUntil && now < t.spikeSlowUntil
            ? (THIEF_UNITS[t.type].vehicle ? 0.14 : 0.45)
            : 1;
          t.x -= t.speed * slowFactor * (plagueBuff ? 1.28 : 1) * (rallyBuff ? 1.22 : 1) * spikeFactor * dt;
        }

        if (t.x <= -0.35) {
          setVaultIntegrity(0);
          setGamePhase('defeat');
          audio.playBomb('breach');
          return;
        }
      }

      // 6. Update Planted C4 timers
      for (let ci = c4sRef.current.length - 1; ci >= 0; ci--) {
        const c4 = c4sRef.current[ci];
        c4.timer -= dt;
        if (c4.timer <= 0) {
          audio.playBomb('c4');
          burstsRef.current.push({
            id: `c4exp_${now}_${Math.random()}`,
            x: (c4.col - 4) * GRID_SPACING_X,
            y: 0.8,
            z: (c4.row - 2) * GRID_SPACING_Z,
            color: '#ef4444',
            scale: 2.8,
            createdAt: now,
            duration: 420,
          });
          unitsRef.current.forEach((unit) => {
            if (Math.abs(unit.row - c4.row) <= 1 && Math.abs(unit.col - c4.col) <= 1) {
              sceneManagerRef.current?.markUnitDefeated(unit.id);
            }
          });
          unitsRef.current = unitsRef.current.filter(
            (u) => !(Math.abs(u.row - c4.row) <= 1 && Math.abs(u.col - c4.col) <= 1)
          );
          c4sRef.current.splice(ci, 1);
          setPlantedC4Count(c4sRef.current.length);
        }
      }

      // 7. Prune expired visual bursts
      burstsRef.current = burstsRef.current.filter((b) => now - b.createdAt < b.duration);

      // 7b. Sync the stage objective counters (scheduled spawns left + live enemies).
      if (!isFreePlay) {
        const remainingNow = Math.max(0, stageEnemiesTotal - stageSpawnedRef.current) + thievesRef.current.length;
        if (remainingNow !== lastRemaining) {
          lastRemaining = remainingNow;
          setEnemiesRemaining(remainingNow);
        }
      }
      if (thievesRef.current.length !== lastActive) {
        lastActive = thievesRef.current.length;
        setActiveEnemies(lastActive);
      }
      if (stageKillsRef.current !== lastKills) {
        lastKills = stageKillsRef.current;
        setStageKills(lastKills);
      }

      // 7c. HUD wave readout follows the schedule cursor, so the banner and
      // progress bar always match the wave currently arriving on the street.
      const liveWave = spawnCursorRef.current < spawnSchedule.length
        ? spawnSchedule[spawnCursorRef.current].waveNumber
        : spawnSchedule.length > 0
          ? spawnSchedule[spawnSchedule.length - 1].waveNumber
          : 1;
      if (liveWave !== displayedWave) {
        displayedWave = liveWave;
        lastWaveProgress = -1;
        setCurrentWave(liveWave);
      }
      const waveBound = waveBounds[liveWave - 1];
      if (waveBound && waveBound.count > 0) {
        const spawnedInWave = Math.max(0, Math.min(waveBound.count, spawnCursorRef.current - waveBound.first));
        const progress = spawnedInWave / waveBound.count;
        if (progress !== lastWaveProgress) {
          lastWaveProgress = progress;
          setWaveProgress(progress);
        }
      }

      // 8. Push state to 3D Three.js scene
      if (sceneManagerRef.current) {
        sceneManagerRef.current.updateScene(
          unitsRef.current,
          thievesRef.current,
          dropsRef.current,
          projectilesRef.current,
          c4sRef.current,
          burstsRef.current
        );
      }

      // 9. Stage Clear gate. All three waves must be fully spawned and every
      // thief defeated before the stage can complete — never while a threat
      // is still pending or alive. Free Play never clears; waves keep coming.
      const allSpawnsReleased = spawnCursorRef.current >= spawnSchedule.length;
      if (!isFreePlay && allSpawnsReleased && thievesRef.current.length === 0) {
        const pendingSum = pendingSkyBadgesRef.current.reduce((sum, drop) => sum + drop.amount, 0);
        pendingSkyBadgesRef.current = [];
        const bonusFunds = 60 + currentStageNum * 10 + pendingSum;
        setFunds((f) => f + bonusFunds);
        setStageSummary({
          vaultIntegrity: 100,
          bonusFunds,
          score: scoreRef.current,
          defeated: stageKillsRef.current,
        });
        setStageUnlocks({
          power: getPowerUnlockedByClear(currentStageNum),
          enemy: getEnemyIntroducedByClear(currentStageNum),
        });
        setGamePhase(currentStageNum >= 25 ? 'victory' : 'stage_clear');
        audio.playFanfare();
        setProgress((p) => {
          const nextUnlocked = Math.min(25, Math.max(p.unlockedStage, currentStageNum + 1));
          return {
            ...p,
            unlockedStage: nextUnlocked,
            stageStars: { ...p.stageStars, [currentStageNum]: 3 },
            stageScores: { ...p.stageScores, [currentStageNum]: scoreRef.current + 500 },
          };
        });
        clearInterval(interval);
      }
    }, 1000 / 60);

    return () => clearInterval(interval);
  }, [gamePhase, currentStageNum, currentStage, freePlayIntensity]);

  // Keyboard & Gamepad Controller Polling
  useEffect(() => {
    let lastGpMove = 0;
    let prevButtons: boolean[] = [];

    const cycleUnit = (dir: number) => {
      const list = loadoutRef.current;
      if (list.length === 0) return;
      const curIdx = selectedUnitRef.current ? list.indexOf(selectedUnitRef.current) : -1;
      const nextIdx = (curIdx + dir + list.length) % list.length;
      setSelectedUnitType(list[nextIdx]);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const phase = gamePhaseRef.current;
      if (e.key === 'Escape') {
        if (phase === 'playing') setGamePhase('paused');
        else if (phase === 'paused') setGamePhase('playing');
        return;
      }

      // Stage-clear screen: Enter/N opens the seed picker for the next stage, R replays.
      if (phase === 'stage_clear') {
        const stageNum = currentStageRef.current.stageNumber;
        if (e.key === 'Enter' || e.key.toLowerCase() === 'n') {
          if (stageNum < 25) requestStageStart(stageNum + 1);
          else setGamePhase('victory');
          return;
        }
        if (e.key.toLowerCase() === 'r') {
          startStage(stageNum, loadoutRef.current);
          return;
        }
        return;
      }
      if (phase === 'defeat' && (e.key === 'Enter' || e.key.toLowerCase() === 'r')) {
        restartRun();
        return;
      }

      if (phase !== 'playing') return;

      if (e.key === ' ') {
        e.preventDefault();
        handleCollectDrop();
        return;
      }
      if (e.key.toLowerCase() === 'r') {
        if (!loadoutRef.current.includes('shovel_tool')) return;
        setSelectedUnitType((cur) => (cur === 'shovel_tool' ? 'basic_pistol' : 'shovel_tool'));
        return;
      }

      // Hotkeys 1-8 map to the locked seed-bank powers; 0 grabs the shovel.
      if (/^[0-9]$/.test(e.key)) {
        const idx = e.key === '0'
          ? loadoutRef.current.indexOf('shovel_tool')
          : parseInt(e.key, 10) - 1;
        if (idx >= 0 && idx < loadoutRef.current.length) {
          setSelectedUnitType(loadoutRef.current[idx]);
        }
        return;
      }

      // Arrow keys & Controller keyboard fallbacks
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        if (controlModeRef.current !== 'gamepad') setControlMode('gamepad');
        const mgr = sceneManagerRef.current;
        if (!mgr) return;
        if (e.key === 'ArrowUp') mgr.moveCursor(-1, 0);
        if (e.key === 'ArrowDown') mgr.moveCursor(1, 0);
        if (e.key === 'ArrowLeft') mgr.moveCursor(0, -1);
        if (e.key === 'ArrowRight') mgr.moveCursor(0, 1);
      } else if (e.key.toLowerCase() === 'q') {
        cycleUnit(-1);
      } else if (e.key.toLowerCase() === 'e') {
        cycleUnit(1);
      } else if (e.key === 'Enter' && controlModeRef.current === 'gamepad') {
        const pos = sceneManagerRef.current?.getCursorPosition();
        if (pos) handleTileClick(pos.row, pos.col);
      } else if ((e.key === 'Backspace' || e.key === 'Delete') && controlModeRef.current === 'gamepad') {
        const pos = sceneManagerRef.current?.getCursorPosition();
        if (pos) removeUnitAt(pos.row, pos.col);
      }
    };

    const pollGamepad = () => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        const now = performance.now();
        const isPressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
        const justPressed = (idx: number) => isPressed(idx) && !prevButtons[idx];

        const anyAction = pad.buttons.some((b) => b.pressed) || Math.abs(pad.axes[0] || 0) > 0.4 || Math.abs(pad.axes[1] || 0) > 0.4;
        if (anyAction && controlModeRef.current !== 'gamepad') {
          setControlMode('gamepad');
        }

        if (justPressed(9)) {
          if (gamePhaseRef.current === 'playing') setGamePhase('paused');
          else if (gamePhaseRef.current === 'paused') setGamePhase('playing');
        }

        if (gamePhaseRef.current === 'playing') {
          const mgr = sceneManagerRef.current;
          if (mgr && now - lastGpMove > 160) {
            let dr = 0;
            let dc = 0;
            if (isPressed(12) || (pad.axes[1] ?? 0) < -0.5) dr = -1;
            else if (isPressed(13) || (pad.axes[1] ?? 0) > 0.5) dr = 1;
            if (isPressed(14) || (pad.axes[0] ?? 0) < -0.5) dc = -1;
            else if (isPressed(15) || (pad.axes[0] ?? 0) > 0.5) dc = 1;
            if (dr !== 0 || dc !== 0) {
              mgr.moveCursor(dr, dc);
              lastGpMove = now;
            }
          }

          if (justPressed(4)) cycleUnit(-1); // LB
          if (justPressed(5)) cycleUnit(1); // RB
          if (justPressed(0) && mgr) {
            const pos = mgr.getCursorPosition();
            handleTileClick(pos.row, pos.col);
          }
          if (justPressed(2) && mgr) {
            const pos = mgr.getCursorPosition();
            removeUnitAt(pos.row, pos.col);
          }
          if (justPressed(3)) {
            handleCollectDrop();
          }
        }
        prevButtons = pad.buttons.map((b) => b.pressed);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const gpInterval = setInterval(pollGamepad, 50);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearInterval(gpInterval);
    };
  }, [handleCollectDrop, handleTileClick, removeUnitAt, startStage, requestStageStart, restartRun]);

  const pickerStageNumber = picker && 'stageNumber' in picker ? picker.stageNumber : null;
  const pickerIsFreePlay = picker !== null && 'freePlay' in picker;
  const pickerModeLabel = picker && 'freePlay' in picker
    ? `Free Play · ${FREE_PLAY_CONFIG[picker.freePlay].label}`
    : `Stage ${pickerStageNumber ?? currentStageNum}`;
  const pickerAvailableUnits = pickerIsFreePlay
    ? getStageUnlockedUnits(25)
    : (STAGES[(pickerStageNumber ?? currentStageNum) - 1] || currentStage).unlockedUnits;
  const pickerNewPowers = pickerStageNumber !== null ? getPowersUnlockedForStage(pickerStageNumber) : [];

  return (
    <div ref={gameShellRef} className="relative flex h-[100dvh] min-h-0 w-full flex-col overflow-hidden bg-slate-950 font-sans">
      <div className="relative flex-1 w-full h-full overflow-hidden">
        <div ref={containerRef} className="absolute inset-0 w-full h-full" />

        <GameHUD
          funds={funds}
          currentStage={currentStageNum}
          currentWave={currentWave}
          totalWaves={currentStage.waves.length}
          waveProgress={waveProgress}
          waveIncoming={waveIncoming}
          waveAlert={waveAlert}
          prepareSeconds={prepareSeconds}
          loadout={loadout}
          enemiesRemaining={enemiesRemaining}
          activeEnemies={activeEnemies}
          stageKills={stageKills}
          stageTarget={stageTarget}
          vaultIntegrity={vaultIntegrity}
          selectedUnitType={selectedUnitType}
          onSelectUnitType={setSelectedUnitType}
          controlMode={controlMode}
          onSetControlMode={setControlMode}
          gameSpeed={gameSpeed}
          onSetGameSpeed={setGameSpeed}
          audioEnabled={audioEnabled}
          onSetAudioEnabled={setAudioEnabled}
          gamePhase={gamePhase}
          onOpenStageSelect={() => setIsStageSelectOpen(true)}
          onPauseGame={() => setGamePhase('paused')}
          onResumeGame={() => setGamePhase('playing')}
          onRestartStage={restartRun}
          isFreePlay={freePlayIntensity !== null}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          fullscreenError={fullscreenError}
          plantedC4Count={plantedC4Count}
        />

        {gamePhase === 'menu' && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
            <div className="bg-slate-900 border-2 border-blue-500/60 rounded-3xl p-8 max-w-lg w-full text-center shadow-2xl text-white">
              <div className="w-14 h-14 bg-blue-600 rounded-2xl mx-auto flex items-center justify-center mb-5 shadow-lg">
                <Shield className="w-8 h-8 text-amber-400" />
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight mb-2">PRECINCT LINE: VAULT DEFENSE</h1>
              <p className="text-sm text-slate-300 mb-6">
                Defend the bank vault across 25 escalating stages. Deploy officers, tactical shields, plasma turrets, and EOD bots to stop the heist syndicate.
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => requestStageStart(progress.unlockedStage)}
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-white shadow-lg transition-transform hover:scale-[1.02] cursor-pointer"
                >
                  Deploy Stage {progress.unlockedStage}
                </button>
                <button
                  onClick={() => setIsStageSelectOpen(true)}
                  className="w-full py-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-medium text-slate-200 transition-colors cursor-pointer"
                >
                  Stage Selector (25 Stages)
                </button>
                <button
                  onClick={() => setIsFreePlaySelectOpen(true)}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-600 rounded-xl font-medium text-emerald-50 transition-colors cursor-pointer"
                >
                  Free Play — Endless Siege
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <StageSelectorModal
        isOpen={isStageSelectOpen}
        onClose={() => setIsStageSelectOpen(false)}
        progress={progress}
        onSelectStage={(stageNum) => requestStageStart(stageNum)}
        onFreePlay={() => {
          setIsStageSelectOpen(false);
          setIsFreePlaySelectOpen(true);
        }}
      />

      <FreePlayModal
        isOpen={isFreePlaySelectOpen}
        onClose={() => setIsFreePlaySelectOpen(false)}
        onSelect={requestFreePlayStart}
      />

      <LoadoutModal
        isOpen={picker !== null}
        modeLabel={pickerModeLabel}
        availableUnits={pickerAvailableUnits}
        newPowerIds={pickerNewPowers}
        confirmLabel={pickerIsFreePlay ? 'Deploy' : 'Start Stage'}
        onConfirm={confirmLoadout}
        onCancel={() => setPicker(null)}
      />

      <StageClearModal
        isOpen={gamePhase === 'stage_clear'}
        stageNumber={currentStageNum}
        score={stageSummary.score}
        targetEnemies={stageTarget}
        vaultIntegrity={stageSummary.vaultIntegrity}
        bonusFunds={stageSummary.bonusFunds}
        unlocks={stageUnlocks}
        onNextStage={() => {
          if (currentStageNum < 25) {
            requestStageStart(currentStageNum + 1);
          } else {
            setGamePhase('victory');
          }
        }}
        onRetry={() => startStage(currentStageNum, loadoutRef.current)}
      />

      <GameOverModal
        isOpen={gamePhase === 'defeat'}
        onRetry={restartRun}
        retryLabel={freePlayIntensity ? 'Retry Free Play' : 'Retry Stage'}
      />

      <VictoryModal
        isOpen={gamePhase === 'victory'}
        score={score}
        onRestart={() => requestStageStart(1)}
      />

      <PauseModal
        isOpen={gamePhase === 'paused'}
        onResume={() => setGamePhase('playing')}
        onRestart={restartRun}
        onStageSelect={() => {
          setGamePhase('menu');
          setIsStageSelectOpen(true);
        }}
      />
    </div>
  );
}
