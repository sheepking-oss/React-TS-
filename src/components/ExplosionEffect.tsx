import React from 'react'
import { Explosion } from '../types'

interface ExplosionEffectProps {
  explosion: Explosion
}

const ExplosionEffect: React.FC<ExplosionEffectProps> = ({ explosion }) => {
  const opacity = 1 - explosion.frame / explosion.maxFrames

  const colors = ['#ff0000', '#ff6600', '#ffcc00', '#ffff00']
  const currentColor = colors[Math.floor((explosion.frame / explosion.maxFrames) * colors.length)]

  return (
    <div
      style={{
        position: 'absolute',
        left: explosion.x - (explosion.width * explosion.scale - explosion.width) / 2,
        top: explosion.y - (explosion.height * explosion.scale - explosion.height) / 2,
        width: explosion.width * explosion.scale,
        height: explosion.height * explosion.scale,
        borderRadius: '50%',
        backgroundColor: currentColor,
        opacity,
        boxShadow: `0 0 20px ${currentColor}, 0 0 40px ${currentColor}`,
        transform: `scale(${explosion.scale})`
      }}
    />
  )
}

export default ExplosionEffect
