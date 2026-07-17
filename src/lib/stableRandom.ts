export function stableRandom(seed: number): number {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

export function stableRange(seed: number, min: number, max: number): number {
  return min + stableRandom(seed) * (max - min);
}
