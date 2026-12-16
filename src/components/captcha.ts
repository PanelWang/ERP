export const TRACK_MAX = 256
export const PIECE_MAX = 264

export function isCaptchaMatch(position: number, target: number): boolean {
  return Math.abs(position / TRACK_MAX * PIECE_MAX - target) <= 5
}
