import React from 'react'
import { PowerUp } from '../types'

interface PowerUpItemProps {
  powerUp: PowerUp
}

const PowerUpItem: React.FC<PowerUpItemProps> = ({ powerUp }) => {
  const getIcon = () => {
    switch (powerUp.type.type) {
      case 'doubleBullet':
        return '⚡'
      case 'shield':
        return '🛡️'
      case 'bomb':
        return '💣'
      default:
        return '?'
    }
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: powerUp.x,
        top: powerUp.y,
        width: powerUp.width,
        height: powerUp.height,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 20,
        backgroundColor: powerUp.type.color,
        borderRadius: '50%',
        boxShadow: `0 0 10px ${powerUp.type.color}, 0 0 20px ${powerUp.type.color}`,
        animation: 'float 1s ease-in-out infinite alternate'
      }}
    >
      {getIcon()}
    </div>
  )
}

export default PowerUpItem
