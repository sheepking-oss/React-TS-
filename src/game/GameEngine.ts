import { useCallback, useRef } from 'react'
import {
  Bullet,
  Enemy,
  PowerUp,
  Explosion,
  Player
} from '../types'
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  PLAYER_SPEED,
  BULLET_WIDTH,
  BULLET_HEIGHT,
  BULLET_SPEED,
  ENEMY_BULLET_SPEED,
  SHOOT_INTERVAL,
  ENEMY_TYPES,
  BOSS_TYPE,
  POWERUP_TYPES,
  EXPLOSION_FRAMES,
  LEVEL_CONFIG
} from '../constants'
import {
  generateId,
  checkCollision,
  clamp,
  randomBetween,
  randomInt
} from '../utils'

export const useGameEngine = (
  gameState: any,
  updatePlayer: (updates: Partial<Player>) => void,
  updatePlayerPosition: (x: number, y: number) => void,
  addBullet: (bullet: Bullet) => void,
  addEnemy: (enemy: Enemy) => void,
  addPowerUp: (powerUp: PowerUp) => void,
  addExplosion: (explosion: Explosion) => void,
  updateBullets: (updater: (bullets: Bullet[]) => Bullet[]) => void,
  updateEnemies: (updater: (enemies: Enemy[]) => Enemy[]) => void,
  updatePowerUps: (updater: (powerUps: PowerUp[]) => PowerUp[]) => void,
  updateExplosions: (updater: (explosions: Explosion[]) => Explosion[]) => void,
  updateScore: (points: number) => void,
  updateLives: (delta: number) => void,
  setBossDefeated: () => void,
  setScreenShake: (intensity: number) => void,
  endGame: () => void
) => {
  const lastShootTimeRef = useRef(0)
  const lastEnemySpawnTimeRef = useRef(0)
  const lastPowerUpSpawnTimeRef = useRef(0)
  const lastBossShootTimeRef = useRef(0)

  const movePlayer = useCallback((keys: any, deltaTime: number) => {
    const { player } = gameState
    let newX = player.x
    let newY = player.y

    const speedMultiplier = deltaTime / 16.67
    const speed = PLAYER_SPEED * speedMultiplier

    if (keys.ArrowLeft) newX -= speed
    if (keys.ArrowRight) newX += speed
    if (keys.ArrowUp) newY -= speed
    if (keys.ArrowDown) newY += speed

    newX = clamp(newX, 0, GAME_WIDTH - player.width)
    newY = clamp(newY, 0, GAME_HEIGHT - player.height)

    if (newX !== player.x || newY !== player.y) {
      updatePlayerPosition(newX, newY)
    }
  }, [gameState.player, updatePlayerPosition])

  const shootBullet = useCallback((currentTime: number) => {
    const { player } = gameState
    
    if (currentTime - lastShootTimeRef.current >= SHOOT_INTERVAL) {
      lastShootTimeRef.current = currentTime

      const bullet: Bullet = {
        id: generateId(),
        x: player.x + player.width / 2 - BULLET_WIDTH / 2,
        y: player.y - BULLET_HEIGHT,
        width: BULLET_WIDTH,
        height: BULLET_HEIGHT,
        speed: BULLET_SPEED,
        damage: 1,
        isEnemy: false
      }

      addBullet(bullet)

      if (player.isDoubleBullet) {
        const leftBullet: Bullet = {
          ...bullet,
          id: generateId(),
          x: player.x + 5
        }
        const rightBullet: Bullet = {
          ...bullet,
          id: generateId(),
          x: player.x + player.width - BULLET_WIDTH - 5
        }
        addBullet(leftBullet)
        addBullet(rightBullet)
      }
    }
  }, [gameState.player, addBullet])

  const spawnEnemy = useCallback((currentTime: number) => {
    const { level, bossSpawned } = gameState
    const levelConfig = LEVEL_CONFIG[Math.min(level, 5) as keyof typeof LEVEL_CONFIG]
    
    if (currentTime - lastEnemySpawnTimeRef.current >= levelConfig.enemySpawnInterval) {
      lastEnemySpawnTimeRef.current = currentTime

      if (bossSpawned) {
        const hasBoss = gameState.enemies.some((e: Enemy) => e.isBoss)
        if (!hasBoss && !gameState.bossDefeated) {
          const boss: Enemy = {
            id: generateId(),
            x: GAME_WIDTH / 2 - BOSS_TYPE.width / 2,
            y: -BOSS_TYPE.height,
            width: BOSS_TYPE.width,
            height: BOSS_TYPE.height,
            type: BOSS_TYPE,
            hp: BOSS_TYPE.hp + (level - 1) * 10,
            maxHp: BOSS_TYPE.maxHp + (level - 1) * 10,
            speed: BOSS_TYPE.speed,
            direction: 1,
            isBoss: true,
            isMovingRight: true
          }
          addEnemy(boss)
        }
      }

      const enemyTypeIndex = randomInt(0, Math.min(ENEMY_TYPES.length - 1, level - 1))
      const enemyType = ENEMY_TYPES[enemyTypeIndex]

      const enemy: Enemy = {
        id: generateId(),
        x: randomBetween(0, GAME_WIDTH - enemyType.width),
        y: -enemyType.height,
        width: enemyType.width,
        height: enemyType.height,
        type: enemyType,
        hp: enemyType.hp + Math.floor((level - 1) * 0.5),
        maxHp: enemyType.maxHp + Math.floor((level - 1) * 0.5),
        speed: enemyType.speed * levelConfig.enemySpeedMultiplier,
        direction: randomInt(-1, 1),
        isBoss: false,
        isMovingRight: true
      }

      addEnemy(enemy)
    }
  }, [gameState.level, gameState.bossSpawned, gameState.enemies, gameState.bossDefeated, addEnemy])

  const spawnPowerUp = useCallback((currentTime: number) => {
    if (currentTime - lastPowerUpSpawnTimeRef.current >= 10000) {
      lastPowerUpSpawnTimeRef.current = currentTime

      const powerUpType = POWERUP_TYPES[randomInt(0, POWERUP_TYPES.length - 1)]

      const powerUp: PowerUp = {
        id: generateId(),
        x: randomBetween(20, GAME_WIDTH - 40),
        y: -30,
        width: 30,
        height: 30,
        type: powerUpType,
        speed: 2
      }

      addPowerUp(powerUp)
    }
  }, [addPowerUp])

  const updateBulletsPosition = useCallback(() => {
    updateBullets(bullets => {
      return bullets
        .map(bullet => ({
          ...bullet,
          y: bullet.isEnemy ? bullet.y + bullet.speed : bullet.y - bullet.speed
        }))
        .filter(bullet => 
          bullet.y > -bullet.height && bullet.y < GAME_HEIGHT + bullet.height
        )
    })
  }, [updateBullets])

  const updateEnemiesPosition = useCallback((currentTime: number) => {
    const { level } = gameState

    updateEnemies(enemies => {
      const updatedEnemies = enemies.map(enemy => {
        let newX = enemy.x
        let newY = enemy.y
        let newIsMovingRight = enemy.isMovingRight

        if (enemy.isBoss) {
          if (enemy.y < 50) {
            newY = enemy.y + enemy.speed
          } else {
            if (newIsMovingRight) {
              newX += enemy.speed * 2
            } else {
              newX -= enemy.speed * 2
            }

            if (newX <= 0) {
              newX = 0
              newIsMovingRight = true
            } else if (newX >= GAME_WIDTH - enemy.width) {
              newX = GAME_WIDTH - enemy.width
              newIsMovingRight = false
            }

            if (currentTime - lastBossShootTimeRef.current >= 800) {
              lastBossShootTimeRef.current = currentTime
              
              const bossBullets: Bullet[] = [
                {
                  id: generateId(),
                  x: enemy.x + enemy.width / 2 - 3,
                  y: enemy.y + enemy.height,
                  width: 6,
                  height: 12,
                  speed: ENEMY_BULLET_SPEED,
                  damage: 1,
                  isEnemy: true
                },
                {
                  id: generateId(),
                  x: enemy.x + 10,
                  y: enemy.y + enemy.height,
                  width: 6,
                  height: 12,
                  speed: ENEMY_BULLET_SPEED,
                  damage: 1,
                  isEnemy: true
                },
                {
                  id: generateId(),
                  x: enemy.x + enemy.width - 16,
                  y: enemy.y + enemy.height,
                  width: 6,
                  height: 12,
                  speed: ENEMY_BULLET_SPEED,
                  damage: 1,
                  isEnemy: true
                }
              ]
              bossBullets.forEach(b => addBullet(b))
            }
          }
        } else {
          newY = enemy.y + enemy.speed
          if (enemy.direction !== 0) {
            newX += enemy.direction * 0.5
            if (newX <= 0 || newX >= GAME_WIDTH - enemy.width) {
              return { ...enemy, x: Math.max(0, Math.min(GAME_WIDTH - enemy.width, newX)), y: newY, direction: -enemy.direction }
            }
          }
        }

        return { ...enemy, x: newX, y: newY, isMovingRight: newIsMovingRight }
      })

      return updatedEnemies.filter(enemy => enemy.y < GAME_HEIGHT + enemy.height)
    })
  }, [gameState.level, updateEnemies, addBullet])

  const updatePowerUpsPosition = useCallback(() => {
    updatePowerUps(powerUps => {
      return powerUps
        .map(powerUp => ({
          ...powerUp,
          y: powerUp.y + powerUp.speed
        }))
        .filter(powerUp => powerUp.y < GAME_HEIGHT + powerUp.height)
    })
  }, [updatePowerUps])

  const updateExplosionsCallback = useCallback(() => {
    updateExplosions(explosions => {
      return explosions
        .map(exp => ({
          ...exp,
          frame: exp.frame + 1,
          scale: 1 + (exp.frame / EXPLOSION_FRAMES) * 0.5
        }))
        .filter(exp => exp.frame < EXPLOSION_FRAMES)
    })
  }, [updateExplosions])

  const checkCollisions = useCallback(() => {
    const { player, bullets, enemies, powerUps } = gameState

    bullets.forEach(bullet => {
      if (bullet.isEnemy) return

      enemies.forEach(enemy => {
        if (checkCollision(
          bullet.x, bullet.y, bullet.width, bullet.height,
          enemy.x, enemy.y, enemy.width, enemy.height
        )) {
          updateBullets(b => b.filter(bb => bb.id !== bullet.id))
          
          const newHp = enemy.hp - bullet.damage

          if (newHp <= 0) {
            updateEnemies(e => e.filter(en => en.id !== enemy.id))
            updateScore(enemy.type.score)

            const explosion: Explosion = {
              id: generateId(),
              x: enemy.x,
              y: enemy.y,
              width: enemy.width,
              height: enemy.height,
              frame: 0,
              maxFrames: EXPLOSION_FRAMES,
              scale: 1
            }
            addExplosion(explosion)

            if (enemy.isBoss) {
              setBossDefeated()
              setScreenShake(20)
            }
          } else {
            updateEnemies(e => e.map(en => 
              en.id === enemy.id ? { ...en, hp: newHp } : en
            ))
          }
        }
      })
    })

    bullets.forEach(bullet => {
      if (!bullet.isEnemy) return

      if (checkCollision(
        bullet.x, bullet.y, bullet.width, bullet.height,
        player.x, player.y, player.width, player.height
      )) {
        updateBullets(b => b.filter(bb => bb.id !== bullet.id))
        
        if (!player.isShielded) {
          updateLives(-1)
          setScreenShake(10)

          if (gameState.lives - 1 <= 0) {
            endGame()
          }
        }
      }
    })

    enemies.forEach(enemy => {
      if (checkCollision(
        enemy.x, enemy.y, enemy.width, enemy.height,
        player.x, player.y, player.width, player.height
      )) {
        updateEnemies(e => e.filter(en => en.id !== enemy.id))
        
        const explosion: Explosion = {
          id: generateId(),
          x: enemy.x,
          y: enemy.y,
          width: enemy.width,
          height: enemy.height,
          frame: 0,
          maxFrames: EXPLOSION_FRAMES,
          scale: 1
        }
        addExplosion(explosion)

        if (!player.isShielded) {
          updateLives(-1)
          setScreenShake(15)

          if (gameState.lives - 1 <= 0) {
            endGame()
          }
        }
      }
    })

    powerUps.forEach(powerUp => {
      if (checkCollision(
        powerUp.x, powerUp.y, powerUp.width, powerUp.height,
        player.x, player.y, player.width, player.height
      )) {
        updatePowerUps(p => p.filter(pp => pp.id !== powerUp.id))

        switch (powerUp.type.type) {
          case 'doubleBullet':
            updatePlayer({
              isDoubleBullet: true,
              doubleBulletTime: Date.now() + powerUp.type.duration
            })
            break
          case 'shield':
            updatePlayer({
              isShielded: true,
              shieldTime: Date.now() + powerUp.type.duration
            })
            break
          case 'bomb':
            updatePlayer({
              bombs: player.bombs + 1
            })
            break
        }
      }
    })
  }, [gameState, updateBullets, updateEnemies, updatePowerUps, updateScore, updateLives, updatePlayer, addExplosion, setBossDefeated, setScreenShake, endGame])

  const updatePowerUpTimers = useCallback(() => {
    const { player } = gameState
    const now = Date.now()

    if (player.isDoubleBullet && now > player.doubleBulletTime) {
      updatePlayer({ isDoubleBullet: false, doubleBulletTime: 0 })
    }

    if (player.isShielded && now > player.shieldTime) {
      updatePlayer({ isShielded: false, shieldTime: 0 })
    }
  }, [gameState.player, updatePlayer])

  const useBomb = useCallback(() => {
    const { player } = gameState

    if (player.bombs > 0) {
      updatePlayer({ bombs: player.bombs - 1 })
      setScreenShake(30)

      gameState.enemies.forEach((enemy: Enemy) => {
        updateEnemies(e => e.filter(en => en.id !== enemy.id))
        updateScore(enemy.type.score)

        const explosion: Explosion = {
          id: generateId(),
          x: enemy.x,
          y: enemy.y,
          width: enemy.width,
          height: enemy.height,
          frame: 0,
          maxFrames: EXPLOSION_FRAMES,
          scale: 1.5
        }
        addExplosion(explosion)
      })

      updateBullets(b => b.filter(bb => !bb.isEnemy))
    }
  }, [gameState, updatePlayer, updateEnemies, updateBullets, updateScore, addExplosion, setScreenShake])

  const updateScreenShake = useCallback(() => {
    setScreenShake(Math.max(0, gameState.screenShake - 1))
  }, [gameState.screenShake, setScreenShake])

  const gameLoop = useCallback((deltaTime: number, keys: any) => {
    const currentTime = Date.now()

    movePlayer(keys, deltaTime)
    shootBullet(currentTime)
    spawnEnemy(currentTime)
    spawnPowerUp(currentTime)
    updateBulletsPosition()
    updateEnemiesPosition(currentTime)
    updatePowerUpsPosition()
    updateExplosionsCallback()
    checkCollisions()
    updatePowerUpTimers()
    updateScreenShake()
  }, [movePlayer, shootBullet, spawnEnemy, spawnPowerUp, updateBulletsPosition, updateEnemiesPosition, updatePowerUpsPosition, updateExplosionsCallback, checkCollisions, updatePowerUpTimers, updateScreenShake])

  return {
    gameLoop,
    useBomb
  }
}
