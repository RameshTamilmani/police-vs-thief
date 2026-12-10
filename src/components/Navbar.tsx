import React from 'react';
import { Volume2, VolumeX, Map, Play, Pause, RotateCcw, FastForward, Gamepad2, MousePointer } from 'lucide-react';
import { GamePhase, ControlMode } from '../types';

interface NavbarProps {
  gamePhase: GamePhase;
  currentStage: number;
  controlMode: ControlMode;
  setControlMode: (mode: ControlMode) => void;
  audioEnabled: boolean;
  setAudioEnabled: (enabled: boolean) => void;
  gameSpeed: 1 | 2;
  setGameSpeed: (speed: 1 | 2) => void;
  onOpenStageSelect: () => void;
  onPauseGame: () => void;
  onResumeGame: () => void;
  onRestartStage: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  gamePhase,
  currentStage,
  controlMode,
  setControlMode,
  audioEnabled,
  setAudioEnabled,
  gameSpeed,
  setGameSpeed,
  onOpenStageSelect,
  onPauseGame,
  onResumeGame,
  onRestartStage,
}) => {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-1.5 bg-slate-950 border-b border-slate-800 text-white select-none z-30 shrink-0">
      <div className="flex items-center gap-3">
        <span className="text-xs font-bold tracking-wide text-slate-200 whitespace-nowrap">
          Stage {currentStage} / 25
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setControlMode(controlMode === 'mouse' ? 'gamepad' : 'mouse')}
          className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-md text-xs font-medium text-slate-200 cursor-pointer whitespace-nowrap"
        >
          {controlMode === 'mouse' ? (
            <MousePointer className="w-3.5 h-3.5 text-sky-400" />
          ) : (
            <Gamepad2 className="w-3.5 h-3.5 text-amber-400" />
          )}
          <span>{controlMode === 'mouse' ? 'Mouse & Keyboard' : 'Console Controller'}</span>
        </button>

        <button
          onClick={() => setGameSpeed(gameSpeed === 1 ? 2 : 1)}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold border cursor-pointer whitespace-nowrap ${
            gameSpeed === 2
              ? 'bg-amber-600 border-amber-400 text-white'
              : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
          }`}
          title="Toggle Simulation Speed"
        >
          <FastForward className="w-3.5 h-3.5" />
          <span>{gameSpeed}x</span>
        </button>

        <button
          onClick={onOpenStageSelect}
          className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-900 hover:bg-slate-800 rounded-md text-xs font-medium border border-slate-700 cursor-pointer whitespace-nowrap"
        >
          <Map className="w-3.5 h-3.5 text-blue-400" />
          <span>Stages</span>
        </button>

        <button
          onClick={() => setAudioEnabled(!audioEnabled)}
          className="p-1.5 bg-slate-900 hover:bg-slate-800 rounded-md border border-slate-700 text-slate-300 cursor-pointer"
          title={audioEnabled ? 'Mute Audio' : 'Unmute Audio'}
        >
          {audioEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-slate-500" />}
        </button>

        {gamePhase === 'playing' && (
          <button
            onClick={onPauseGame}
            className="flex items-center gap-1 px-2.5 py-1 bg-slate-900 hover:bg-slate-800 rounded-md text-xs font-medium border border-slate-700 cursor-pointer whitespace-nowrap"
          >
            <Pause className="w-3.5 h-3.5" />
            <span>Pause</span>
          </button>
        )}

        {gamePhase === 'paused' && (
          <button
            onClick={onResumeGame}
            className="flex items-center gap-1 px-2.5 py-1 bg-blue-600 hover:bg-blue-500 rounded-md text-xs font-medium text-white cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Resume</span>
          </button>
        )}

        <button
          onClick={onRestartStage}
          className="p-1.5 bg-slate-900 hover:bg-slate-800 rounded-md border border-slate-700 text-slate-300 cursor-pointer"
          title="Restart Stage"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
