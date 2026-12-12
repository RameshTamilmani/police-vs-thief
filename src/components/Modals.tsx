import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, Check, RotateCcw, Shield, Target, Trophy, AlertTriangle, Play, ArrowRight, X } from 'lucide-react';
import { PoliceUnitType } from '../types';
import { POLICE_UNITS } from '../game/constants';

interface ModalBaseProps {
  isOpen: boolean;
  title: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
}

const ModalBase: React.FC<ModalBaseProps> = ({ isOpen, title, children, icon }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 select-none">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-6 text-white shadow-2xl flex flex-col items-center text-center">
        {icon && <div className="p-3 bg-slate-800 rounded-2xl mb-4 text-blue-400 shadow-inner">{icon}</div>}
        <h2 className="text-xl font-bold mb-2">{title}</h2>
        <div className="w-full">{children}</div>
      </div>
    </div>
  );
};

export const StageClearModal: React.FC<{
  isOpen: boolean;
  stageNumber: number;
  score: number;
  targetEnemies: number;
  vaultIntegrity: number;
  bonusFunds: number;
  onNextStage: () => void;
  onRetry: () => void;
}> = ({ isOpen, stageNumber, score, targetEnemies, vaultIntegrity, bonusFunds, onNextStage, onRetry }) => (
  <ModalBase isOpen={isOpen} title={`STAGE ${stageNumber} CLEARED`} icon={<Trophy className="w-8 h-8 text-yellow-400" />}>
    <div className="mb-4 rounded-xl border border-emerald-500/50 bg-emerald-950/60 px-3 py-2 text-sm font-black tracking-[0.2em] text-emerald-300">
      ALL THREATS ELIMINATED
    </div>
    <p className="text-sm text-slate-300 mb-5">
      Every wave has been spawned and defeated. The bank vault survived the heist.
    </p>
    <div className="bg-slate-950 p-4 rounded-xl mb-5 flex flex-col gap-2 border border-slate-800 text-sm">
      <div className="flex justify-between items-center">
        <span className="text-slate-400">Vault Integrity</span>
        <span className="font-bold text-emerald-400 tabular-nums">{vaultIntegrity}%</span>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-slate-400">Threats Eliminated</span>
        <span className="font-bold text-orange-300 tabular-nums">{targetEnemies} / {targetEnemies}</span>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-slate-400">Stage Score</span>
        <span className="font-bold text-emerald-400 tabular-nums">{score}</span>
      </div>
      <div className="flex justify-between items-center border-t border-slate-800 pt-2">
        <span className="text-slate-400">Bonus Funds</span>
        <span className="font-bold text-amber-300 tabular-nums">+{bonusFunds}</span>
      </div>
    </div>
    <p className="mb-3 text-[11px] font-medium text-slate-400">
      Press <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-200">Enter</kbd> or{' '}
      <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-200">N</kbd> for the next stage ·{' '}
      <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-200">R</kbd> to replay
    </p>
    <div className="flex gap-3 w-full">
      <button
        onClick={onRetry}
        className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl font-medium text-slate-200 transition-colors cursor-pointer"
      >
        <RotateCcw className="w-4 h-4" />
        <span>Replay</span>
      </button>
      <button
        onClick={onNextStage}
        className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium text-white transition-colors shadow-lg cursor-pointer"
      >
        <span>Next Stage</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  </ModalBase>
);

export const GameOverModal: React.FC<{
  isOpen: boolean;
  onRetry: () => void;
}> = ({ isOpen, onRetry }) => (
  <ModalBase isOpen={isOpen} title="Vault Breached!" icon={<AlertTriangle className="w-8 h-8 text-red-500" />}>
    <p className="text-sm text-slate-300 mb-6">
      The thieves successfully breached the bank vault perimeter. Recalibrate your defense strategy and try again.
    </p>
    <button
      onClick={onRetry}
      className="w-full flex items-center justify-center gap-2 py-3 bg-red-600 hover:bg-red-500 rounded-xl font-bold text-white transition-colors shadow-lg cursor-pointer"
    >
      <RotateCcw className="w-4 h-4" />
      <span>Retry Stage</span>
    </button>
  </ModalBase>
);

export const VictoryModal: React.FC<{
  isOpen: boolean;
  score: number;
  onRestart: () => void;
}> = ({ isOpen, score, onRestart }) => (
  <ModalBase isOpen={isOpen} title="Campaign Victorious!" icon={<Trophy className="w-8 h-8 text-yellow-400" />}>
    <p className="text-sm text-slate-300 mb-6">
      Congratulations! You have completed all 25 stages of Precinct Line: Vault Defense and saved the city from the heist syndicate.
    </p>
    <div className="bg-slate-950 p-4 rounded-xl mb-6 flex justify-between items-center border border-slate-800">
      <span className="text-sm text-slate-400">Total Campaign Score</span>
      <span className="text-xl font-bold text-yellow-400 tabular-nums">{score}</span>
    </div>
    <button
      onClick={onRestart}
      className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-white transition-colors shadow-lg cursor-pointer"
    >
      <Shield className="w-4 h-4" />
      <span>Play Again</span>
    </button>
  </ModalBase>
);

export const PauseModal: React.FC<{
  isOpen: boolean;
  onResume: () => void;
  onRestart: () => void;
  onStageSelect: () => void;
}> = ({ isOpen, onResume, onRestart, onStageSelect }) => (
  <ModalBase isOpen={isOpen} title="Game Paused" icon={<Shield className="w-8 h-8 text-blue-400" />}>
    <div className="flex flex-col gap-3 w-full">
      <button
        onClick={onResume}
        className="flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-white transition-colors shadow-lg cursor-pointer"
      >
        <Play className="w-4 h-4" />
        <span>Resume Game</span>
      </button>
      <button
        onClick={onRestart}
        className="flex items-center justify-center gap-2 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-medium text-slate-200 transition-colors cursor-pointer"
      >
        <RotateCcw className="w-4 h-4" />
        <span>Restart Stage</span>
      </button>
      <button
        onClick={onStageSelect}
        className="flex items-center justify-center gap-2 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-medium text-slate-200 transition-colors cursor-pointer"
      >
        <span>Stage Selector</span>
      </button>
    </div>
  </ModalBase>
);

/** Seed-bank loadout editor: swap any of the ten slot powers before or during a stage. */
export const LoadoutModal: React.FC<{
  isOpen: boolean;
  slots: PoliceUnitType[];
  availableUnits: PoliceUnitType[];
  initialSlot: number | null;
  onClose: () => void;
  onApply: (slots: PoliceUnitType[]) => void;
}> = ({ isOpen, slots, availableUnits, initialSlot, onClose, onApply }) => {
  const [draft, setDraft] = useState<PoliceUnitType[]>(slots);
  const [cursor, setCursor] = useState<number>(0);

  useEffect(() => {
    if (!isOpen) return;
    setDraft(slots);
    setCursor(initialSlot !== null && initialSlot >= 0 && initialSlot < slots.length ? initialSlot : 0);
  }, [isOpen, slots, initialSlot]);

  if (!isOpen) return null;

  const assign = (type: PoliceUnitType) => {
    const current = draft[cursor];
    if (current === type) return;
    const existingIndex = draft.indexOf(type);
    const next = [...draft];
    next[cursor] = type;
    if (existingIndex >= 0) next[existingIndex] = current;
    setDraft(next);
  };

  const slotLabel = (index: number) => (index === 9 ? '0' : `${index + 1}`);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 select-none">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-4">
          <div className="rounded-xl bg-slate-800 p-2 text-amber-300"><ArrowLeftRight className="h-5 w-5" /></div>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold leading-tight">Swap Loadout</h2>
            <p className="text-xs text-slate-400">Pick a seed-bank slot, then equip any unlocked police power. Costs apply when deployed.</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer" title="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <Target className="h-3.5 w-3.5 text-cyan-300" />
            <span>Seed bank slots</span>
          </div>
          <div className="mb-5 grid grid-cols-5 gap-1.5">
            {draft.map((type, index) => {
              const config = POLICE_UNITS[type];
              const active = index === cursor;
              return (
                <button
                  key={`${type}-${index}`}
                  onClick={() => setCursor(index)}
                  className={`flex flex-col items-start rounded-lg border px-2 py-1.5 text-left transition-colors cursor-pointer ${
                    active ? 'border-cyan-300 bg-blue-700' : 'border-slate-700 bg-slate-800 hover:bg-slate-700'
                  }`}
                >
                  <span className="flex w-full items-center justify-between text-[9px] font-black text-slate-300">
                    <span className="rounded bg-slate-950/70 px-1 text-slate-200">{slotLabel(index)}</span>
                    {active && <span className="text-cyan-200">EDIT</span>}
                  </span>
                  <span className="mt-0.5 w-full truncate text-[11px] font-bold leading-tight">{config.name}</span>
                  <span className="w-full truncate text-[9px] font-medium text-slate-400">{config.role}</span>
                </button>
              );
            })}
          </div>

          <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <span>Available powers · Stage unlocked</span>
            <span className="text-slate-500 normal-case">Equipped powers swap places</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {availableUnits.map((type) => {
              const config = POLICE_UNITS[type];
              const equippedAt = draft.indexOf(type);
              const equipped = equippedAt === cursor;
              return (
                <button
                  key={type}
                  onClick={() => assign(type)}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                    equipped
                      ? 'border-emerald-400/70 bg-emerald-950/50'
                      : 'border-slate-700 bg-slate-800 hover:bg-slate-700'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[11px] font-bold">{config.name}</span>
                    <span className="block truncate text-[9px] font-medium text-slate-400">
                      {config.role} · {type === 'shovel_tool' ? 'Free' : `${config.cost} funds`}
                    </span>
                  </span>
                  {equippedAt >= 0 && (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-slate-950/70 text-[9px] font-black text-emerald-300">
                      {equipped ? <Check className="h-3 w-3" /> : slotLabel(equippedAt)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-800 px-5 py-3">
          <p className="text-[10px] font-medium text-slate-500">Right-click any seed-bank card to jump straight to its slot.</p>
          <div className="flex gap-2">
            <button onClick={onClose} className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700 cursor-pointer">
              Cancel
            </button>
            <button onClick={() => onApply(draft)} className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 cursor-pointer">
              Apply Loadout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
