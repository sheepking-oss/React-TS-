import React from 'react'

interface StartScreenProps {
  highScore: number
  onStart: () => void
}

const StartScreen: React.FC<StartScreenProps> = ({ highScore, onStart }) => {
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
        backgroundColor: 'rgba(0, 0, 30, 0.95)',
        zIndex: 100
      }}
    >
      <h1
        style={{
          fontSize: 36,
          fontWeight: 'bold',
          color: '#00ffff',
          textShadow: '0 0 10px #00ffff, 0 0 20px #00ffff',
          marginBottom: 20,
          letterSpacing: 5
        }}
      >
        飞机大战
      </h1>

      <div
        style={{
          fontSize: 48,
          marginBottom: 30
        }}
      >
        🚀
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
        onClick={onStart}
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
        开始游戏
      </button>

      <div
        style={{
          marginTop: 40,
          color: '#888888',
          fontSize: 12,
          textAlign: 'center',
          lineHeight: 2
        }}
      >
        <p>操作说明:</p>
        <p>↑ ↓ ← → 移动飞机</p>
        <p>P 暂停/继续</p>
        <p>B 使用炸弹</p>
      </div>
    </div>
  )
}

export default StartScreen
