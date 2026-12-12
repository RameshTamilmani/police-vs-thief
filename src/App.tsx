import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  GamePhase,
  ControlMode,
  PoliceUnitType,
  PlacedPoliceUnit,
  ActiveThief,
  DroppedFund,
  Projectile,
  PlantedC4,
  VisualBurst,
  GameProgress,
} from './types';
import { STAGES, POLICE_UNITS, THIEF_UNITS, getThiefSpeedForStage, GRID_SPACING_X, GRID_SPACING_Z, CONSOLE_FUND_INTERVAL_SECONDS, SKY_FUND_INTERVAL_SECONDS } from './game/constants';
import { ThreeSceneManager } from './game/ThreeScene';
import { audio } from './game/AudioSystem';
import { StageSelectorModal } from './components/StageSelectorModal';
import { GameHUD } from './components/GameHUD';
import { StageClearModal, GameOverModal, VictoryModal, PauseModal } from './components/Modals';
import { Shield } from 'lucide-react';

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

  // Simulation refs
  const unitsRef = useRef<PlacedPoliceUnit[]>([]);
  const thievesRef = useRef<ActiveThief[]>([]);
  const dropsRef = useRef<DroppedFund[]>([]);
  const pendingSkyBadgesRef = useRef<DroppedFund[]>([]);
  const skyBadgeTimerRef = useRef(0);
  const projectilesRef = useRef<Projectile[]>([]);
  const c4sRef = useRef<PlantedC4[]>([]);
  const burstsRef = useRef<VisualBurst[]>([]);

  // Latest state refs so ThreeSceneManager callbacks never go stale
  const gamePhaseRef = useRef(gamePhase);
  gamePhaseRef.current = gamePhase;
  const selectedUnitRef = useRef(selectedUnitType);
  selectedUnitRef.current = selectedUnitType;
  const fundsRef = useRef(funds);
  fundsRef.current = funds;
  const scoreRef = useRef(score);
  scoreRef.current = score;
  const controlModeRef = useRef(controlMode);
  controlModeRef.current = controlMode;
  const gameSpeedRef = useRef(gameSpeed);
  gameSpeedRef.current = gameSpeed;

  const currentStage = STAGES[currentStageNum - 1] || STAGES[0];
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

  const startStage = useCallback((stageNum: number) => {
    setCurrentStageNum(stageNum);
    const stage = STAGES[stageNum - 1] || STAGES[0];
    setFunds(stage.startingFunds);
    setScore(0);
    setCurrentWave(1);
    setWaveProgress(0);
    setWaveIncoming(true);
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
    setSelectedUnitType('basic_pistol');
    setGamePhase('playing');
    audio.playPlace();

    if (sceneManagerRef.current) {
      sceneManagerRef.current.setLightingMode(stage.lighting);
      sceneManagerRef.current.updateScene([], [], dropsRef.current, [], [], []);
    }
  }, []);

  // Main Simulation Loop
  useEffect(() => {
    if (gamePhase !== 'playing') return;

    let lastTime = performance.now();
    let spawnIndex = 0;
    let badgeTimer = 0;
    let waveTime = 0;
    const waveDuration = 42;
    const stageHpScale = 1 + (currentStageNum - 1) * 0.045;
    const stageDamageScale = 1 + (currentStageNum - 1) * 0.025;
    const currentWaveConfig = currentStage.waves[currentWave - 1] || currentStage.waves[0];
    const spawnSpacing = currentWaveConfig?.enemies.length && currentWaveConfig.enemies.length > 1
      ? Math.max(0.5, currentWaveConfig.enemies[1].delay - currentWaveConfig.enemies[0].delay)
      : 3.5;
    let nextSpawnAt = 0;

    const interval = setInterval(() => {
      const now = performance.now();
      const elapsedSeconds = (now - lastTime) / 1000;
      const rawDt = Number.isFinite(elapsedSeconds) ? Math.min(0.1, Math.max(0, elapsedSeconds)) : 0.016;
      const speedMultiplier = Number.isFinite(gameSpeedRef.current) && gameSpeedRef.current > 0
        ? gameSpeedRef.current
        : 1;
      const dt = rawDt * speedMultiplier;
      lastTime = now;

      waveTime += dt;
      setWaveProgress(Math.min(1, waveTime / waveDuration));
      if (waveTime > 4.5) {
        setWaveIncoming(false);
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

      // 2. Spawn the authored wave schedule in order, keeping lanes readable.
      const enemyDef = currentWaveConfig?.enemies[spawnIndex];
      const maxCrowd = Math.min(12, 5 + Math.floor(currentStageNum / 4));
      if (enemyDef && waveTime >= Math.max(enemyDef.delay, nextSpawnAt) && thievesRef.current.length < maxCrowd) {
        spawnIndex += 1;
        nextSpawnAt = waveTime + spawnSpacing;
        for (let groupIndex = 0; groupIndex < enemyDef.count; groupIndex++) {
          const config = THIEF_UNITS[enemyDef.type];
          thievesRef.current.push({
            id: `t_${now}_${spawnIndex}_${groupIndex}_${Math.random()}`,
            type: enemyDef.type,
            row: Math.floor(Math.random() * 5),
            x: 8.8,
            hp: Math.round(config.hp * stageHpScale),
            maxHp: Math.round(config.hp * stageHpScale),
            speed: getThiefSpeedForStage(enemyDef.type, currentStageNum),
            damage: Math.round(config.damage * stageDamageScale),
            attackRate: config.attackRate,
            lastAttackTime: 0,
            attackCooldown: 0,
            range: config.range ?? 0.5,
            shieldHp: config.shieldHp,
            hasC4: enemyDef.type === 'demolition_saboteur',
            c4Planted: false,
          });
        }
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
              t.row === p.row &&
              Math.abs(t.x - p.x) < 0.55 &&
              (!p.pierce || !(p.hitIds ?? []).includes(t.id))
          );
          if (hitThief) {
            if (p.isGrenade && p.splashRadius) {
              audio.playExplosion();
              thievesRef.current.forEach((t) => {
                if (Math.abs(t.row - p.row) <= 1 && Math.abs(t.x - p.x) <= p.splashRadius!) {
                  // Lobbed shells sail over the breacher's frontal shield.
                  t.hp -= p.damage;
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

            if (p.coneRadius) {
              // Shotgun buckshot: hit the whole cluster and shove survivors back.
              thievesRef.current
                .filter((t) => t.row === p.row && Math.abs(t.x - p.x) <= p.coneRadius!)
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
              (t) => Math.abs(t.row - u.row) <= 1 && Math.abs(t.x - u.col) <= 1.6
            );
            if (blastTargets.length > 0) {
              audio.playExplosion();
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

        // Riot Shield is a pure barricade: no gun attack.
        if (u.type === 'riot_shield' || config.range <= 0) return;

        // Attack clocks advance with the clamped simulation dt, so speed toggles,
        // tab throttling and long fights can never strand a shooter on a stale timer.
        if (!Number.isFinite(u.attackCooldown) || (u.attackCooldown ?? 0) < 0) u.attackCooldown = 0;
        if (!Number.isFinite(u.burstCooldown) || (u.burstCooldown ?? 0) < 0) u.burstCooldown = 0;
        u.attackCooldown = Math.max(0, (u.attackCooldown ?? 0) - dt);
        u.burstCooldown = Math.max(0, (u.burstCooldown ?? 0) - dt);

        const inRange = thievesRef.current.filter(
          (t) => t.row === u.row && t.x >= u.col - 0.3 && t.x <= u.col + config.range
        );
        const pickTarget = () =>
          u.type === 'swat_sniper'
            ? [...inRange].sort((a, b) => b.hp - a.hp || a.x - b.x)[0]
            : [...inRange].sort((a, b) => a.x - b.x)[0];

        const fireAt = (shotTarget: ActiveThief) => {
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

        // Gatling fire rate ramps with sustained fire.
        const effectiveRate =
          u.type === 'heavy_gunner' ? config.fireRate * (1 + (u.spinUp ?? 0)) : config.fireRate;
        const safeRate = Math.max(0.05, Number.isFinite(effectiveRate) ? effectiveRate : config.fireRate);
        u.attackCooldown = 1 / safeRate;
        u.lastShotTime = now;
        u.recoilUntil = now + 90;
        audio.playGunshot();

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
          const config = THIEF_UNITS[t.type];
          setScore((s) => s + config.reward * 2);
          pendingSkyBadgesRef.current.push({
            id: `td_${now}_${Math.random()}`,
            row: t.row,
            col: Math.max(0, Math.min(8, Math.round(t.x))),
            amount: config.reward,
            createdAt: now,
            source: 'sky',
          });
          thievesRef.current.splice(i, 1);
          continue;
        }

        if (t.stunnedUntil && now < t.stunnedUntil) {
          continue;
        }

        if (!Number.isFinite(t.attackCooldown) || (t.attackCooldown ?? 0) < 0) t.attackCooldown = 0;
        t.attackCooldown = Math.max(0, (t.attackCooldown ?? 0) - dt);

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

        // Find closest police unit in front of thief within thief's attack range
        const targetUnit = unitsRef.current
          .filter((u) => u.row === t.row && u.col <= t.x + 0.25 && t.x - u.col <= t.range)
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
          // Laser shock slows movement for a short window.
          const slowFactor = t.slowedUntil && now < t.slowedUntil ? 0.55 : 1;
          t.x -= t.speed * slowFactor * dt;
        }

        if (t.x <= -0.35) {
          setGamePhase('defeat');
          audio.playExplosion();
          return;
        }
      }

      // 6. Update Planted C4 timers
      for (let ci = c4sRef.current.length - 1; ci >= 0; ci--) {
        const c4 = c4sRef.current[ci];
        c4.timer -= dt;
        if (c4.timer <= 0) {
          audio.playExplosion();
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

      // Preserve all earned kill rewards if the stage ends before the slower drop cadence drains its queue.
      const waveScheduleComplete = !currentWaveConfig || spawnIndex >= currentWaveConfig.enemies.length;
      if (waveTime >= waveDuration && waveScheduleComplete && thievesRef.current.length === 0 && currentWave >= currentStage.waves.length && pendingSkyBadgesRef.current.length > 0) {
        dropsRef.current.push(...pendingSkyBadgesRef.current.splice(0).map((drop) => ({ ...drop, createdAt: now })));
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

      // 9. Wave Progression & Stage Clear
      if (waveTime >= waveDuration && waveScheduleComplete && thievesRef.current.length === 0) {
        if (currentWave < currentStage.waves.length) {
          setCurrentWave((w) => w + 1);
          setWaveIncoming(true);
          waveTime = 0;
        } else {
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
      }
    }, 1000 / 60);

    return () => clearInterval(interval);
  }, [gamePhase, currentStageNum, currentWave, currentStage]);

  // Keyboard & Gamepad Controller Polling
  useEffect(() => {
    let lastGpMove = 0;
    let prevButtons: boolean[] = [];

    const cycleUnit = (dir: number) => {
      const list = currentStageRef.current.unlockedUnits;
      const curIdx = selectedUnitRef.current ? list.indexOf(selectedUnitRef.current) : -1;
      const nextIdx = (curIdx + dir + list.length) % list.length;
      setSelectedUnitType(list[nextIdx]);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (gamePhaseRef.current === 'playing') setGamePhase('paused');
        else if (gamePhaseRef.current === 'paused') setGamePhase('playing');
        return;
      }
      if (gamePhaseRef.current !== 'playing') return;

      if (e.key === ' ') {
        e.preventDefault();
        handleCollectDrop();
        return;
      }
      if (e.key.toLowerCase() === 'r') {
        setSelectedUnitType((cur) => (cur === 'shovel_tool' ? 'basic_pistol' : 'shovel_tool'));
        return;
      }

      // Hotkeys 1-9 and 0
      if (/^[0-9]$/.test(e.key)) {
        const idx = e.key === '0' ? 9 : parseInt(e.key, 10) - 1;
        if (idx >= 0 && idx < currentStageRef.current.unlockedUnits.length) {
          setSelectedUnitType(currentStageRef.current.unlockedUnits[idx]);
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
  }, [handleCollectDrop, handleTileClick, removeUnitAt]);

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
          unlockedUnits={currentStage.unlockedUnits}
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
          onRestartStage={() => startStage(currentStageNum)}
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
                  onClick={() => startStage(progress.unlockedStage)}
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
              </div>
            </div>
          </div>
        )}
      </div>

      <StageSelectorModal
        isOpen={isStageSelectOpen}
        onClose={() => setIsStageSelectOpen(false)}
        progress={progress}
        onSelectStage={(stageNum) => startStage(stageNum)}
      />

      <StageClearModal
        isOpen={gamePhase === 'stage_clear'}
        stageNumber={currentStageNum}
        score={score}
        onNextStage={() => {
          if (currentStageNum < 25) {
            startStage(currentStageNum + 1);
          } else {
            setGamePhase('victory');
          }
        }}
        onRetry={() => startStage(currentStageNum)}
      />

      <GameOverModal
        isOpen={gamePhase === 'defeat'}
        onRetry={() => startStage(currentStageNum)}
      />

      <VictoryModal
        isOpen={gamePhase === 'victory'}
        score={score}
        onRestart={() => startStage(1)}
      />

      <PauseModal
        isOpen={gamePhase === 'paused'}
        onResume={() => setGamePhase('playing')}
        onRestart={() => startStage(currentStageNum)}
        onStageSelect={() => {
          setGamePhase('menu');
          setIsStageSelectOpen(true);
        }}
      />
    </div>
  );
}
