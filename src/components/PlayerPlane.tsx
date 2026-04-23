import React from 'react'
import { Player } from '../types'

interface PlayerPlaneProps {
  player: Player
}

const PlayerPlane: React.FC<PlayerPlaneProps> = ({ player }) => {
  return (
    <div
      style={{
        position: 'absolute',
        left: player.x,
        top: player.y,
        width: player.width,
        height: player.height,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      {player.isShielded && (
        <div
          style={{
            position: 'absolute',
            width: player.width + 20,
            height: player.height + 20,
            borderRadius: '50%',
            border: '3px solid #ffff00',
            boxShadow: '0 0 10px #ffff00, 0 0 20px #ffff00',
            animation: 'pulse 0.5s ease-in-out infinite alternate'
          }}
        />
      )}
      <svg
        width={player.width}
        height={player.height}
        viewBox="0 0 50 50"
        style={{ filter: player.isDoubleBullet ? 'drop-shadow(0 0 5px #00ffff)' : 'none' }}
      >
        <ellipse cx="25" cy="30" rx="8" ry="18" fill="#4a90d9" />
        <ellipse cx="15" cy="35" rx="6" ry="12" fill="#357abd" transform="rotate(-15 15 35)" />
        <ellipse cx="35" cy="35" rx="6" ry="12" fill="#357abd" transform="rotate(15 35 35)" />
        <polygon points="25,5 20,25 30,25" fill="#4a90d9" />
        <circle cx="25" cy="20" r="4" fill="#87ceeb" />
        <rect x="22" y="45" width="6" height="5" fill="#ff6b00" />
        <rect x="23" y="42" width="4" height="3" fill="#ffaa00" />
      </svg>
    </div>
  )
}

export default PlayerPlane
