import { EnemyType, PowerUpType, BossAttackPattern } from '../types'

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
export const EXPLOSION_FRAMES = 15
export const HIT_FLASH_DURATION = 100

export const NORMAL_ENEMY_TYPES: EnemyType[] = [
  {
    name: 'small',
    tier: 'normal',
    width: 28,
    height: 28,
    speed: 3.5,
    hp: 1,
    maxHp: 1,
    score: 100,
    color: '#ff6b6b'
  },
  {
    name: 'medium',
    tier: 'normal',
    width: 38,
    height: 38,
    speed: 2.5,
    hp: 3,
    maxHp: 3,
    score: 200,
    color: '#ffd93d'
  },
  {
    name: 'large',
    tier: 'normal',
    width: 48,
    height: 48,
    speed: 1.8,
    hp: 5,
    maxHp: 5,
    score: 350,
    color: '#6bcf7f'
  }
]

export const ELITE_ENEMY_TYPES: EnemyType[] = [
  {
    name: 'elite_small',
    tier: 'elite',
    width: 32,
    height: 32,
    speed: 4,
    hp: 5,
    maxHp: 5,
    score: 300,
    color: '#ff8c00',
    canShoot: true,
    shootInterval: 1500
  },
  {
    name: 'elite_medium',
    tier: 'elite',
    width: 42,
    height: 42,
    speed: 3,
    hp: 10,
    maxHp: 10,
    score: 500,
    color: '#ff4500',
    canShoot: true,
    shootInterval: 1200
  },
  {
    name: 'elite_large',
    tier: 'elite',
    width: 55,
    height: 55,
    speed: 2,
    hp: 20,
    maxHp: 20,
    score: 800,
    color: '#dc143c',
    canShoot: true,
    shootInterval: 1000
  }
]

export const ENEMY_TYPES: EnemyType[] = [...NORMAL_ENEMY_TYPES, ...ELITE_ENEMY_TYPES]

export const BOSS_TYPE: EnemyType = {
  name: 'boss',
  tier: 'boss',
  width: 120,
  height: 90,
  speed: 1.2,
  hp: 100,
  maxHp: 100,
  score: 10000,
  color: '#9400d3',
  canShoot: true,
  shootInterval: 500
}

export const BOSS_ATTACK_PATTERNS: { pattern: BossAttackPattern; duration: number; name: string }[] = [
  { pattern: 'triple', duration: 4000, name: '三连射' },
  { pattern: 'spread', duration: 4000, name: '散射' },
  { pattern: 'circle', duration: 5000, name: '圆周弹' },
  { pattern: 'aimed', duration: 3000, name: '追踪弹' },
  { pattern: 'pause', duration: 1500, name: '蓄力' }
]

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

export interface LevelConfig {
  enemySpawnInterval: number
  enemySpeedMultiplier: number
  eliteChance: number
  hpMultiplier: number
  scoreMultiplier: number
  scoreToNext: number
  wavesBeforeBoss: number
}

export const LEVEL_CONFIG: Record<number, LevelConfig> = {
  1: {
    enemySpawnInterval: 1600,
    enemySpeedMultiplier: 1,
    eliteChance: 0,
    hpMultiplier: 1,
    scoreMultiplier: 1,
    scoreToNext: 3000,
    wavesBeforeBoss: 3
  },
  2: {
    enemySpawnInterval: 1400,
    enemySpeedMultiplier: 1.1,
    eliteChance: 0.1,
    hpMultiplier: 1.2,
    scoreMultiplier: 1.2,
    scoreToNext: 8000,
    wavesBeforeBoss: 4
  },
  3: {
    enemySpawnInterval: 1200,
    enemySpeedMultiplier: 1.3,
    eliteChance: 0.2,
    hpMultiplier: 1.5,
    scoreMultiplier: 1.5,
    scoreToNext: 15000,
    wavesBeforeBoss: 5
  },
  4: {
    enemySpawnInterval: 1000,
    enemySpeedMultiplier: 1.5,
    eliteChance: 0.3,
    hpMultiplier: 2,
    scoreMultiplier: 2,
    scoreToNext: 30000,
    wavesBeforeBoss: 6
  },
  5: {
    enemySpawnInterval: 800,
    enemySpeedMultiplier: 1.8,
    eliteChance: 0.4,
    hpMultiplier: 2.5,
    scoreMultiplier: 2.5,
    scoreToNext: 60000,
    wavesBeforeBoss: 7
  },
  6: {
    enemySpawnInterval: 600,
    enemySpeedMultiplier: 2,
    eliteChance: 0.5,
    hpMultiplier: 3,
    scoreMultiplier: 3,
    scoreToNext: 1000000,
    wavesBeforeBoss: 8
  }
}

export const WAVE_CONFIG = {
  baseEnemiesPerWave: 8,
  enemyIncreasePerWave: 3,
  maxEnemiesPerWave: 25
}

export const BOSS_SPAWN_SCORE = 5000
export const STORAGE_KEY_HIGH_SCORE = 'plane_war_high_score'
export const LEVEL_UP_DISPLAY_DURATION = 3000
