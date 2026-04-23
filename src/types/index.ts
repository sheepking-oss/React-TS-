export interface Position {
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}

export interface GameObject extends Position, Size {
  id: string
}

export interface Player extends GameObject {
  lives: number
  score: number
  level: number
  isShielded: boolean
  shieldTime: number
  isDoubleBullet: boolean
  doubleBulletTime: number
  bombs: number
}

export interface Bullet extends GameObject {
  speed: number
  damage: number
  isEnemy: boolean
}

export interface EnemyType {
  name: string
  width: number
  height: number
  speed: number
  hp: number
  maxHp: number
  score: number
  color: string
}

export interface Enemy extends GameObject {
  type: EnemyType
  hp: number
  maxHp: number
  speed: number
  direction: number
  isBoss: boolean
  isMovingRight: boolean
}

export interface PowerUpType {
  name: string
  type: 'doubleBullet' | 'shield' | 'bomb'
  color: string
  duration: number
}

export interface PowerUp extends GameObject {
  type: PowerUpType
  speed: number
}

export interface Explosion extends GameObject {
  frame: number
  maxFrames: number
  scale: number
}

export interface GameState {
  isPlaying: boolean
  isPaused: boolean
  isGameOver: boolean
  player: Player
  bullets: Bullet[]
  enemies: Enemy[]
  powerUps: PowerUp[]
  explosions: Explosion[]
  score: number
  lives: number
  level: number
  highScore: number
  bossSpawned: boolean
  bossDefeated: boolean
  screenShake: number
}

export interface KeyState {
  ArrowLeft: boolean
  ArrowRight: boolean
  ArrowUp: boolean
  ArrowDown: boolean
  KeyP: boolean
  KeyB: boolean
}
