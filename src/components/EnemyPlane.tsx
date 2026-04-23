import React from 'react'
import { Enemy } from '../types'
import { BOSS_TYPE } from '../constants'

interface EnemyPlaneProps {
  enemy: Enemy
}

const EnemyPlane: React.FC<EnemyPlaneProps> = ({ enemy }) => {
  const isBoss = enemy.isBoss
  const hpPercent = enemy.hp / enemy.maxHp

  return (
    <div
      style={{
        position: 'absolute',
        left: enemy.x,
        top: enemy.y,
        width: enemy.width,
        height: enemy.height
      }}
    >
      {isBoss && (
        <div
          style={{
            position: 'absolute',
            top: -10,
            left: 0,
            width: enemy.width,
            height: 5,
            backgroundColor: '#333',
            borderRadius: 2
          }}
        >
          <div
            style={{
              width: `${hpPercent * 100}%`,
              height: '100%',
              backgroundColor: hpPercent > 0.5 ? '#00ff00' : hpPercent > 0.25 ? '#ffff00' : '#ff0000',
              borderRadius: 2,
              transition: 'width 0.1s'
            }}
          />
        </div>
      )}
      <svg
        width={enemy.width}
        height={enemy.height}
        viewBox={isBoss ? "0 0 100 80" : "0 0 50 50"}
      >
        {isBoss ? (
          <>
            <ellipse cx="50" cy="40" rx="40" ry="30" fill={enemy.type.color} />
            <ellipse cx="20" cy="30" rx="15" ry="20" fill="#aa00aa" />
            <ellipse cx="80" cy="30" rx="15" ry="20" fill="#aa00aa" />
            <polygon points="50,70 40,50 60,50" fill="#aa00aa" />
            <circle cx="35" cy="35" r="8" fill="#ff0000" />
            <circle cx="65" cy="35" r="8" fill="#ff0000" />
            <circle cx="35" cy="35" r="4" fill="#ffff00" />
            <circle cx="65" cy="35" r="4" fill="#ffff00" />
            <rect x="20" y="60" width="10" height="15" fill="#ff0000" />
            <rect x="45" y="65" width="10" height="15" fill="#ff0000" />
            <rect x="70" y="60" width="10" height="15" fill="#ff0000" />
          </>
        ) : (
          <>
            <ellipse cx="25" cy="20" rx="12" ry="15" fill={enemy.type.color} />
            <polygon points="25,50 15,30 35,30" fill={enemy.type.color} />
            <rect x="8" y="15" width="8" height="15" fill={enemy.type.color} transform="rotate(-10 12 22)" />
            <rect x="34" y="15" width="8" height="15" fill={enemy.type.color} transform="rotate(10 38 22)" />
            <circle cx="25" cy="20" r="5" fill="#333" />
            <circle cx="25" cy="20" r="2" fill="#ff0000" />
          </>
        )}
      </svg>
    </div>
  )
}

export default EnemyPlane
