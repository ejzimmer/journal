const DARKEST_DEFICIT = 370;

export function getDayIntensity(diff: number, largestDiff: number) {
  const scale = diff > 0 ? DARKEST_DEFICIT : largestDiff;
  return scale === 0 ? 1 : Math.min(Math.abs(diff) / scale, 1);
}
