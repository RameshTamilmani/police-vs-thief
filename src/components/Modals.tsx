import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, Check, RotateCcw, Shield, Target, Trophy, AlertTriangle, Play, ArrowRight, X, Infinity as InfinityIcon, Zap, Flame, ShieldCheck } from 'lucide-react';
import { FreePlayIntensity, PoliceUnitType, ThiefUnitType } from '../types';
import { FREE_PLAY_CONFIG, LOADOUT_POWERS, POLICE_UNITS, THIEF_UNITS } from '../game/constants';
import { getUnitPortraits } from './UnitPortraits';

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
  unlocks: { power: PoliceUnitType | null; enemy: ThiefUnitType | null };
  onNextStage: () => void;
  onRetry: () => void;
}> = ({ isOpen, stageNumber, score, targetEnemies, vaultIntegrity, bonusFunds, unlocks, onNextStage, onRetry }) => {
  const power = unlocks.power ? POLICE_UNITS[unlocks.power] : null;
  const enemy = unlocks.enemy ? THIEF_UNITS[unlocks.enemy] : null;
  return (
  <ModalBase isOpen={isOpen} title={`STAGE ${stageNumber} CLEARED`} icon={<Trophy className="w-8 h-8 text-yellow-400" />}>
    <div className="mb-3 rounded-xl border border-emerald-500/50 bg-emerald-950/60 px-3 py-2 text-sm font-black tracking-[0.2em] text-emerald-300">
      ALL THREATS ELIMINATED
    </div>

    {power && (
      <div className="mb-3 rounded-xl border border-blue-400/70 bg-blue-950/70 px-3 py-2 text-left shadow-lg">
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-blue-300">
          <Zap className="h-3.5 w-3.5" />
          <span>New Power Unlocked</span>
        </div>
        <p className="mt-1 text-sm font-bold text-white">{power.name}</p>
        <p className="text-[11px] font-medium text-slate-300">
          {power.role} — {power.roleTip}
        </p>
        <p className="mt-1 text-[10px] text-blue-300/80">Added to your loadout picker for the next stage.</p>
      </div>
    )}

    {enemy && (
      <div className="mb-3 rounded-xl border border-red-400/70 bg-red-950/70 px-3 py-2 text-left shadow-lg">
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-red-300">
          <AlertTriangle className="h-3.5 w-3.5" />
          <span>New Enemy Incoming</span>
        </div>
        <p className="mt-1 text-sm font-bold text-white">{enemy.name}</p>
        <p className="text-[11px] font-medium text-slate-300">
          Tier {enemy.tier} syndicate unit · {enemy.hp} HP · debuts on the next stage.
        </p>
      </div>
    )}

    <div className="bg-slate-950 p-4 rounded-xl mb-4 flex flex-col gap-2 border border-slate-800 text-sm">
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
};

export const GameOverModal: React.FC<{
  isOpen: boolean;
  retryLabel?: string;
  onRetry: () => void;
}> = ({ isOpen, retryLabel = 'Retry Stage', onRetry }) => (
  <ModalBase isOpen={isOpen} title="Vault Breached!" icon={<AlertTriangle className="w-8 h-8 text-red-500" />}>
    <p className="text-sm text-slate-300 mb-6">
      The thieves successfully breached the bank vault perimeter. Recalibrate your defense strategy and try again.
    </p>
    <button
      onClick={onRetry}
      className="w-full flex items-center justify-center gap-2 py-3 bg-red-600 hover:bg-red-500 rounded-xl font-bold text-white transition-colors shadow-lg cursor-pointer"
    >
      <RotateCcw className="w-4 h-4" />
      <span>{retryLabel}</span>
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

/** Mandatory pre-run seed chooser: exactly 8 powers, locked for the whole run. */
export const LoadoutModal: React.FC<{
  isOpen: boolean;
  modeLabel: string;
  availableUnits: PoliceUnitType[];
  newPowerIds: PoliceUnitType[];
  confirmLabel?: string;
  onConfirm: (selected: PoliceUnitType[]) => void;
  onCancel: () => void;
}> = ({ isOpen, modeLabel, availableUnits, newPowerIds, confirmLabel = 'Start Stage', onConfirm, onCancel }) => {
  // Every run starts from an empty seed bank: the player picks all 8 powers themselves.
  const [selected, setSelected] = useState<PoliceUnitType[]>([]);
  const [portraits] = useState(getUnitPortraits);

  useEffect(() => {
    if (!isOpen) return;
    setSelected([]);
  }, [isOpen, modeLabel]);

  if (!isOpen) return null;

  const roster = availableUnits.filter((type) => type !== 'shovel_tool');
  const ready = selected.length === LOADOUT_POWERS;
  const toggle = (type: PoliceUnitType) => {
    setSelected((cur) =>
      cur.includes(type)
        ? cur.filter((t) => t !== type)
        : cur.length < LOADOUT_POWERS
          ? [...cur, type]
          : cur
    );
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-3 select-none">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-4">
          <div className="rounded-xl bg-slate-800 p-2 text-amber-300"><ArrowLeftRight className="h-5 w-5" /></div>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold leading-tight">Choose Your Loadout</h2>
            <p className="text-xs text-slate-400">
              {modeLabel} — every slot starts empty: pick exactly {LOADOUT_POWERS} powers. The shovel is always in your seed bank.
            </p>
          </div>
          <button onClick={onCancel} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer" title="Cancel">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <span className="flex items-center gap-2"><Target className="h-3.5 w-3.5 text-cyan-300" />Seed bank slots</span>
            <span className={ready ? 'text-emerald-300' : 'text-amber-300'}>{selected.length} / {LOADOUT_POWERS} selected</span>
          </div>
          <div className="mb-5 grid grid-cols-3 gap-1.5 sm:grid-cols-9">
            {Array.from({ length: LOADOUT_POWERS }, (_, idx) => {
              const type = selected[idx];
              const config = type ? POLICE_UNITS[type] : null;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={config ? () => toggle(type) : undefined}
                  disabled={!config}
                  title={config ? `Remove ${config.name} from slot ${idx + 1}` : 'Pick a power below to fill this slot'}
                  className={`flex min-h-[58px] flex-col rounded-lg border px-1.5 py-1 text-left transition-colors ${
                    config
                      ? 'border-cyan-400/70 bg-blue-900/60 hover:border-cyan-300 hover:bg-blue-800/60 cursor-pointer'
                      : 'border-dashed border-slate-700 bg-slate-950/60'
                  }`}
                >
                  <span className="flex w-full items-center justify-between">
                    <span className="text-[9px] font-black text-slate-300">{idx + 1}</span>
                    {config && <span className="text-[8px] font-black text-amber-300 tabular-nums">{config.cost}</span>}
                  </span>
                  {config ? (
                    <img src={portraits[type]} alt="" className="mx-auto h-5 w-5 object-contain" />
                  ) : (
                    <span className="mx-auto flex h-5 w-5 items-center justify-center rounded border border-dashed border-slate-600 text-[10px] font-bold text-slate-600">+</span>
                  )}
                  <span className={`mt-0.5 w-full truncate text-[9px] font-bold leading-tight ${config ? 'text-cyan-100' : 'text-slate-600'}`}>
                    {config ? config.name : 'Empty'}
                  </span>
                </button>
              );
            })}
            <div className="flex min-h-[58px] flex-col rounded-lg border border-red-700 bg-red-950/60 px-1.5 py-1">
              <span className="text-[9px] font-black text-red-200">0</span>
              <span className="mx-auto flex h-5 w-5 items-center justify-center text-red-200">
                <Shield className="h-3.5 w-3.5" />
              </span>
              <span className="mt-0.5 truncate text-[9px] font-bold leading-tight text-red-100">Shovel</span>
            </div>
          </div>

          <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Available powers · {modeLabel} roster
          </div>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4">
            {roster.map((type) => {
              const config = POLICE_UNITS[type];
              const orderIndex = selected.indexOf(type);
              const picked = orderIndex >= 0;
              const lockedOut = !picked && selected.length >= LOADOUT_POWERS;
              const isNew = newPowerIds.includes(type);
              return (
                <button
                  key={type}
                  onClick={() => toggle(type)}
                  disabled={lockedOut}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-2 py-1.5 text-left transition-colors ${
                    picked
                      ? 'border-cyan-400/80 bg-blue-900/60 cursor-pointer'
                      : lockedOut
                        ? 'border-slate-800 bg-slate-950/50 opacity-50 cursor-not-allowed'
                        : isNew
                          ? 'border-amber-400/80 bg-slate-800 hover:bg-slate-700 cursor-pointer'
                          : 'border-slate-700 bg-slate-800 hover:bg-slate-700 cursor-pointer'
                  }`}
                >
                  <img
                    src={portraits[type]}
                    alt=""
                    className="h-10 w-10 shrink-0 rounded-md bg-slate-950/70 object-contain"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1">
                      <span className="truncate text-[11px] font-bold">{config.name}</span>
                      {isNew && (
                        <span className="shrink-0 rounded bg-amber-400 px-1 text-[8px] font-black uppercase text-slate-950">
                          New
                        </span>
                      )}
                    </span>
                    <span className="block truncate text-[9px] font-semibold text-slate-300">
                      {config.role} · {config.cost} funds
                    </span>
                    <span className="block truncate text-[8px] font-medium leading-tight text-slate-400">
                      {config.roleTip}
                    </span>
                  </span>
                  {picked ? (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-cyan-500 text-[10px] font-black text-slate-950">
                      {orderIndex + 1}
                    </span>
                  ) : (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-600 text-slate-500">
                      <Check className="h-3 w-3 opacity-0" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-800 px-5 py-3">
          <p className="text-[10px] font-medium text-slate-500">
            {ready ? 'Your 8 powers are locked for the entire run.' : `Select ${LOADOUT_POWERS - selected.length} more to deploy.`}
          </p>
          <div className="flex gap-2">
            <button onClick={onCancel} className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700 cursor-pointer">
              Cancel
            </button>
            <button
              onClick={() => onConfirm(selected)}
              disabled={!ready}
              className={`rounded-lg px-4 py-2 text-xs font-bold text-white transition-colors ${
                ready ? 'bg-blue-600 hover:bg-blue-500 cursor-pointer' : 'bg-slate-700 opacity-50 cursor-not-allowed'
              }`}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Free Play intensity chooser: endless waves, full arsenal, no campaign clear gate. */
export const FreePlayModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSelect: (intensity: FreePlayIntensity) => void;
}> = ({ isOpen, onClose, onSelect }) => {
  if (!isOpen) return null;

  const intensities: FreePlayIntensity[] = ['relaxed', 'standard', 'intense'];
  const tones: Record<FreePlayIntensity, { icon: React.ReactNode; ring: string; chip: string }> = {
    relaxed: {
      icon: <ShieldCheck className="h-5 w-5" />,
      ring: 'border-emerald-500/60 hover:border-emerald-400',
      chip: 'text-emerald-300',
    },
    standard: {
      icon: <Shield className="h-5 w-5" />,
      ring: 'border-blue-500/60 hover:border-blue-400',
      chip: 'text-blue-300',
    },
    intense: {
      icon: <Flame className="h-5 w-5" />,
      ring: 'border-red-500/60 hover:border-red-400',
      chip: 'text-red-300',
    },
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4 select-none">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-4">
          <div className="rounded-xl bg-emerald-600/30 p-2 text-emerald-300">
            <InfinityIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold leading-tight">Free Play — Endless Siege</h2>
            <p className="text-xs text-slate-400">
              Full arsenal, full syndicate roster, continuous waves. Pick an intensity, then your 8 powers.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
            title="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-3 overflow-y-auto p-5 sm:grid-cols-3">
          {intensities.map((intensity) => {
            const config = FREE_PLAY_CONFIG[intensity];
            const tone = tones[intensity];
            return (
              <button
                key={intensity}
                onClick={() => onSelect(intensity)}
                className={`flex flex-col rounded-xl border-2 bg-slate-950/70 p-4 text-left transition-colors cursor-pointer ${tone.ring}`}
              >
                <div className={`flex items-center gap-2 ${tone.chip}`}>
                  {tone.icon}
                  <span className="text-sm font-bold">{config.label}</span>
                </div>
                <p className="mt-2 text-[11px] leading-snug text-slate-400">{config.description}</p>
                <div className="mt-3 flex flex-col gap-1 border-t border-slate-800 pt-2 text-[10px] text-slate-400">
                  <span className="flex justify-between"><span>Starting funds</span><span className="font-bold text-amber-300 tabular-nums">{config.startingFunds}</span></span>
                  <span className="flex justify-between"><span>Wave cadence</span><span className="font-bold text-slate-200 tabular-nums">{config.waveGap}s gap</span></span>
                  <span className="flex justify-between"><span>Wave size</span><span className="font-bold text-slate-200 tabular-nums">{config.baseWaveSize}→{config.maxWaveSize}</span></span>
                  <span className="flex justify-between"><span>Enemy strength</span><span className="font-bold text-slate-200 tabular-nums">×{config.hpMult}</span></span>
                </div>
                <span className="mt-3 flex items-center justify-center gap-1 rounded-lg bg-slate-800 py-1.5 text-[11px] font-bold text-white">
                  <Zap className="h-3.5 w-3.5" />
                  Choose Loadout
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
