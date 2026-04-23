import { useCallback, useRef } from 'react'
import {
  Bullet,
  Enemy,
  PowerUp,
  Explosion,
  Player,
  BossAttackPattern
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
  NORMAL_ENEMY_TYPES,
  ELITE_ENEMY_TYPES,
  BOSS_TYPE,
  BOSS_ATTACK_PATTERNS,
  LEVEL_CONFIG,
  HIT_FLASH_DURATION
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
  setBossActive: (active: boolean) => void,
  setScreenShake: (intensity: number) => void,
  endGame: () => void,
  updateLevelUpDisplay: () => void,
  advanceWave: () => void
) => {
  const lastShootTimeRef = useRef(0)
  const lastEnemySpawnTimeRef = useRef(0)
  const lastPowerUpSpawnTimeRef = useRef(0)
  const lastBossShootTimeRef = useRef(0)
  const bossPatternRef = useRef(0)
  const bossPatternStartTimeRef = useRef(0)
  const bossDefeatedCountRef = useRef(0)

  const getLevelConfig = useCallback(() => {
    return LEVEL_CONFIG[Math.min(gameState.level, 6) as keyof typeof LEVEL_CONFIG]
  }, [gameState.level])

  const spawnNormalEnemy = useCallback((currentTime: number) => {
    const levelConfig = getLevelConfig()
    if (!levelConfig) return

    const hasBoss = gameState.enemies.some((e: Enemy) => e.isBoss)
    if (hasBoss) return

    if (currentTime - lastEnemySpawnTimeRef.current >= levelConfig.enemySpawnInterval) {
      lastEnemySpawnTimeRef.current = currentTime

      const isElite = Math.random() < levelConfig.eliteChance
      const enemyTypes = isElite ? ELITE_ENEMY_TYPES : NORMAL_ENEMY_TYPES
      const availableTypes = enemyTypes.slice(0, Math.min(enemyTypes.length, Math.max(1, gameState.level)))
      
      if (availableTypes.length === 0) return
      
      const enemyTypeIndex = randomInt(0, availableTypes.length - 1)
      const enemyType = availableTypes[enemyTypeIndex]

      const hp = Math.floor(enemyType.hp * levelConfig.hpMultiplier)
      const maxHp = Math.floor(enemyType.maxHp * levelConfig.hpMultiplier)

      const enemy: Enemy = {
        id: generateId(),
        x: randomBetween(0, GAME_WIDTH - enemyType.width),
        y: -enemyType.height,
        width: enemyType.width,
        height: enemyType.height,
        type: enemyType,
        hp,
        maxHp,
        speed: enemyType.speed * levelConfig.enemySpeedMultiplier,
        direction: randomInt(-1, 1),
        isBoss: false,
        isMovingRight: true,
        lastShootTime: currentTime,
        hitFlashTime: 0
      }

      addEnemy(enemy)
    }
  }, [gameState, getLevelConfig, addEnemy])

  const spawnBoss = useCallback((currentTime: number) => {
    const levelConfig = getLevelConfig()
    if (!levelConfig) return

    const hasBoss = gameState.enemies.some((e: Enemy) => e.isBoss)
    if (hasBoss) return

    const bossHp = Math.floor(BOSS_TYPE.hp * levelConfig.hpMultiplier + bossDefeatedCountRef.current * 20)
    const boss: Enemy = {
      id: generateId(),
      x: GAME_WIDTH / 2 - BOSS_TYPE.width / 2,
      y: -BOSS_TYPE.height,
      width: BOSS_TYPE.width,
      height: BOSS_TYPE.height,
      type: BOSS_TYPE,
      hp: bossHp,
      maxHp: bossHp,
      speed: BOSS_TYPE.speed,
      direction: 1,
      isBoss: true,
      isMovingRight: true,
      lastShootTime: 0,
      bossPatternIndex: 0,
      bossPatternStartTime: currentTime,
      hitFlashTime: 0
    }
    addEnemy(boss)
    setBossActive(true)
    bossPatternRef.current = 0
    bossPatternStartTimeRef.current = currentTime
  }, [gameState, getLevelConfig, addEnemy, setBossActive])

  const spawnPowerUp = useCallback((currentTime: number) => {
    if (currentTime - lastPowerUpSpawnTimeRef.current >= 12000) {
      lastPowerUpSpawnTimeRef.current = currentTime

      const powerUpTypes = [
        { type: 'doubleBullet' as const, color: '#00ffff', duration: 10000, name: 'Double Bullet' },
        { type: 'shield' as const, color: '#ffff00', duration: 8000, name: 'Shield' },
        { type: 'bomb' as const, color: '#ff0000', duration: 0, name: 'Bomb' }
      ]
      const powerUpType = powerUpTypes[randomInt(0, powerUpTypes.length - 1)]

      const powerUp: PowerUp = {
        id: generateId(),
        x: randomBetween(20, GAME_WIDTH - 50),
        y: -35,
        width: 35,
        height: 35,
        type: powerUpType,
        speed: 2.5
      }

      addPowerUp(powerUp)
    }
  }, [addPowerUp])

  const fireBossBullets = useCallback((boss: Enemy, pattern: BossAttackPattern) => {
    const { player } = gameState
    const bullets: Bullet[] = []

    switch (pattern) {
      case 'triple':
        bullets.push(
          {
            id: generateId(),
            x: boss.x + boss.width / 2 - 4,
            y: boss.y + boss.height,
            width: 8,
            height: 14,
            speed: ENEMY_BULLET_SPEED,
            damage: 1,
            isEnemy: true
          },
          {
            id: generateId(),
            x: boss.x + 15,
            y: boss.y + boss.height - 5,
            width: 8,
            height: 14,
            speed: ENEMY_BULLET_SPEED,
            damage: 1,
            isEnemy: true
          },
          {
            id: generateId(),
            x: boss.x + boss.width - 23,
            y: boss.y + boss.height - 5,
            width: 8,
            height: 14,
            speed: ENEMY_BULLET_SPEED,
            damage: 1,
            isEnemy: true
          }
        )
        break

      case 'spread':
        for (let i = -2; i <= 2; i++) {
          bullets.push({
            id: generateId(),
            x: boss.x + boss.width / 2 - 4 + i * 20,
            y: boss.y + boss.height,
            width: 8,
            height: 14,
            speed: ENEMY_BULLET_SPEED,
            damage: 1,
            isEnemy: true
          })
        }
        break

      case 'circle':
        const bulletCount = 12
        for (let i = 0; i < bulletCount; i++) {
          bullets.push({
            id: generateId(),
            x: boss.x + boss.width / 2 - 4,
            y: boss.y + boss.height,
            width: 8,
            height: 14,
            speed: ENEMY_BULLET_SPEED * 0.8,
            damage: 1,
            isEnemy: true
          })
        }
        break

      case 'aimed':
        bullets.push({
          id: generateId(),
          x: boss.x + boss.width / 2 - 5,
          y: boss.y + boss.height,
          width: 10,
          height: 18,
          speed: ENEMY_BULLET_SPEED * 1.3,
          damage: 1,
          isEnemy: true
        })
        break

      case 'pause':
        break
    }

    bullets.forEach(b => addBullet(b))
  }, [gameState, addBullet])

  const updateEnemiesPosition = useCallback((currentTime: number) => {
    updateEnemies(enemies => {
      const updatedEnemies = enemies.map(enemy => {
        let newX = enemy.x
        let newY = enemy.y
        let newIsMovingRight = enemy.isMovingRight
        let newHitFlashTime = enemy.hitFlashTime || 0
        let newBossPatternIndex = enemy.bossPatternIndex || 0
        let newBossPatternStartTime = enemy.bossPatternStartTime || currentTime

        if (newHitFlashTime > 0 && currentTime > newHitFlashTime) {
          newHitFlashTime = 0
        }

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

            const currentPattern = BOSS_ATTACK_PATTERNS[newBossPatternIndex % BOSS_ATTACK_PATTERNS.length]
            const patternElapsed = currentTime - newBossPatternStartTime

            if (patternElapsed >= currentPattern.duration) {
              newBossPatternIndex = (newBossPatternIndex + 1) % BOSS_ATTACK_PATTERNS.length
              newBossPatternStartTime = currentTime
              bossPatternRef.current = newBossPatternIndex
              bossPatternStartTimeRef.current = currentTime
            }

            if (currentPattern.pattern !== 'pause' && 
                currentTime - lastBossShootTimeRef.current >= 600) {
              lastBossShootTimeRef.current = currentTime
              fireBossBullets(enemy, currentPattern.pattern)
            }
          }
        } else {
          newY = enemy.y + enemy.speed
          
          if (enemy.direction !== 0) {
            newX += enemy.direction * 0.5
            if (newX <= 0 || newX >= GAME_WIDTH - enemy.width) {
              return { 
                ...enemy, 
                x: Math.max(0, Math.min(GAME_WIDTH - enemy.width, newX)), 
                y: newY, 
                direction: -enemy.direction,
                hitFlashTime: newHitFlashTime
              }
            }
          }

          if (enemy.type.canShoot && enemy.type.shootInterval) {
            const lastShoot = enemy.lastShootTime || 0
            if (currentTime - lastShoot >= enemy.type.shootInterval) {
              const enemyBullet: Bullet = {
                id: generateId(),
                x: enemy.x + enemy.width / 2 - 3,
                y: enemy.y + enemy.height,
                width: 6,
                height: 12,
                speed: ENEMY_BULLET_SPEED * 0.8,
                damage: 1,
                isEnemy: true
              }
              addBullet(enemyBullet)
              return {
                ...enemy,
                x: newX,
                y: newY,
                isMovingRight: newIsMovingRight,
                lastShootTime: currentTime,
                hitFlashTime: newHitFlashTime
              }
            }
          }
        }

        return { 
          ...enemy, 
          x: newX, 
          y: newY, 
          isMovingRight: newIsMovingRight,
          hitFlashTime: newHitFlashTime,
          bossPatternIndex: newBossPatternIndex,
          bossPatternStartTime: newBossPatternStartTime
        }
      })

      return updatedEnemies.filter(enemy => enemy.y < GAME_HEIGHT + enemy.height)
    })
  }, [gameState, updateEnemies, addBullet, fireBossBullets])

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
          scale: 1 + (exp.frame / 15) * 0.8
        }))
        .filter(exp => exp.frame < 15)
    })
  }, [updateExplosions])

  const checkCollisions = useCallback(() => {
    const { player, bullets, enemies, powerUps } = gameState
    const levelConfig = getLevelConfig()

    const bulletsToRemove = new Set<string>()
    const enemiesToRemove = new Set<string>()
    const powerUpsToRemove = new Set<string>()

    bullets.forEach(bullet => {
      if (bullet.isEnemy) return

      enemies.forEach(enemy => {
        if (enemiesToRemove.has(enemy.id)) return
        
        if (checkCollision(
          bullet.x, bullet.y, bullet.width, bullet.height,
          enemy.x, enemy.y, enemy.width, enemy.height
        )) {
          bulletsToRemove.add(bullet.id)
          
          const newHp = enemy.hp - bullet.damage

          if (newHp <= 0) {
            enemiesToRemove.add(enemy.id)
            const finalScore = Math.floor(enemy.type.score * (levelConfig?.scoreMultiplier || 1))
            updateScore(finalScore)

            const explosionScale = enemy.isBoss ? 2.5 : enemy.type.tier === 'elite' ? 1.5 : 1
            const explosion: Explosion = {
              id: generateId(),
              x: enemy.x,
              y: enemy.y,
              width: enemy.width,
              height: enemy.height,
              frame: 0,
              maxFrames: 15,
              scale: explosionScale
            }
            addExplosion(explosion)

            if (enemy.isBoss) {
              setBossDefeated()
              setBossActive(false)
              setScreenShake(25)
              bossDefeatedCountRef.current += 1
            }
          } else {
            updateEnemies(e => e.map(en => 
              en.id === enemy.id ? { ...en, hp: newHp, hitFlashTime: Date.now() + HIT_FLASH_DURATION } : en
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
        bulletsToRemove.add(bullet.id)
        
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
      if (enemiesToRemove.has(enemy.id)) return
      
      if (checkCollision(
        enemy.x, enemy.y, enemy.width, enemy.height,
        player.x, player.y, player.width, player.height
      )) {
        enemiesToRemove.add(enemy.id)
        
        const explosionScale = enemy.type.tier === 'elite' ? 1.5 : 1
        const explosion: Explosion = {
          id: generateId(),
          x: enemy.x,
          y: enemy.y,
          width: enemy.width,
          height: enemy.height,
          frame: 0,
          maxFrames: 15,
          scale: explosionScale
        }
        addExplosion(explosion)

        if (!player.isShielded) {
          const damage = enemy.isBoss ? 2 : 1
          updateLives(-damage)
          setScreenShake(enemy.isBoss ? 20 : 15)

          if (gameState.lives - damage <= 0) {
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
        powerUpsToRemove.add(powerUp.id)

        switch (powerUp.type.type) {
          case 'doubleBullet':
            updatePlayer({
              isDoubleBullet: true,
              doubleBulletTime: Date.now() + 10000
            })
            break
          case 'shield':
            updatePlayer({
              isShielded: true,
              shieldTime: Date.now() + 8000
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

    if (bulletsToRemove.size > 0) {
      updateBullets(b => b.filter(bb => !bulletsToRemove.has(bb.id)))
    }
    if (enemiesToRemove.size > 0) {
      updateEnemies(e => e.filter(en => !enemiesToRemove.has(en.id)))
    }
    if (powerUpsToRemove.size > 0) {
      updatePowerUps(p => p.filter(pp => !powerUpsToRemove.has(pp.id)))
    }
  }, [gameState, getLevelConfig, updateBullets, updateEnemies, updatePowerUps, updateScore, updateLives, updatePlayer, addExplosion, setBossDefeated, setBossActive, setScreenShake, endGame])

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
    const { player, enemies } = gameState

    if (player.bombs > 0) {
      updatePlayer({ bombs: player.bombs - 1 })
      setScreenShake(30)

      enemies.forEach((enemy: Enemy) => {
        if (!enemy.isBoss) {
          updateEnemies(e => e.filter(en => en.id !== enemy.id))
          updateScore(enemy.type.score)

          const explosion: Explosion = {
            id: generateId(),
            x: enemy.x,
            y: enemy.y,
            width: enemy.width,
            height: enemy.height,
            frame: 0,
            maxFrames: 15,
            scale: enemy.type.tier === 'elite' ? 1.8 : 1.5
          }
          addExplosion(explosion)
        } else {
          const newHp = enemy.hp - 20
          if (newHp <= 0) {
            updateEnemies(e => e.filter(en => en.id !== enemy.id))
            updateScore(enemy.type.score)
            setBossDefeated()
            setBossActive(false)
            bossDefeatedCountRef.current += 1
            
            const explosion: Explosion = {
              id: generateId(),
              x: enemy.x,
              y: enemy.y,
              width: enemy.width,
              height: enemy.height,
              frame: 0,
              maxFrames: 15,
              scale: 2.5
            }
            addExplosion(explosion)
          } else {
            updateEnemies(e => e.map(en => 
              en.id === enemy.id ? { ...en, hp: newHp, hitFlashTime: Date.now() + HIT_FLASH_DURATION } : en
            ))
          }
        }
      })

      updateBullets(b => b.filter(bb => !bb.isEnemy))
    }
  }, [gameState, updatePlayer, updateEnemies, updateBullets, updateScore, addExplosion, setBossDefeated, setBossActive, setScreenShake])

  const updateScreenShake = useCallback(() => {
    setScreenShake(Math.max(0, gameState.screenShake - 1))
  }, [gameState.screenShake, setScreenShake])

  const spawnEnemy = useCallback((currentTime: number) => {
    const levelConfig = getLevelConfig()
    if (!levelConfig) return

    const hasBoss = gameState.enemies.some((e: Enemy) => e.isBoss)
    const enemiesDefeated = gameState.enemiesDefeated || 0
    
    const bossThreshold = 15 + bossDefeatedCountRef.current * 10

    if (hasBoss) {
      return
    }

    if (enemiesDefeated >= bossThreshold) {
      spawnBoss(currentTime)
      return
    }

    spawnNormalEnemy(currentTime)
  }, [gameState, getLevelConfig, spawnBoss, spawnNormalEnemy])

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
    updateLevelUpDisplay()
  }, [movePlayer, shootBullet, spawnEnemy, spawnPowerUp, updateBulletsPosition, updateEnemiesPosition, updatePowerUpsPosition, updateExplosionsCallback, checkCollisions, updatePowerUpTimers, updateScreenShake, updateLevelUpDisplay])

  return {
    gameLoop,
    useBomb
  }
}
