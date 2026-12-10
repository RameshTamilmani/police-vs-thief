import React from 'react';
import { Shield, Trophy, AlertTriangle, Play, RotateCcw, ArrowRight } from 'lucide-react';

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
  onNextStage: () => void;
  onRetry: () => void;
}> = ({ isOpen, stageNumber, score, onNextStage, onRetry }) => (
  <ModalBase isOpen={isOpen} title={`Stage ${stageNumber} Cleared!`} icon={<Trophy className="w-8 h-8 text-yellow-400" />}>
    <p className="text-sm text-slate-300 mb-6">
      Outstanding tactical defense! The bank vault is secure and the thieves have been repelled.
    </p>
    <div className="bg-slate-950 p-4 rounded-xl mb-6 flex justify-between items-center border border-slate-800">
      <span className="text-sm text-slate-400">Stage Score</span>
      <span className="text-lg font-bold text-emerald-400 tabular-nums">{score}</span>
    </div>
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
