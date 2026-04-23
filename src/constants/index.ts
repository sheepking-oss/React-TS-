import { EnemyType, PowerUpType } from '../types'

export const GAME_WIDTH = 400
export const GAME_HEIGHT = 600
export const PLAYER_SPEED = 6
export const PLAYER_WIDTH = 50
export const PLAYER_HEIGHT = 50
export const BULLET_WIDTH = 4
export const BULLET_HEIGHT = 15
export const BULLET_SPEED = 12
export const ENEMY_BULLET_SPEED = 6
export const SHOOT_INTERVAL = 150
export const ENEMY_SPAWN_INTERVAL = 1000
export const POWERUP_SPAWN_INTERVAL = 10000
export const DOUBLE_BULLET_DURATION = 10000
export const SHIELD_DURATION = 8000
export const EXPLOSION_FRAMES = 10

export const ENEMY_TYPES: EnemyType[] = [
  {
    name: 'small',
    width: 30,
    height: 30,
    speed: 3,
    hp: 1,
    maxHp: 1,
    score: 100,
    color: '#ff6b6b'
  },
  {
    name: 'medium',
    width: 40,
    height: 40,
    speed: 2,
    hp: 3,
    maxHp: 3,
    score: 300,
    color: '#ffd93d'
  },
  {
    name: 'large',
    width: 50,
    height: 50,
    speed: 1.5,
    hp: 5,
    maxHp: 5,
    score: 500,
    color: '#6bcf7f'
  }
]

export const BOSS_TYPE: EnemyType = {
  name: 'boss',
  width: 100,
  height: 80,
  speed: 1,
  hp: 50,
  maxHp: 50,
  score: 5000,
  color: '#ff00ff'
}

export const POWERUP_TYPES: PowerUpType[] = [
  {
    name: 'Double Bullet',
    type: 'doubleBullet',
    color: '#00ffff',
    duration: DOUBLE_BULLET_DURATION
  },
  {
    name: 'Shield',
    type: 'shield',
    color: '#ffff00',
    duration: SHIELD_DURATION
  },
  {
    name: 'Bomb',
    type: 'bomb',
    color: '#ff0000',
    duration: 0
  }
]

export const LEVEL_CONFIG = {
  1: { enemySpawnInterval: 1500, enemySpeedMultiplier: 1, scoreToNext: 2000 },
  2: { enemySpawnInterval: 1200, enemySpeedMultiplier: 1.2, scoreToNext: 5000 },
  3: { enemySpawnInterval: 1000, enemySpeedMultiplier: 1.5, scoreToNext: 10000 },
  4: { enemySpawnInterval: 800, enemySpeedMultiplier: 1.8, scoreToNext: 20000 },
  5: { enemySpawnInterval: 600, enemySpeedMultiplier: 2, scoreToNext: 50000 }
}

export const BOSS_SPAWN_SCORE = 5000
export const STORAGE_KEY_HIGH_SCORE = 'plane_war_high_score'
