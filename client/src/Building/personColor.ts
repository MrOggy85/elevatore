const PALETTE = ['#ffb4a2', '#b5e48c', '#ffd166', '#a0c4ff', '#cdb4db', '#ffadad', '#caffbf'];

export function personColor(seed: number): string {
  const i = Math.abs(seed) % PALETTE.length;
  return PALETTE[i]!;
}
