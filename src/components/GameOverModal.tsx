import React from 'react';
import { RotateCcw, Home, Trophy, Sparkles, Award } from 'lucide-react';
import { GameEngine } from '../game/GameEngine';
import { soundEngine } from '../game/audio';

interface GameOverModalProps {
  engine: GameEngine;
  onRestart: () => void;
  onMenu: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  engine,
  onRestart,
  onMenu,
}) => {
  const isNewRecord = engine.isNewRecord;

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in select-none pointer-events-auto">
      <div className="bg-slate-900/95 border border-slate-700/80 p-6 md:p-8 rounded-3xl shadow-2xl max-w-sm w-full text-center flex flex-col items-center gap-5 relative overflow-hidden">
        {/* Top Glow Accent */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-24 bg-red-500/20 blur-2xl rounded-full" />

        {/* Title */}
        <div>
          <h2 className="text-3xl md:text-4xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-rose-400 via-red-500 to-amber-500">
            GAME OVER
          </h2>
          <p className="text-slate-400 text-xs mt-1 font-medium">Boa partida!</p>
        </div>

        {/* New Record Banner */}
        {isNewRecord && (
          <div className="flex items-center justify-center gap-2 w-full py-2 px-4 rounded-xl bg-amber-500/20 border border-amber-500/50 text-amber-300 font-bold text-sm animate-bounce shadow-lg">
            <Award className="w-5 h-5 text-amber-400" />
            <span>NOVO RECORDE PESSOAL!</span>
          </div>
        )}

        {/* Score & Record Cards */}
        <div className="grid grid-cols-2 gap-3 w-full">
          {/* Current Score */}
          <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-2xl flex flex-col items-center">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pontuação</span>
            <span className="text-3xl font-black text-white mt-1">{engine.score}</span>
          </div>

          {/* High Score */}
          <div className="bg-slate-950/60 border border-amber-500/30 p-4 rounded-2xl flex flex-col items-center relative">
            <Trophy className="w-4 h-4 text-amber-400 absolute top-3 right-3" />
            <span className="text-xs font-semibold text-amber-400/90 uppercase tracking-wider">Melhor</span>
            <span className="text-3xl font-black text-amber-300 mt-1">{engine.stats.highScore}</span>
          </div>
        </div>

        {/* Coins Earned Row */}
        <div className="flex items-center justify-between w-full px-4 py-2.5 rounded-xl bg-slate-950/40 border border-slate-800 text-sm">
          <div className="flex items-center gap-2 text-slate-300">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Moedas coletadas:</span>
          </div>
          <span className="font-bold text-amber-300">+{engine.coinsEarnedThisRun}</span>
        </div>

        {/* Buttons */}
        <div className="flex flex-col w-full gap-3 pt-2">
          <button
            onClick={() => {
              soundEngine.playClick();
              onRestart();
            }}
            className="w-full py-4 rounded-2xl font-black text-lg bg-gradient-to-r from-red-500 via-rose-600 to-amber-500 hover:from-red-400 hover:via-rose-500 hover:to-amber-400 text-white shadow-xl shadow-red-500/20 active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-3"
          >
            <RotateCcw className="w-5 h-5" />
            <span>JOGAR NOVAMENTE</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playClick();
              onMenu();
            }}
            className="w-full py-3.5 rounded-2xl font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4 text-slate-400" />
            <span>MENU PRINCIPAL</span>
          </button>
        </div>

        <span className="text-xs text-slate-400 font-medium pt-1">
          Atalho: Pressione <strong className="text-slate-200">ESPAÇO</strong> para reiniciar
        </span>
      </div>
    </div>
  );
};
