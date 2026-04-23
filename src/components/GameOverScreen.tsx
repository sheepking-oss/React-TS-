import React from 'react'

interface GameOverScreenProps {
  score: number
  highScore: number
  isNewHighScore: boolean
  onRestart: () => void
}

const GameOverScreen: React.FC<GameOverScreenProps> = ({
  score,
  highScore,
  isNewHighScore,
  onRestart
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(20, 0, 0, 0.95)',
        zIndex: 100
      }}
    >
      <h1
        style={{
          fontSize: 32,
          fontWeight: 'bold',
          color: '#ff4444',
          textShadow: '0 0 10px #ff4444',
          marginBottom: 20
        }}
      >
        游戏结束
      </h1>

      <div
        style={{
          fontSize: 48,
          marginBottom: 20
        }}
      >
        💥
      </div>

      {isNewHighScore && (
        <div
          style={{
            fontSize: 18,
            color: '#ffff00',
            fontWeight: 'bold',
            marginBottom: 15,
            textShadow: '0 0 10px #ffff00',
            animation: 'pulse 0.5s ease-in-out infinite alternate'
          }}
        >
          🏆 新纪录！
        </div>
      )}

      <div
        style={{
          color: '#ffffff',
          fontSize: 20,
          marginBottom: 10,
          textShadow: '1px 1px 2px #000'
        }}
      >
        本次得分: {score}
      </div>

      <div
        style={{
          color: '#ffcc00',
          fontSize: 16,
          marginBottom: 40,
          textShadow: '1px 1px 2px #000'
        }}
      >
        最高分: {highScore}
      </div>

      <button
        onClick={onRestart}
        style={{
          padding: '15px 50px',
          fontSize: 20,
          fontWeight: 'bold',
          color: '#ffffff',
          backgroundColor: '#4a90d9',
          border: 'none',
          borderRadius: 8,
          cursor: 'pointer',
          boxShadow: '0 4px 15px rgba(74, 144, 217, 0.4)',
          transition: 'all 0.2s'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#357abd'
          e.currentTarget.style.transform = 'scale(1.05)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#4a90d9'
          e.currentTarget.style.transform = 'scale(1)'
        }}
      >
        再来一局
      </button>
    </div>
  )
}

export default GameOverScreen
