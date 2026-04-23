import React from 'react'
import { Bullet as BulletType } from '../types'

interface BulletProps {
  bullet: BulletType
}

const Bullet: React.FC<BulletProps> = ({ bullet }) => {
  return (
    <div
      style={{
        position: 'absolute',
        left: bullet.x,
        top: bullet.y,
        width: bullet.width,
        height: bullet.height,
        backgroundColor: bullet.isEnemy ? '#ff0000' : '#ffff00',
        borderRadius: bullet.isEnemy ? '50%' : '2px',
        boxShadow: bullet.isEnemy 
          ? '0 0 5px #ff0000, 0 0 10px #ff0000' 
          : '0 0 5px #ffff00, 0 0 10px #ffff00'
      }}
    />
  )
}

export default Bullet
