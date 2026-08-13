import React from 'react';
import { X, Volume2, VolumeX, Music, Sparkles, Gamepad2 } from 'lucide-react';
import { GameEngine } from '../game/GameEngine';
import { GameSettings } from '../types';
import { soundEngine } from '../game/audio';

interface SettingsModalProps {
  engine: GameEngine;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ engine, onClose }) => {
  const [settings, setSettings] = React.useState<GameSettings>({ ...engine.settings });

  const handleChange = (key: keyof GameSettings, value: unknown) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    engine.updateSettings(updated);
  };

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in select-none pointer-events-auto">
      <div className="bg-slate-900 border border-slate-700/80 p-6 rounded-3xl shadow-2xl max-w-md w-full flex flex-col gap-6 relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            AJUSTES E CONFIGURAÇÕES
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

        {/* Settings Form */}
        <div className="flex flex-col gap-5">
          {/* SFX Volume */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm font-semibold text-slate-200">
              <span className="flex items-center gap-2">
                {settings.sfxMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
                Efeitos Sonoros (SFX)
              </span>
              <button
                onClick={() => handleChange('sfxMuted', !settings.sfxMuted)}
                className={`text-xs px-2.5 py-1 rounded-lg border font-bold transition-all cursor-pointer ${
                  settings.sfxMuted
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                }`}
              >
                {settings.sfxMuted ? 'MUTE' : 'ATIVADO'}
              </button>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.sfxVolume}
              disabled={settings.sfxMuted}
              onChange={(e) => handleChange('sfxVolume', parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400 disabled:opacity-30"
            />
          </div>

          {/* Music Volume */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm font-semibold text-slate-200">
              <span className="flex items-center gap-2">
                <Music className="w-4 h-4 text-cyan-400" />
                Música de Fundo (BGM)
              </span>
              <button
                onClick={() => handleChange('musicMuted', !settings.musicMuted)}
                className={`text-xs px-2.5 py-1 rounded-lg border font-bold transition-all cursor-pointer ${
                  settings.musicMuted
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                }`}
              >
                {settings.musicMuted ? 'MUTE' : 'ATIVADO'}
              </button>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.musicVolume}
              disabled={settings.musicMuted}
              onChange={(e) => handleChange('musicVolume', parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 disabled:opacity-30"
            />
          </div>

          {/* Particle Quality */}
          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              Efeitos de Partículas
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['low', 'medium', 'high'] as const).map((density) => (
                <button
                  key={density}
                  onClick={() => handleChange('particleDensity', density)}
                  className={`py-2 px-3 rounded-xl font-bold text-xs capitalize border transition-all cursor-pointer ${
                    settings.particleDensity === density
                      ? 'bg-purple-600 text-white border-purple-400 shadow-md'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-750'
                  }`}
                >
                  {density === 'low' ? 'Baixo' : density === 'medium' ? 'Médio' : 'Alto'}
                </button>
              ))}
            </div>
          </div>

          {/* Controls Reference */}
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col gap-2 text-xs text-slate-300">
            <span className="font-bold text-slate-200 flex items-center gap-1.5 text-sm">
              <Gamepad2 className="w-4 h-4 text-amber-400" />
              Guia de Comandos
            </span>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <strong className="text-white">Pular / Impulso:</strong> ESPAÇO, W ou Clique
              </div>
              <div>
                <strong className="text-white">Pausar / Unpause:</strong> ESC ou P
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <button
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          className="w-full py-3.5 rounded-2xl font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all cursor-pointer shadow-lg"
        >
          CONCLUÍDO
        </button>
      </div>
    </div>
  );
};
