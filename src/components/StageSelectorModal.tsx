import React from 'react';
import { STAGES } from '../game/constants';
import { GameProgress } from '../types';
import { Shield, Lock, Star, X, Infinity as InfinityIcon } from 'lucide-react';

interface StageSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  progress: GameProgress;
  onSelectStage: (stageNum: number) => void;
  onFreePlay: () => void;
}

export const StageSelectorModal: React.FC<StageSelectorModalProps> = ({
  isOpen,
  onClose,
  progress,
  onSelectStage,
  onFreePlay,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 select-none">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg text-white">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Precinct Campaign: 25 Stages</h2>
              <p className="text-xs text-slate-400">Select an unlocked stage to deploy your tactical units.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {STAGES.map((stage) => {
            const isUnlocked = stage.stageNumber <= progress.unlockedStage;
            const stars = progress.stageStars[stage.stageNumber] || 0;

            return (
              <button
                key={stage.stageNumber}
                disabled={!isUnlocked}
                onClick={() => {
                  onSelectStage(stage.stageNumber);
                  onClose();
                }}
                className={`flex flex-col p-4 rounded-xl border text-left transition-colors ${
                  isUnlocked
                    ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 hover:border-blue-500 cursor-pointer shadow-lg group'
                    : 'bg-slate-950 border-slate-900 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-2">
                  <span className="text-xs font-semibold text-blue-400 tabular-nums">
                    Stage {stage.stageNumber}
                  </span>
                  {!isUnlocked ? (
                    <Lock className="w-4 h-4 text-slate-600" />
                  ) : (
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= stars ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <h3 className="text-sm font-bold text-white group-hover:text-blue-300 transition-colors line-clamp-1 mb-1">
                  {stage.title.split(': ')[1] || stage.title}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 mb-3">
                  {stage.modifier}
                </p>

                <div className="mt-auto pt-2 border-t border-slate-700 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="capitalize">{stage.lighting}</span>
                  <span>{stage.waves.length} Waves</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="border-t border-slate-800 bg-slate-950 px-6 py-3">
          <button
            onClick={onFreePlay}
            className="flex w-full items-center justify-between gap-3 rounded-xl border border-emerald-500/60 bg-emerald-950/60 px-4 py-2.5 text-left transition-colors hover:border-emerald-400 hover:bg-emerald-900/60 cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <span className="rounded-lg bg-emerald-600 p-1.5 text-white">
                <InfinityIcon className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-sm font-bold text-emerald-100">Free Play — Endless Siege</span>
                <span className="block text-[11px] text-emerald-300/80">
                  Full arsenal and roster · choose intensity and your 8 powers
                </span>
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
