import React from 'react'

interface GameUIProps {
  score: number
  lives: number
  level: number
  bombs: number
  highScore: number
  isPaused: boolean
  isDoubleBullet: boolean
  isShielded: boolean
}

const GameUI: React.FC<GameUIProps> = ({
  score,
  lives,
  level,
  bombs,
  highScore,
  isPaused,
  isDoubleBullet,
  isShielded
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        padding: '10px 15px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        pointerEvents: 'none',
        zIndex: 10
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        <div
          style={{
            color: '#ffffff',
            fontSize: 14,
            fontWeight: 'bold',
            textShadow: '1px 1px 2px #000'
          }}
        >
          得分: {score}
        </div>
        <div
          style={{
            color: '#ffcc00',
            fontSize: 12,
            textShadow: '1px 1px 2px #000'
          }}
        >
          最高分: {highScore}
        </div>
        <div
          style={{
            color: '#00ff00',
            fontSize: 12,
            textShadow: '1px 1px 2px #000'
          }}
        >
          关卡: {level}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5 }}>
        <div style={{ display: 'flex', gap: 5 }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <span
              key={i}
              style={{
                fontSize: 18,
                opacity: i < lives ? 1 : 0.3
              }}
            >
              ❤️
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 3 }}>
          {Array.from({ length: bombs }).map((_, i) => (
            <span key={i} style={{ fontSize: 16 }}>
              💣
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {isDoubleBullet && (
            <div
              style={{
                fontSize: 10,
                color: '#00ffff',
                textShadow: '1px 1px 2px #000',
                display: 'flex',
                alignItems: 'center',
                gap: 3
              }}
            >
              ⚡ 双倍子弹
            </div>
          )}
          {isShielded && (
            <div
              style={{
                fontSize: 10,
                color: '#ffff00',
                textShadow: '1px 1px 2px #000',
                display: 'flex',
                alignItems: 'center',
                gap: 3
              }}
            >
              🛡️ 护盾
            </div>
          )}
        </div>
      </div>

      {isPaused && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            color: '#ffffff',
            fontSize: 24,
            fontWeight: 'bold',
            textShadow: '2px 2px 4px #000',
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            padding: '20px 40px',
            borderRadius: 10
          }}
        >
          游戏暂停
        </div>
      )}
    </div>
  )
}

export default GameUI
