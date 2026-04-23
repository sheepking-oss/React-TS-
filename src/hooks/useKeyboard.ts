import { useState, useEffect, useCallback } from 'react'
import { KeyState } from '../types'

const initialKeyState: KeyState = {
  ArrowLeft: false,
  ArrowRight: false,
  ArrowUp: false,
  ArrowDown: false,
  KeyP: false,
  KeyB: false
}

export const useKeyboard = () => {
  const [keys, setKeys] = useState<KeyState>(initialKeyState)
  const [keyPressedOnce, setKeyPressedOnce] = useState<Partial<KeyState>>({})

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const key = e.code as keyof KeyState
    if (key in initialKeyState) {
      e.preventDefault()
      setKeys(prev => ({ ...prev, [key]: true }))
      if (!keyPressedOnce[key]) {
        setKeyPressedOnce(prev => ({ ...prev, [key]: true }))
      }
    }
  }, [keyPressedOnce])

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    const key = e.code as keyof KeyState
    if (key in initialKeyState) {
      e.preventDefault()
      setKeys(prev => ({ ...prev, [key]: false }))
      setKeyPressedOnce(prev => ({ ...prev, [key]: false }))
    }
  }, [])

  const consumeKeyPress = useCallback((key: keyof KeyState): boolean => {
    if (keyPressedOnce[key]) {
      setKeyPressedOnce(prev => ({ ...prev, [key]: false }))
      return true
    }
    return false
  }, [keyPressedOnce])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [handleKeyDown, handleKeyUp])

  return { keys, consumeKeyPress }
}
