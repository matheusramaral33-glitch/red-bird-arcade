import React from 'react';
import { X, Check, Lock, Palette, Trophy, Sparkles } from 'lucide-react';
import { GameEngine } from '../game/GameEngine';
import { BIRD_SKINS } from '../game/skins';
import { soundEngine } from '../game/audio';

interface SkinsModalProps {
  engine: GameEngine;
  onClose: () => void;
}

export const SkinsModal: React.FC<SkinsModalProps> = ({ engine, onClose }) => {
  const [, setRefresh] = React.useState(0);

  const handleSelectSkin = (skinId: string) => {
    soundEngine.playClick();
    engine.selectSkin(skinId);
    setRefresh((prev) => prev + 1);
  };

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in select-none pointer-events-auto">
      <div className="bg-slate-900 border border-slate-700/80 p-6 rounded-3xl shadow-2xl max-w-lg w-full flex flex-col gap-5 relative max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <Palette className="w-6 h-6 text-purple-400" />
            GALERIA DE VISUAIS
          </h2>
          <button
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Skins Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto pr-1 max-h-[60vh]">
          {BIRD_SKINS.map((skin) => {
            const isUnlocked = engine.stats.unlockedSkinIds.includes(skin.id);
            const isSelected = engine.stats.selectedSkinId === skin.id;

            return (
              <div
                key={skin.id}
                className={`p-4 rounded-2xl border flex flex-col justify-between transition-all relative ${
                  isSelected
                    ? 'bg-purple-950/40 border-purple-500 shadow-lg shadow-purple-500/10'
                    : isUnlocked
                    ? 'bg-slate-800/80 border-slate-700 hover:border-slate-600'
                    : 'bg-slate-950/60 border-slate-800 opacity-80'
                }`}
              >
                {/* Bird Color Preview Bubble */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-full border-2 border-white/50 shadow-md relative flex items-center justify-center"
                      style={{ backgroundColor: skin.primaryColor }}
                    >
                      <div
                        className="w-3 h-3 rounded-full absolute bottom-0 right-0 border border-white/30"
                        style={{ backgroundColor: skin.beakColor }}
                      />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-100 text-sm">{skin.name}</h3>
                      <p className="text-xs text-slate-400 leading-tight">{skin.description}</p>
                    </div>
                  </div>
                </div>

                {/* Status & Action */}
                <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  {isUnlocked ? (
                    isSelected ? (
                      <span className="flex items-center gap-1.5 text-xs font-black text-purple-400 bg-purple-500/20 px-3 py-1.5 rounded-xl border border-purple-500/40">
                        <Check className="w-3.5 h-3.5" />
                        EQUIPADO
                      </span>
                    ) : (
                      <button
                        onClick={() => handleSelectSkin(skin.id)}
                        className="text-xs font-bold text-white bg-slate-700 hover:bg-slate-600 px-4 py-1.5 rounded-xl border border-slate-600 transition-all cursor-pointer shadow-sm active:scale-95"
                      >
                        EQUIPAR
                      </button>
                    )
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-amber-400/90 bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-500/20 w-full justify-center">
                      <Lock className="w-3.5 h-3.5 text-amber-400" />
                      {skin.requiredScore > 0 && (
                        <span className="flex items-center gap-1">
                          <Trophy className="w-3 h-3" />
                          Requer {skin.requiredScore} pts
                        </span>
                      )}
                      {skin.requiredCoins > 0 && (
                        <span className="flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          Requer {skin.requiredCoins} moedas
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <button
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          className="w-full py-3.5 rounded-2xl font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer"
        >
          FECHAR
        </button>
      </div>
    </div>
  );
};
