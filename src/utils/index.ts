export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export const checkCollision = (
  ax: number, ay: number, aw: number, ah: number,
  bx: number, by: number, bw: number, bh: number
): boolean => {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by
}

export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max)
}

export const randomBetween = (min: number, max: number): number => {
  return Math.random() * (max - min) + min
}

export const randomInt = (min: number, max: number): number => {
  return Math.floor(randomBetween(min, max + 1))
}

export const getHighScore = (): number => {
  try {
    const stored = localStorage.getItem('plane_war_high_score')
    return stored ? parseInt(stored, 10) : 0
  } catch {
    return 0
  }
}

export const setHighScore = (score: number): void => {
  try {
    localStorage.setItem('plane_war_high_score', score.toString())
  } catch {
    // Ignore localStorage errors
  }
}
