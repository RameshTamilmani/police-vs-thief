import React, { useState } from 'react';
import { AlertTriangle, Crosshair, FastForward, Gamepad2, Map, Maximize2, Minimize2, MousePointer, Pause, Play, RotateCcw, Shield, Target, Volume2, VolumeX } from 'lucide-react';
import { PoliceUnitType, ControlMode, PoliceUnitConfig } from '../types';
import { POLICE_UNITS } from '../game/constants';
import { getUnitPortraits } from './UnitPortraits';

interface GameHUDProps {
  funds: number;
  currentStage: number;
  currentWave: number;
  totalWaves: number;
  waveProgress: number;
  waveIncoming: boolean;
  /** Big centered callout for WAVE 1 INCOMING! / WAVE 2 INCOMING! / WAVE 3 INCOMING! */
  waveAlert: string | null;
  /** Remaining seconds of the opening preparation grace period (0 = over). */
  prepareSeconds: number;
  /** Locked seed-bank slots for this stage (8 chosen powers + shovel). */
  loadout: PoliceUnitType[];
  enemiesRemaining: number;
  activeEnemies: number;
  stageKills: number;
  stageTarget: number;
  vaultIntegrity: number;
  selectedUnitType: PoliceUnitType | null;
  onSelectUnitType: (type: PoliceUnitType | null) => void;
  controlMode: ControlMode;
  onSetControlMode: (mode: ControlMode) => void;
  gameSpeed: 1 | 2;
  onSetGameSpeed: (speed: 1 | 2) => void;
  audioEnabled: boolean;
  onSetAudioEnabled: (enabled: boolean) => void;
  gamePhase: string;
  /** Endless Free Play hides campaign quota reads and uses open-ended wave labels. */
  isFreePlay: boolean;
  onOpenStageSelect: () => void;
  onPauseGame: () => void;
  onResumeGame: () => void;
  onRestartStage: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  fullscreenError: string | null;
  plantedC4Count: number;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  funds,
  currentStage,
  currentWave,
  totalWaves,
  waveProgress,
  waveIncoming,
  waveAlert,
  prepareSeconds,
  loadout,
  enemiesRemaining,
  activeEnemies,
  stageKills,
  stageTarget,
  vaultIntegrity,
  selectedUnitType,
  onSelectUnitType,
  controlMode,
  onSetControlMode,
  gameSpeed,
  onSetGameSpeed,
  audioEnabled,
  onSetAudioEnabled,
  gamePhase,
  isFreePlay,
  onOpenStageSelect,
  onPauseGame,
  onResumeGame,
  onRestartStage,
  isFullscreen,
  onToggleFullscreen,
  fullscreenError,
  plantedC4Count,
}) => {
  const [portraits] = useState(getUnitPortraits);

  const iconButton = 'w-8 h-8 flex items-center justify-center rounded-lg border border-slate-600 bg-slate-950/95 text-slate-200 hover:bg-slate-800 cursor-pointer';

  return (
    <div className="absolute inset-0 pointer-events-none z-20 select-none">
      <div className="absolute top-2 left-2 right-2 flex items-start justify-between gap-2 pointer-events-none">
        {/* PVZ-style seed bank: funds and every deployable unit in one strip. */}
        <div className="flex min-w-0 max-w-[calc(100%-13rem)] items-stretch gap-1.5 pointer-events-auto">
          <div className="relative flex h-[76px] w-[92px] shrink-0 flex-col items-center justify-center rounded-xl border-2 border-amber-500/70 bg-slate-950/95 text-white shadow-xl">
            <div data-dispatch-funds-target className="flex items-center gap-1.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-400">
                <Shield className="h-4 w-4 fill-slate-950 text-slate-950" />
              </span>
              <span className="text-[9px] font-bold leading-tight text-amber-100">Dispatch<br />Funds</span>
            </div>
            <span className="mt-0.5 text-lg font-black leading-none tabular-nums text-amber-300">{funds}</span>
            {(waveIncoming || plantedC4Count > 0) && (
              <span className={`absolute left-[4.5rem] top-[-5px] flex h-4 min-w-4 items-center justify-center rounded-full border border-red-200 bg-red-600 px-1 text-[9px] font-black text-white ${waveIncoming ? 'animate-pulse' : ''}`} title={plantedC4Count > 0 ? `${plantedC4Count} C4 armed` : `Wave ${currentWave} incoming`}>
                <AlertTriangle className="h-2.5 w-2.5" />{plantedC4Count > 0 ? plantedC4Count : waveIncoming ? '!' : ''}
              </span>
            )}
          </div>

          <div className="flex min-w-0 items-center gap-1 overflow-x-auto rounded-xl border-2 border-slate-800 bg-slate-950/95 p-1 shadow-xl">
            {loadout.map((type, idx) => {
              const config: PoliceUnitConfig = POLICE_UNITS[type];
              const isSelected = selectedUnitType === type;
              const isShovel = type === 'shovel_tool';
              const canAfford = isShovel || funds >= config.cost;
              const keyLabel = isShovel ? '0' : `${idx + 1}`;

              return (
                <button
                  key={`${type}-${idx}`}
                  onClick={() => onSelectUnitType(isSelected ? null : type)}
                  disabled={!canAfford}
                  title={`${config.name} — ${config.role}: ${config.roleTip} (slot ${keyLabel})`}
                  className={`relative flex h-[68px] w-[62px] shrink-0 flex-col items-center justify-between rounded-lg border px-0.5 py-0.5 transition-colors cursor-pointer ${
                    isSelected ? 'border-cyan-300 bg-blue-700 text-white shadow-md' : isShovel ? 'border-red-700 bg-red-950 text-red-100' : canAfford ? 'border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700' : 'border-slate-800 bg-slate-900 text-slate-600 opacity-60 cursor-not-allowed'
                  }`}
                >
                  <span className="absolute left-1 top-0.5 rounded bg-slate-950/80 px-1 text-[9px] font-bold leading-3 text-slate-200">{keyLabel}</span>
                  <span className="absolute right-0.5 top-0.5 max-w-[46px] truncate rounded-sm border border-cyan-300/30 bg-slate-950/85 px-0.5 text-[6.5px] font-black uppercase leading-3 tracking-tight text-cyan-200">
                    {config.role}
                  </span>
                  <img src={portraits[type]} alt="" className="mt-1 h-8 w-8 rounded object-contain" />
                  <span className="w-full truncate text-center text-[8px] font-bold leading-none">{config.name}</span>
                  <span className={`text-[9px] font-black leading-none tabular-nums ${isShovel ? 'text-red-200' : 'text-amber-300'}`}>{isShovel ? 'Tool' : config.cost}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact controls remain available to mouse, keyboard, and controller players. */}
        <div className="flex shrink-0 items-center gap-1 rounded-xl border border-slate-700 bg-slate-950/85 p-1 pointer-events-auto shadow-lg">
          <button className={iconButton} title={controlMode === 'mouse' ? 'Switch to console controller' : 'Switch to mouse and keyboard'} onClick={() => onSetControlMode(controlMode === 'mouse' ? 'gamepad' : 'mouse')}>
            {controlMode === 'mouse' ? <MousePointer className="h-4 w-4 text-sky-300" /> : <Gamepad2 className="h-4 w-4 text-amber-300" />}
          </button>
          <button className={iconButton} title={`Simulation speed ${gameSpeed}x`} onClick={() => onSetGameSpeed(gameSpeed === 1 ? 2 : 1)}><FastForward className={`h-4 w-4 ${gameSpeed === 2 ? 'text-amber-300' : ''}`} /></button>
          <button className={iconButton} title="Choose stage" onClick={onOpenStageSelect}><Map className="h-4 w-4 text-blue-300" /></button>
          <button className={iconButton} title={audioEnabled ? 'Mute audio' : 'Enable audio'} onClick={() => onSetAudioEnabled(!audioEnabled)}>{audioEnabled ? <Volume2 className="h-4 w-4 text-emerald-300" /> : <VolumeX className="h-4 w-4 text-slate-400" />}</button>
          {gamePhase === 'playing' ? <button className={iconButton} title="Pause" onClick={onPauseGame}><Pause className="h-4 w-4" /></button> : gamePhase === 'paused' ? <button className={iconButton} title="Resume" onClick={onResumeGame}><Play className="h-4 w-4" /></button> : null}
          <button className={iconButton} title="Restart stage" onClick={onRestartStage}><RotateCcw className="h-4 w-4" /></button>
          <div className="ml-1 flex h-8 w-36 flex-col justify-center rounded-lg border border-slate-700 bg-slate-900/95 px-2 text-white">
            <div className="mb-0.5 flex items-center justify-between text-[8px] font-bold leading-none">
              <span title={!isFreePlay && currentStage % 5 === 0 ? 'Stage milestone: a new threat combination is active' : undefined}>
                {isFreePlay ? 'Free Play' : `Stage ${currentStage} / 25`}
                {!isFreePlay && currentStage % 5 === 0 ? <span className="ml-1 text-amber-300">Milestone</span> : null}
              </span>
              <span>Wave {currentWave}{isFreePlay ? '' : ` / ${totalWaves}`}</span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-slate-700">
              <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${Math.min(100, waveProgress * 100)}%` }} />
            </div>
          </div>
          <button
            className={iconButton}
            title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            onClick={onToggleFullscreen}
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {gamePhase !== 'menu' && (
        <div className="absolute left-2 top-[84px] flex flex-wrap items-center gap-1.5 pointer-events-none select-none">
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950/90 px-2.5 py-1 text-[10px] font-bold text-slate-200 shadow-lg">
            <Crosshair className="h-3.5 w-3.5 text-sky-300" />
            <span>Wave {currentWave}{isFreePlay ? '' : ` / ${totalWaves}`}</span>
            <span className="h-1 w-16 overflow-hidden rounded-full bg-slate-700">
              <span className="block h-full bg-sky-400 transition-all duration-300" style={{ width: `${Math.min(100, waveProgress * 100)}%` }} />
            </span>
          </div>
          {isFreePlay ? (
            <>
              <div className="flex items-center gap-1.5 rounded-lg border border-orange-500/60 bg-slate-950/90 px-2.5 py-1 text-[10px] font-bold text-orange-100 shadow-lg">
                <Shield className="h-3.5 w-3.5" />
                <span>Enemies On Street</span>
                <span className="rounded bg-slate-950/70 px-1.5 text-xs font-black tabular-nums text-orange-300">{activeEnemies}</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg border border-cyan-500/50 bg-slate-950/90 px-2.5 py-1 text-[10px] font-bold text-cyan-100 shadow-lg">
                <Target className="h-3.5 w-3.5 text-cyan-300" />
                <span>Eliminated</span>
                <span className="tabular-nums text-cyan-300">{stageKills}</span>
              </div>
            </>
          ) : (
            <>
              <div className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10px] font-bold shadow-lg ${enemiesRemaining > 0 ? 'border-orange-500/60 bg-slate-950/90 text-orange-100' : 'border-emerald-500/60 bg-emerald-950/80 text-emerald-200'}`}>
                <Shield className="h-3.5 w-3.5" />
                <span>Enemies Remaining</span>
                <span className="rounded bg-slate-950/70 px-1.5 text-xs font-black tabular-nums text-orange-300">{enemiesRemaining} / {stageTarget}</span>
                <span className="font-medium text-slate-400">{activeEnemies} on street</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg border border-cyan-500/50 bg-slate-950/90 px-2.5 py-1 text-[10px] font-bold text-cyan-100 shadow-lg">
                <Target className="h-3.5 w-3.5 text-cyan-300" />
                <span>Stage Quota</span>
                <span className="tabular-nums text-cyan-300">{Math.min(stageKills, stageTarget)} / {stageTarget}</span>
              </div>
            </>
          )}
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950/90 px-2.5 py-1 text-[10px] font-bold text-slate-200 shadow-lg">
            <span>Vault</span>
            <span className={`tabular-nums ${vaultIntegrity >= 100 ? 'text-emerald-300' : 'text-red-300'}`}>{vaultIntegrity}%</span>
          </div>
        </div>
      )}

      {prepareSeconds > 0 && !waveAlert && gamePhase !== 'menu' && (
        <div className="absolute left-1/2 top-[124px] z-30 -translate-x-1/2 pointer-events-none">
          <div className="flex items-center gap-3 rounded-full border border-amber-400/60 bg-slate-950/90 px-5 py-1.5 shadow-xl backdrop-blur-sm">
            <span className="text-[10px] font-black tracking-[0.3em] text-amber-200">PREPARE DEFENSES</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-amber-300/70 bg-amber-400/15 text-sm font-black tabular-nums text-amber-200">
              {prepareSeconds}
            </span>
          </div>
        </div>
      )}

      {waveAlert && (
        <div className="absolute left-1/2 top-[124px] z-30 -translate-x-1/2 pointer-events-none">
          <div className="animate-pulse rounded-2xl border-2 border-red-400 bg-red-950/95 px-7 py-2.5 text-center shadow-2xl">
            <p className="text-lg font-black tracking-[0.25em] text-red-100">{waveAlert}</p>
          </div>
        </div>
      )}

      {fullscreenError && (
        <div role="alert" className="absolute left-1/2 top-14 -translate-x-1/2 rounded-lg border border-red-500/60 bg-slate-950/95 px-3 py-2 text-center text-xs font-medium text-red-200 shadow-lg">
          {fullscreenError}
        </div>
      )}
    </div>
  );
};
