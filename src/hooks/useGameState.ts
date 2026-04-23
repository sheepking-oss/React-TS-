import { useState, useCallback, useEffect } from 'react'
import { GameState, Player, EnemyType } from '../types'
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  PLAYER_WIDTH,
  PLAYER_HEIGHT,
  BOSS_TYPE,
  STORAGE_KEY_HIGH_SCORE,
  BOSS_SPAWN_SCORE
} from '../constants'
import { getHighScore, setHighScore } from '../utils'

const createInitialPlayer = (): Player => ({
  id: 'player',
  x: GAME_WIDTH / 2 - PLAYER_WIDTH / 2,
  y: GAME_HEIGHT - PLAYER_HEIGHT - 50,
  width: PLAYER_WIDTH,
  height: PLAYER_HEIGHT,
  lives: 3,
  score: 0,
  level: 1,
  isShielded: false,
  shieldTime: 0,
  isDoubleBullet: false,
  doubleBulletTime: 0,
  bombs: 2
})

const createInitialState = (): GameState => ({
  isPlaying: false,
  isPaused: false,
  isGameOver: false,
  player: createInitialPlayer(),
  bullets: [],
  enemies: [],
  powerUps: [],
  explosions: [],
  score: 0,
  lives: 3,
  level: 1,
  highScore: getHighScore(),
  bossSpawned: false,
  bossDefeated: false,
  screenShake: 0
})

export const useGameState = () => {
  const [gameState, setGameState] = useState<GameState>(createInitialState())

  const startGame = useCallback(() => {
    const initialState = createInitialState()
    setGameState({
      ...initialState,
      isPlaying: true
    })
  }, [])

  const pauseGame = useCallback(() => {
    setGameState(prev => {
      if (!prev.isPlaying || prev.isGameOver) return prev
      return { ...prev, isPaused: !prev.isPaused }
    })
  }, [])

  const resumeGame = useCallback(() => {
    setGameState(prev => ({ ...prev, isPaused: false }))
  }, [])

  const endGame = useCallback(() => {
    setGameState(prev => {
      const newHighScore = Math.max(prev.score, prev.highScore)
      setHighScore(newHighScore)
      return {
        ...prev,
        isPlaying: false,
        isGameOver: true,
        highScore: newHighScore
      }
    })
  }, [])

  const updateScore = useCallback((points: number) => {
    setGameState(prev => {
      const newScore = prev.score + points
      let newLevel = prev.level
      
      const levelThresholds = [2000, 5000, 10000, 20000, 50000]
      for (let i = 0; i < levelThresholds.length; i++) {
        if (newScore >= levelThresholds[i]) {
          newLevel = i + 2
        }
      }

      const shouldSpawnBoss = !prev.bossSpawned && newScore >= BOSS_SPAWN_SCORE

      return {
        ...prev,
        score: newScore,
        level: Math.min(newLevel, 6),
        bossSpawned: shouldSpawnBoss || prev.bossSpawned
      }
    })
  }, [])

  const updateLives = useCallback((delta: number) => {
    setGameState(prev => {
      const newLives = prev.lives + delta
      if (newLives <= 0) {
        return prev
      }
      return { ...prev, lives: newLives }
    })
  }, [])

  const updatePlayerPosition = useCallback((x: number, y: number) => {
    setGameState(prev => ({
      ...prev,
      player: { ...prev.player, x, y }
    }))
  }, [])

  const updatePlayer = useCallback((updates: Partial<Player>) => {
    setGameState(prev => ({
      ...prev,
      player: { ...prev.player, ...updates }
    }))
  }, [])

  const addBullet = useCallback((bullet: any) => {
    setGameState(prev => ({
      ...prev,
      bullets: [...prev.bullets, bullet]
    }))
  }, [])

  const addEnemy = useCallback((enemy: any) => {
    setGameState(prev => ({
      ...prev,
      enemies: [...prev.enemies, enemy]
    }))
  }, [])

  const addPowerUp = useCallback((powerUp: any) => {
    setGameState(prev => ({
      ...prev,
      powerUps: [...prev.powerUps, powerUp]
    }))
  }, [])

  const addExplosion = useCallback((explosion: any) => {
    setGameState(prev => ({
      ...prev,
      explosions: [...prev.explosions, explosion]
    }))
  }, [])

  const updateBullets = useCallback((updater: (bullets: any[]) => any[]) => {
    setGameState(prev => ({
      ...prev,
      bullets: updater(prev.bullets)
    }))
  }, [])

  const updateEnemies = useCallback((updater: (enemies: any[]) => any[]) => {
    setGameState(prev => ({
      ...prev,
      enemies: updater(prev.enemies)
    }))
  }, [])

  const updatePowerUps = useCallback((updater: (powerUps: any[]) => any[]) => {
    setGameState(prev => ({
      ...prev,
      powerUps: updater(prev.powerUps)
    }))
  }, [])

  const updateExplosions = useCallback((updater: (explosions: any[]) => any[]) => {
    setGameState(prev => ({
      ...prev,
      explosions: updater(prev.explosions)
    }))
  }, [])

  const setBossDefeated = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      bossDefeated: true
    }))
  }, [])

  const setScreenShake = useCallback((intensity: number) => {
    setGameState(prev => ({
      ...prev,
      screenShake: intensity
    }))
  }, [])

  return {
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
    setScreenShake
  }
}
