import React from 'react'
import { Enemy, EnemyTier } from '../types'

interface EnemyPlaneProps {
  enemy: Enemy
}

const getHpBarColor = (percent: number): string => {
  if (percent > 0.6) return '#00ff00'
  if (percent > 0.3) return '#ffff00'
  return '#ff0000'
}

const EnemyPlane: React.FC<EnemyPlaneProps> = ({ enemy }) => {
  const isBoss = enemy.isBoss
  const isElite = enemy.type.tier === 'elite'
  const hpPercent = enemy.hp / enemy.maxHp
  const isHit = enemy.hitFlashTime && enemy.hitFlashTime > Date.now()

  const showHpBar = isBoss || (isElite && enemy.maxHp > 1)

  return (
    <div
      style={{
        position: 'absolute',
        left: enemy.x,
        top: enemy.y,
        width: enemy.width,
        height: enemy.height,
        filter: isHit ? 'brightness(2.5) drop-shadow(0 0 8px #ffffff)' : 
                isElite ? 'drop-shadow(0 0 6px ' + enemy.type.color + ')' : 
                isBoss ? 'drop-shadow(0 0 10px ' + enemy.type.color + ')' : 'none'
      }}
    >
      {showHpBar && (
        <div
          style={{
            position: 'absolute',
            top: isBoss ? -12 : -8,
            left: 0,
            width: enemy.width,
            height: isBoss ? 6 : 4,
            backgroundColor: '#1a1a2e',
            borderRadius: 2,
            border: isBoss ? '1px solid #666' : 'none',
            overflow: 'hidden'
          }}
        >
          <div
            style={{
              width: `${hpPercent * 100}%`,
              height: '100%',
              backgroundColor: getHpBarColor(hpPercent),
              borderRadius: 1,
              transition: 'width 0.15s ease-out',
              boxShadow: `0 0 5px ${getHpBarColor(hpPercent)}`
            }}
          />
        </div>
      )}

      {isElite && (
        <div
          style={{
            position: 'absolute',
            top: -20,
            left: '50%',
            transform: 'translateX(-50%)',
            fontSize: 10,
            fontWeight: 'bold',
            color: '#ff8c00',
            textShadow: '0 0 5px #ff8c00',
            letterSpacing: 1
          }}
        >
          ★ ELITE
        </div>
      )}

      {isBoss && (
        <div
          style={{
            position: 'absolute',
            top: -28,
            left: '50%',
            transform: 'translateX(-50%)',
            fontSize: 12,
            fontWeight: 'bold',
            color: '#ff00ff',
            textShadow: '0 0 10px #ff00ff, 0 0 20px #ff00ff',
            letterSpacing: 2
          }}
        >
          ⚠ BOSS ⚠
        </div>
      )}

      <svg
        width={enemy.width}
        height={enemy.height}
        viewBox={isBoss ? "0 0 120 90" : isElite ? "0 0 55 55" : "0 0 50 50"}
      >
        {isBoss ? (
          <>
            <defs>
              <radialGradient id="bossGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ff00ff" />
                <stop offset="50%" stopColor="#9400d3" />
                <stop offset="100%" stopColor="#4b0082" />
              </radialGradient>
              <linearGradient id="bossWingGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8b008b" />
                <stop offset="50%" stopColor="#9400d3" />
                <stop offset="100%" stopColor="#8b008b" />
              </linearGradient>
            </defs>
            
            <ellipse cx="60" cy="45" rx="50" ry="35" fill="url(#bossGradient)" />
            
            <ellipse cx="20" cy="40" rx="18" ry="25" fill="url(#bossWingGradient)" />
            <ellipse cx="100" cy="40" rx="18" ry="25" fill="url(#bossWingGradient)" />
            
            <polygon points="60,85 45,60 75,60" fill="#8b008b" />
            
            <circle cx="45" cy="40" r="10" fill="#ff0000">
              <animate attributeName="r" values="10;12;10" dur="1s" repeatCount="indefinite" />
            </circle>
            <circle cx="75" cy="40" r="10" fill="#ff0000">
              <animate attributeName="r" values="10;12;10" dur="1s" repeatCount="indefinite" />
            </circle>
            
            <circle cx="45" cy="40" r="5" fill="#ffff00" />
            <circle cx="75" cy="40" r="5" fill="#ffff00" />
            
            <rect x="25" y="70" width="12" height="18" fill="#ff0000" rx="2" />
            <rect x="54" y="75" width="12" height="18" fill="#ff0000" rx="2" />
            <rect x="83" y="70" width="12" height="18" fill="#ff0000" rx="2" />
            
            <circle cx="25" cy="70" r="3" fill="#ffcc00" />
            <circle cx="54" cy="75" r="3" fill="#ffcc00" />
            <circle cx="83" cy="70" r="3" fill="#ffcc00" />
          </>
        ) : isElite ? (
          <>
            <defs>
              <linearGradient id="eliteGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={enemy.type.color} />
                <stop offset="100%" stopColor="#8b0000" />
              </linearGradient>
            </defs>
            
            <ellipse cx="27.5" cy="22" rx="14" ry="17" fill="url(#eliteGradient)" />
            
            <polygon points="27.5,55 15,32 40,32" fill="url(#eliteGradient)" />
            
            <rect x="5" y="17" width="10" height="18" fill={enemy.type.color} transform="rotate(-15 10 26)" rx="2" />
            <rect x="40" y="17" width="10" height="18" fill={enemy.type.color} transform="rotate(15 45 26)" rx="2" />
            
            <circle cx="10" cy="35" r="3" fill="#ffcc00" />
            <circle cx="45" cy="35" r="3" fill="#ffcc00" />
            
            <circle cx="27.5" cy="22" r="7" fill="#1a1a1a" stroke="#ff4444" strokeWidth="2" />
            <circle cx="27.5" cy="22" r="3" fill="#ff0000">
              <animate attributeName="opacity" values="1;0.5;1" dur="0.8s" repeatCount="indefinite" />
            </circle>
          </>
        ) : (
          <>
            <ellipse cx="25" cy="20" rx="12" ry="15" fill={enemy.type.color} />
            <polygon points="25,50 15,30 35,30" fill={enemy.type.color} />
            <rect x="8" y="15" width="8" height="15" fill={enemy.type.color} transform="rotate(-10 12 22)" rx="1" />
            <rect x="34" y="15" width="8" height="15" fill={enemy.type.color} transform="rotate(10 38 22)" rx="1" />
            <circle cx="25" cy="20" r="5" fill="#333" />
            <circle cx="25" cy="20" r="2" fill="#ff0000" />
          </>
        )}
      </svg>
    </div>
  )
}

export default EnemyPlane
