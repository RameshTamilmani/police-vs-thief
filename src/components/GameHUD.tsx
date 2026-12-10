import React, { useEffect, useState } from 'react';
import { PoliceUnitType, ControlMode, PoliceUnitConfig } from '../types';
import { POLICE_UNITS } from '../game/constants';
import { Shield, AlertTriangle } from 'lucide-react';
import { UnitIcon } from './UnitIcon';
import { renderUnitPortraits } from './UnitPortraits';

interface GameHUDProps {
  funds: number;
  currentWave: number;
  totalWaves: number;
  waveProgress: number;
  waveIncoming: boolean;
  unlockedUnits: PoliceUnitType[];
  selectedUnitType: PoliceUnitType | null;
  onSelectUnitType: (type: PoliceUnitType | null) => void;
  controlMode: ControlMode;
  plantedC4Count: number;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  funds,
  currentWave,
  totalWaves,
  waveProgress,
  waveIncoming,
  unlockedUnits,
  selectedUnitType,
  onSelectUnitType,
  controlMode,
  plantedC4Count,
}) => {
  const [portraits, setPortraits] = useState<Partial<Record<PoliceUnitType, string>>>({});

  useEffect(() => {
    let active = true;
    const captured = renderUnitPortraits();
    if (active) setPortraits(captured);
    return () => { active = false; };
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-start gap-2 p-3 z-20 select-none">
      {/* Top Header Banner matching concept screenshot */}
      <div className="flex items-start justify-between gap-4 pointer-events-auto w-full max-w-6xl mx-auto shrink-0">
        {/* Left Pill: Dispatch Funds */}
        <div className="flex flex-col items-start gap-1.5">
        <div className="flex items-center gap-3 bg-slate-900/95 px-4 py-2 rounded-2xl border-2 border-blue-500/50 shadow-xl text-white">
          <div data-dispatch-funds-target className="w-9 h-9 bg-amber-400 rounded-xl flex items-center justify-center shadow-inner">
            <Shield className="w-5 h-5 fill-slate-950 text-slate-950" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-blue-300 tracking-wide block leading-none mb-1">
              Dispatch Funds
            </span>
            <span className="text-2xl font-black text-amber-400 tabular-nums leading-none">
              {funds}
            </span>
          </div>
        </div>

        {waveIncoming && (
            <div className="mt-1.5 flex items-center gap-2 bg-red-900/95 px-4 py-1 rounded-lg border border-red-500/80 shadow-lg text-amber-100">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-xs font-extrabold tracking-wider">WAVE INCOMING!</span>
            </div>
        )}

        {plantedC4Count > 0 && (
            <div className="mt-1.5 flex items-center gap-2 bg-amber-900/95 px-4 py-1 rounded-lg border border-amber-400/80 shadow-lg text-amber-100">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span className="text-xs font-bold">
                {plantedC4Count} C4 Armed! Deploy Bomb Squad Bot ($75)
              </span>
            </div>
        )}
        </div>

        {/* Center Banner: Precinct Line Vault Defense & Wave */}
        <div className="flex flex-col items-center">
          <div className="bg-slate-900/95 px-7 py-2 rounded-2xl border-2 border-blue-500/50 shadow-xl text-center">
            <span className="text-[11px] font-extrabold tracking-widest text-blue-300 block leading-tight">
              PRECINCT LINE: VAULT DEFENSE
            </span>
            <div className="text-lg font-black text-white tracking-wide leading-tight mt-0.5">
              WAVE {currentWave} / {totalWaves}
            </div>
          </div>
        </div>

        {/* Right Pill: Wave Progress */}
        <div className="flex items-center gap-3 bg-slate-900/95 px-4 py-2.5 rounded-2xl border-2 border-blue-500/50 shadow-xl text-white">
          <div className="flex flex-col items-end">
            <span className="text-[11px] font-bold text-blue-300 tracking-wide block mb-1.5">
              Wave Progress
            </span>
            <div className="w-36 bg-slate-800 h-3 rounded-full overflow-hidden border border-slate-700">
              <div
                className="bg-emerald-500 h-full transition-all duration-300"
                style={{ width: `${Math.min(100, waveProgress * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Top 10-card selection dock keeps the lower battlefield clear. */}
      <div className="self-center pointer-events-auto flex flex-col items-center gap-1.5 w-full max-w-5xl shrink-0">
        {controlMode === 'gamepad' ? (
          <div className="bg-slate-900/95 text-sky-200 text-[10px] px-3 py-0.5 rounded-lg font-medium border border-sky-500/40 shadow-lg">
            Controller: D-Pad / Arrows move cursor · LB / RB (Q / E) cycle · A (Enter) deploy · X (Del) remove · Y (Space) collect
          </div>
        ) : (
          <div className="bg-slate-900/85 text-slate-300 text-[10px] px-3 py-0.5 rounded-md border border-slate-800">
            Click tile to deploy · Right-click to remove · Keys 1-9/0 select · R reassign · Space collects badges
          </div>
        )}

        <div className="flex items-center gap-1.5 bg-slate-950/95 p-1.5 rounded-2xl border-2 border-slate-800 shadow-2xl max-w-full overflow-x-auto">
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
                className={`flex flex-col items-center justify-between p-1 rounded-xl border-2 transition-transform min-w-[70px] h-[82px] cursor-pointer relative shrink-0 ${
                  isSelected
                    ? 'bg-blue-700 border-cyan-300 text-white shadow-lg scale-105'
                    : isShovel
                    ? 'bg-red-900/90 hover:bg-red-800 border-red-600 text-red-100'
                    : canAfford
                    ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-100'
                    : 'bg-slate-900 border-slate-800 text-slate-600 opacity-55 cursor-not-allowed'
                }`}
              >
                <span className="text-[10px] font-bold text-slate-300 self-start leading-none">
                  {keyLabel}
                </span>

                <div className="flex items-center justify-center">
                  {portraits[type] ? (
                    <img
                      src={portraits[type]}
                      alt=""
                      className="w-8 h-8 rounded-md bg-slate-600/80 object-contain drop-shadow-md"
                    />
                  ) : (
                    <UnitIcon type={type} />
                  )}
                </div>

                <div className="flex flex-col items-center leading-tight w-full">
                  <span className="text-[10px] font-bold text-center truncate w-full">
                    {config.name}
                  </span>
                  <span className={`text-[11px] font-black tabular-nums ${isShovel ? 'text-red-200' : 'text-amber-400'}`}>
                    {isShovel ? 'Reassign' : config.cost}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
