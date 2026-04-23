import { useState, useCallback } from 'react'
import { GameState, Player } from '../types'
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  PLAYER_WIDTH,
  PLAYER_HEIGHT,
  LEVEL_CONFIG,
  LEVEL_UP_DISPLAY_DURATION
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
  screenShake: 0,
  currentWave: 1,
  enemiesDefeated: 0,
  enemiesInWave: 0,
  isBossActive: false,
  showLevelUp: false,
  levelUpTime: 0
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
      let showLevelUp = prev.showLevelUp
      let levelUpTime = prev.levelUpTime

      const currentLevelConfig = LEVEL_CONFIG[prev.level]
      if (currentLevelConfig && newScore >= currentLevelConfig.scoreToNext && prev.level < 6) {
        newLevel = prev.level + 1
        showLevelUp = true
        levelUpTime = Date.now()
      }

      const newEnemiesDefeated = prev.enemiesDefeated + 1

      return {
        ...prev,
        score: newScore,
        level: newLevel,
        enemiesDefeated: newEnemiesDefeated,
        showLevelUp,
        levelUpTime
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
      enemies: [...prev.enemies, enemy],
      enemiesInWave: enemy.isBoss ? prev.enemiesInWave : prev.enemiesInWave + 1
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
      bossDefeated: true,
      isBossActive: false,
      bossSpawned: false,
      currentWave: prev.currentWave + 1,
      enemiesDefeated: 0,
      enemiesInWave: 0
    }))
  }, [])

  const setBossActive = useCallback((active: boolean) => {
    setGameState(prev => ({
      ...prev,
      isBossActive: active
    }))
  }, [])

  const setScreenShake = useCallback((intensity: number) => {
    setGameState(prev => ({
      ...prev,
      screenShake: intensity
    }))
  }, [])

  const updateLevelUpDisplay = useCallback(() => {
    setGameState(prev => {
      if (prev.showLevelUp && Date.now() - prev.levelUpTime > LEVEL_UP_DISPLAY_DURATION) {
        return {
          ...prev,
          showLevelUp: false
        }
      }
      return prev
    })
  }, [])

  const advanceWave = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      currentWave: prev.currentWave + 1,
      enemiesDefeated: 0,
      enemiesInWave: 0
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
    setBossActive,
    setScreenShake,
    updateLevelUpDisplay,
    advanceWave
  }
}
