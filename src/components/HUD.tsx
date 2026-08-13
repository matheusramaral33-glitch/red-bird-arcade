import React from 'react';
import { Pause, Play, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { GameEngine } from '../game/GameEngine';

interface HUDProps {
  engine: GameEngine;
  score: number;
  coins: number;
  isPaused: boolean;
  onPauseToggle: () => void;
  onOpenSettings: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  engine,
  score,
  coins,
  isPaused,
  onPauseToggle,
  onOpenSettings,
}) => {
  return (
    <div className="absolute inset-0 pointer-events-none p-4 md:p-6 flex flex-col justify-between z-10 select-none">
      {/* Top Bar */}
      <div className="flex items-center justify-between w-full">
        {/* Left: Pause Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onPauseToggle();
          }}
          className="pointer-events-auto p-3 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-slate-700/60 text-white shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
          title={isPaused ? 'Continuar' : 'Pausar'}
        >
          {isPaused ? <Play className="w-6 h-6 text-emerald-400" /> : <Pause className="w-6 h-6 text-slate-200" />}
        </button>

        {/* Center: Live Score Display */}
        <div className="flex flex-col items-center">
          <div className="px-6 py-2 rounded-2xl bg-slate-900/85 backdrop-blur-md border border-slate-700/80 shadow-2xl flex items-center gap-3">
            <span className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-100 to-slate-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] tracking-wider">
              {score}
            </span>
          </div>
          {engine.stats.highScore > 0 && (
            <span className="text-xs font-semibold text-amber-300/90 mt-1 bg-slate-950/70 px-3 py-0.5 rounded-full border border-amber-500/30">
              RECORDE: {engine.stats.highScore}
            </span>
          )}
        </div>

        {/* Right: Coins Counter & Settings Quick Icon */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-amber-500/40 text-amber-400 font-bold shadow-lg">
            <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
            <span className="text-lg text-amber-300">{coins}</span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenSettings();
            }}
            className="pointer-events-auto p-3 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-slate-700/60 text-slate-300 shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
            title="Configurações"
          >
            {engine.settings.sfxMuted ? (
              <VolumeX className="w-6 h-6 text-rose-400" />
            ) : (
              <Volume2 className="w-6 h-6 text-slate-200" />
            )}
          </button>
        </div>
      </div>

      {/* Pause Modal Overlay */}
      {isPaused && (
        <div className="pointer-events-auto absolute inset-0 bg-slate-950/70 backdrop-blur-md flex flex-col items-center justify-center p-6 z-20 animate-fade-in">
          <div className="bg-slate-900/90 border border-slate-700 p-8 rounded-3xl shadow-2xl max-w-sm w-full text-center flex flex-col items-center gap-6">
            <h2 className="text-3xl font-black text-white tracking-wider">JOGO PAUSADO</h2>

            <div className="flex flex-col w-full gap-3">
              <button
                onClick={onPauseToggle}
                className="w-full py-4 rounded-2xl font-bold text-lg bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white shadow-lg shadow-emerald-500/20 active:scale-98 transition-all cursor-pointer"
              >
                CONTINUAR
              </button>

              <button
                onClick={onOpenSettings}
                className="w-full py-3.5 rounded-2xl font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 active:scale-98 transition-all cursor-pointer"
              >
                CONFIGURAÇÕES
              </button>

              <button
                onClick={() => engine.returnToMenu()}
                className="w-full py-3.5 rounded-2xl font-semibold bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 active:scale-98 transition-all cursor-pointer"
              >
                SAIR PARA O MENU
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
