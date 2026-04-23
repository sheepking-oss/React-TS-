import React, { useCallback, useEffect } from 'react'
import { useGameState } from '../hooks/useGameState'
import { useGameLoop } from '../hooks/useGameLoop'
import { useKeyboard } from '../hooks/useKeyboard'
import { useGameEngine } from '../game/GameEngine'
import PlayerPlane from './PlayerPlane'
import EnemyPlane from './EnemyPlane'
import Bullet from './Bullet'
import PowerUpItem from './PowerUpItem'
import ExplosionEffect from './ExplosionEffect'
import GameUI from './GameUI'
import StartScreen from './StartScreen'
import GameOverScreen from './GameOverScreen'
import { GAME_WIDTH, GAME_HEIGHT } from '../constants'

const Game: React.FC = () => {
  const {
    gameState,
    startGame,
    pauseGame,
    resumeGame,
    endGame,
    updateScore,
    updateLives,
    updatePlayerPosition,
    updatePlayer,
    addBullet,
    addEnemy,
    addPowerUp,
    addExplosion,
    updateBullets,
    updateEnemies,
    updatePowerUps,
    updateExplosions,
    setBossDefeated,
    setBossActive,
    setScreenShake,
    updateLevelUpDisplay,
    advanceWave
  } = useGameState()

  const { keys, consumeKeyPress } = useKeyboard()

  const { gameLoop, useBomb } = useGameEngine(
    gameState,
    updatePlayer,
    updatePlayerPosition,
    addBullet,
    addEnemy,
    addPowerUp,
    addExplosion,
    updateBullets,
    updateEnemies,
    updatePowerUps,
    updateExplosions,
    updateScore,
    updateLives,
    setBossDefeated,
    setBossActive,
    setScreenShake,
    endGame,
    updateLevelUpDisplay,
    advanceWave
  )

  const wrappedGameLoop = useCallback((deltaTime: number) => {
    gameLoop(deltaTime, keys)
  }, [gameLoop, keys])

  useGameLoop(wrappedGameLoop, gameState.isPlaying && !gameState.isPaused && !gameState.isGameOver)

  useEffect(() => {
    if (consumeKeyPress('KeyP')) {
      if (gameState.isPlaying && !gameState.isGameOver) {
        pauseGame()
      }
    }
    if (consumeKeyPress('KeyB')) {
      if (gameState.isPlaying && !gameState.isPaused && !gameState.isGameOver) {
        useBomb()
      }
    }
  }, [consumeKeyPress, gameState.isPlaying, gameState.isPaused, gameState.isGameOver, pauseGame, useBomb])

  const handleStart = () => {
    startGame()
  }

  const handleRestart = () => {
    startGame()
  }

  const getShakeOffset = () => {
    if (gameState.screenShake === 0) return { x: 0, y: 0 }
    return {
      x: (Math.random() - 0.5) * gameState.screenShake,
      y: (Math.random() - 0.5) * gameState.screenShake
    }
  }

  const shakeOffset = getShakeOffset()
  const isNewHighScore = gameState.isGameOver && gameState.score >= gameState.highScore

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#1a1a2e'
      }}
    >
      <div
        style={{
          position: 'relative',
          width: GAME_WIDTH,
          height: GAME_HEIGHT,
          overflow: 'hidden',
          backgroundColor: '#0a0a20',
          border: '3px solid #4a90d9',
          borderRadius: 8,
          boxShadow: '0 0 30px rgba(74, 144, 217, 0.5)',
          transform: `translate(${shakeOffset.x}px, ${shakeOffset.y}px)`,
          transition: 'transform 0.05s'
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.03) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
            pointerEvents: 'none'
          }}
        />

        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            overflow: 'hidden',
            pointerEvents: 'none'
          }}
        >
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: 2,
                height: 2,
                backgroundColor: 'rgba(255, 255, 255, 0.6)',
                borderRadius: '50%',
                animation: `fall ${3 + Math.random() * 4}s linear infinite`,
                animationDelay: `${Math.random() * 3}s`
              }}
            />
          ))}
        </div>

        {gameState.isPlaying && !gameState.isGameOver && (
          <>
            <GameUI
              score={gameState.score}
              lives={gameState.lives}
              level={gameState.level}
              bombs={gameState.player.bombs}
              highScore={gameState.highScore}
              isPaused={gameState.isPaused}
              isDoubleBullet={gameState.player.isDoubleBullet}
              isShielded={gameState.player.isShielded}
            />

            {gameState.bullets.map(bullet => (
              <Bullet key={bullet.id} bullet={bullet} />
            ))}

            {gameState.enemies.map(enemy => (
              <EnemyPlane key={enemy.id} enemy={enemy} />
            ))}

            {gameState.powerUps.map(powerUp => (
              <PowerUpItem key={powerUp.id} powerUp={powerUp} />
            ))}

            {gameState.explosions.map(explosion => (
              <ExplosionEffect key={explosion.id} explosion={explosion} />
            ))}

            <PlayerPlane player={gameState.player} />
          </>
        )}

        {!gameState.isPlaying && !gameState.isGameOver && (
          <StartScreen highScore={gameState.highScore} onStart={handleStart} />
        )}

        {gameState.isGameOver && (
          <GameOverScreen
            score={gameState.score}
            highScore={gameState.highScore}
            isNewHighScore={isNewHighScore}
            onRestart={handleRestart}
          />
        )}
      </div>

      <style>{`
        @keyframes fall {
          from {
            transform: translateY(-10px);
          }
          to {
            transform: translateY(${GAME_HEIGHT + 10}px);
          }
        }

        @keyframes pulse {
          from {
            opacity: 0.8;
            transform: scale(1);
          }
          to {
            opacity: 1;
            transform: scale(1.05);
          }
        }

        @keyframes float {
          from {
            transform: translateY(0);
          }
          to {
            transform: translateY(-5px);
          }
        }

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          margin: 0;
          padding: 0;
          font-family: 'Arial', sans-serif;
        }
      `}</style>
    </div>
  )
}

export default Game
