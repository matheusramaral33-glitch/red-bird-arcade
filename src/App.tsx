import React, { useState, useMemo, useEffect } from 'react';
import { GameEngine } from './game/GameEngine';
import { GameCanvas } from './components/GameCanvas';
import { HUD } from './components/HUD';
import { StartMenu } from './components/StartMenu';
import { GameOverModal } from './components/GameOverModal';
import { SettingsModal } from './components/SettingsModal';
import { SkinsModal } from './components/SkinsModal';
import { GameState } from './types';

export default function App() {
  const engine = useMemo(() => new GameEngine(), []);

  const [gameState, setGameState] = useState<GameState>(engine.state);
  const [score, setScore] = useState<number>(engine.score);
  const [coins, setCoins] = useState<number>(engine.coinsEarnedThisRun);

  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showSkins, setShowSkins] = useState<boolean>(false);

  useEffect(() => {
    engine.onStateChange = (newState: GameState) => {
      setGameState(newState);
      setScore(engine.score);
      setCoins(engine.coinsEarnedThisRun);
    };

    engine.onScoreUpdate = (newScore: number, newCoins: number) => {
      setScore(newScore);
      setCoins(newCoins);
    };
  }, [engine]);

  return (
    <div className="relative w-screen h-screen bg-slate-950 font-sans overflow-hidden flex items-center justify-center select-none">
      {/* 2D Canvas Engine */}
      <GameCanvas engine={engine} />

      {/* Start Menu Overlay */}
      {gameState === 'MENU' && (
        <StartMenu
          engine={engine}
          onStart={() => engine.startGame()}
          onOpenSkins={() => setShowSkins(true)}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      {/* Live Game HUD (Playing or Paused) */}
      {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
        <HUD
          engine={engine}
          score={score}
          coins={coins}
          isPaused={gameState === 'PAUSED'}
          onPauseToggle={() => {
            if (gameState === 'PLAYING') engine.pauseGame();
            else if (gameState === 'PAUSED') engine.resumeGame();
          }}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      {/* Game Over Modal */}
      {gameState === 'GAMEOVER' && (
        <GameOverModal
          engine={engine}
          onRestart={() => engine.startGame()}
          onMenu={() => engine.returnToMenu()}
        />
      )}

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal engine={engine} onClose={() => setShowSettings(false)} />
      )}

      {/* Skins Modal */}
      {showSkins && (
        <SkinsModal engine={engine} onClose={() => setShowSkins(false)} />
      )}
    </div>
  );
}
