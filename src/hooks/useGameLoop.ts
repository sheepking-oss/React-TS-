import { useRef, useEffect, useCallback } from 'react'

type GameLoopCallback = (deltaTime: number) => void

export const useGameLoop = (callback: GameLoopCallback, isRunning: boolean) => {
  const requestRef = useRef<number>()
  const previousTimeRef = useRef<number>()
  const callbackRef = useRef(callback)

  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  const animate = useCallback((time: number) => {
    if (previousTimeRef.current !== undefined) {
      const deltaTime = time - previousTimeRef.current
      callbackRef.current(deltaTime)
    }
    previousTimeRef.current = time
    if (isRunning) {
      requestRef.current = requestAnimationFrame(animate)
    }
  }, [isRunning])

  useEffect(() => {
    if (isRunning) {
      previousTimeRef.current = undefined
      requestRef.current = requestAnimationFrame(animate)
    } else {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current)
      }
    }

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current)
      }
    }
  }, [isRunning, animate])

  return requestRef
}
