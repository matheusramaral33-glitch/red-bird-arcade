import React from 'react';
import { Play, Palette, Settings, Trophy, Sparkles, Gamepad2 } from 'lucide-react';
import { GameEngine } from '../game/GameEngine';
import { soundEngine } from '../game/audio';

interface StartMenuProps {
  engine: GameEngine;
  onStart: () => void;
  onOpenSkins: () => void;
  onOpenSettings: () => void;
}

export const StartMenu: React.FC<StartMenuProps> = ({
  engine,
  onStart,
  onOpenSkins,
  onOpenSettings,
}) => {
  const currentSkin = engine.getCurrentSkin();

  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-between p-6 bg-slate-950/40 backdrop-blur-[2px] select-none pointer-events-auto">
      {/* Top Banner: High Score & Total Coins */}
      <div className="w-full max-w-md flex items-center justify-between pt-2">
        <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-900/80 border border-amber-500/30 text-amber-300 font-semibold text-sm shadow-md">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span>RECORDE: {engine.stats.highScore}</span>
        </div>

        <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-900/80 border border-amber-500/30 text-amber-300 font-semibold text-sm shadow-md">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{engine.stats.totalCoins} MOEDAS</span>
        </div>
      </div>

      {/* Main Title & Bird Preview */}
      <div className="flex flex-col items-center gap-4 text-center my-auto">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 border border-red-500/40 text-red-300 font-bold text-xs tracking-wider uppercase mb-2">
            EDITION ARCADE 2D
          </div>
          <h1 className="text-5xl md:text-6xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-red-400 via-rose-500 to-amber-500 drop-shadow-[0_4px_12px_rgba(239,68,68,0.5)]">
            RED BIRD
          </h1>
          <p className="text-slate-300 font-medium text-sm md:text-base">
            Desvie de obstáculos com precisão e controle supremo
          </p>
        </div>

        {/* Bird Skin Tag */}
        <button
          onClick={() => {
            soundEngine.playClick();
            onOpenSkins();
          }}
          className="group flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-200 transition-all cursor-pointer shadow-lg hover:scale-105 active:scale-95"
        >
          <div
            className="w-5 h-5 rounded-full border border-white/40 shadow-sm"
            style={{ backgroundColor: currentSkin.primaryColor }}
          />
          <span className="font-semibold text-sm">Visual: {currentSkin.name}</span>
          <Palette className="w-4 h-4 text-slate-400 group-hover:text-amber-400 transition-colors" />
        </button>

        {/* Big PLAY Button */}
        <button
          onClick={() => {
            soundEngine.playClick();
            onStart();
          }}
          className="group relative px-10 py-5 rounded-3xl font-black text-2xl text-white bg-gradient-to-r from-red-500 via-rose-600 to-amber-500 hover:from-red-400 hover:via-rose-500 hover:to-amber-400 shadow-2xl shadow-red-500/30 hover:shadow-red-500/50 hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-4 mt-2"
        >
          <Play className="w-8 h-8 fill-white group-hover:translate-x-1 transition-transform" />
          <span>JOGAR</span>
        </button>
      </div>

      {/* Footer Navigation & Controls Hint */}
      <div className="w-full max-w-md flex flex-col items-center gap-4 pb-2">
        <div className="flex items-center justify-center gap-4 w-full">
          <button
            onClick={() => {
              soundEngine.playClick();
              onOpenSkins();
            }}
            className="flex-1 py-3.5 px-4 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md hover:scale-102 active:scale-98"
          >
            <Palette className="w-4 h-4 text-purple-400" />
            <span>VISUAIS</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playClick();
              onOpenSettings();
            }}
            className="flex-1 py-3.5 px-4 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md hover:scale-102 active:scale-98"
          >
            <Settings className="w-4 h-4 text-slate-400" />
            <span>AJUSTES</span>
          </button>
        </div>

        {/* Keyboard / Touch Hint */}
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs text-slate-400 font-medium">
          <Gamepad2 className="w-4 h-4 text-slate-400" />
          <span>Controle: <strong className="text-slate-200">ESPAÇO</strong> ou <strong className="text-slate-200">CLIQUE</strong> para PULAR</span>
        </div>
      </div>
    </div>
  );
};
