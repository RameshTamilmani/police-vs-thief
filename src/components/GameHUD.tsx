import React, { useEffect, useState } from 'react';
import { AlertTriangle, FastForward, Gamepad2, Map, MousePointer, Pause, Play, RotateCcw, Shield, Volume2, VolumeX } from 'lucide-react';
import { PoliceUnitType, ControlMode, PoliceUnitConfig } from '../types';
import { POLICE_UNITS } from '../game/constants';
import { UnitIcon } from './UnitIcon';
import { renderUnitPortraits } from './UnitPortraits';

interface GameHUDProps {
  funds: number;
  currentStage: number;
  currentWave: number;
  totalWaves: number;
  waveProgress: number;
  waveIncoming: boolean;
  unlockedUnits: PoliceUnitType[];
  selectedUnitType: PoliceUnitType | null;
  onSelectUnitType: (type: PoliceUnitType | null) => void;
  controlMode: ControlMode;
  onSetControlMode: (mode: ControlMode) => void;
  gameSpeed: 1 | 2;
  onSetGameSpeed: (speed: 1 | 2) => void;
  audioEnabled: boolean;
  onSetAudioEnabled: (enabled: boolean) => void;
  gamePhase: string;
  onOpenStageSelect: () => void;
  onPauseGame: () => void;
  onResumeGame: () => void;
  onRestartStage: () => void;
  plantedC4Count: number;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  funds,
  currentStage,
  currentWave,
  totalWaves,
  waveProgress,
  waveIncoming,
  unlockedUnits,
  selectedUnitType,
  onSelectUnitType,
  controlMode,
  onSetControlMode,
  gameSpeed,
  onSetGameSpeed,
  audioEnabled,
  onSetAudioEnabled,
  gamePhase,
  onOpenStageSelect,
  onPauseGame,
  onResumeGame,
  onRestartStage,
  plantedC4Count,
}) => {
  const [portraits, setPortraits] = useState<Partial<Record<PoliceUnitType, string>>>({});

  useEffect(() => {
    let active = true;
    const captured = renderUnitPortraits();
    if (active) setPortraits(captured);
    return () => { active = false; };
  }, []);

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
              <span className="absolute left-[4.5rem] top-[-5px] flex h-4 min-w-4 items-center justify-center rounded-full border border-red-200 bg-red-600 px-1 text-[9px] font-black text-white" title={plantedC4Count > 0 ? `${plantedC4Count} C4 armed` : 'Wave incoming'}>
                <AlertTriangle className="h-2.5 w-2.5" />{plantedC4Count > 0 ? plantedC4Count : ''}
              </span>
            )}
          </div>

          <div className="flex min-w-0 items-center gap-1 overflow-x-auto rounded-xl border-2 border-slate-800 bg-slate-950/95 p-1 shadow-xl">
            {unlockedUnits.map((type, idx) => {
              const config: PoliceUnitConfig = POLICE_UNITS[type];
              const isSelected = selectedUnitType === type;
              const isShovel = type === 'shovel_tool';
              const canAfford = isShovel || funds >= config.cost;
              const keyLabel = idx === 9 ? '0' : `${idx + 1}`;

              return (
                <button
                  key={type}
                  onClick={() => onSelectUnitType(isSelected ? null : type)}
                  disabled={!canAfford}
                  title={`${config.name} — ${config.description}`}
                  className={`relative flex h-[68px] w-[62px] shrink-0 flex-col items-center justify-between rounded-lg border px-0.5 py-0.5 transition-colors cursor-pointer ${
                    isSelected ? 'border-cyan-300 bg-blue-700 text-white shadow-md' : isShovel ? 'border-red-700 bg-red-950 text-red-100' : canAfford ? 'border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700' : 'border-slate-800 bg-slate-900 text-slate-600 opacity-60 cursor-not-allowed'
                  }`}
                >
                  <span className="absolute left-1 top-0.5 rounded bg-slate-950/80 px-1 text-[9px] font-bold leading-3 text-slate-200">{keyLabel}</span>
                  {portraits[type] ? <img src={portraits[type]} alt="" className="mt-1 h-8 w-8 rounded object-contain" /> : <span className="mt-2"><UnitIcon type={type} /></span>}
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
        </div>
      </div>

      {/* Stage and wave status sits low and right, outside the playable tiles. */}
      <div className="absolute bottom-2 right-2 w-48 rounded-xl border border-slate-700 bg-slate-950/90 px-3 py-2 text-white shadow-lg pointer-events-auto">
        <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-bold">
          <span>Stage {currentStage} / 25</span>
          <span>Wave {currentWave} / {totalWaves}</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full border border-slate-700 bg-slate-800">
          <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${Math.min(100, waveProgress * 100)}%` }} />
        </div>
      </div>
    </div>
  );
};
