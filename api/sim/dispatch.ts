import type { World } from './state.ts';

export type Call = { fromFloor: number };

// v1: nearest idle wins; otherwise elevator with shortest queue (tiebreak by distance).
// Designed as a single function so alternatives (SCAN, LOOK, FIFO) can drop in.
export function dispatch(world: World, call: Call): number | null {
  if (world.elevators.length === 0) return null;

  const idle = world.elevators.filter((e) => e.state === 'idle');
  if (idle.length > 0) {
    let best = idle[0]!;
    let bestDist = Math.abs(best.floor - call.fromFloor);
    for (let i = 1; i < idle.length; i++) {
      const e = idle[i]!;
      const d = Math.abs(e.floor - call.fromFloor);
      if (d < bestDist) {
        best = e;
        bestDist = d;
      }
    }
    return best.id;
  }

  let best = world.elevators[0]!;
  let bestScore = best.targetFloors.length * 100 + Math.abs(best.floor - call.fromFloor);
  for (let i = 1; i < world.elevators.length; i++) {
    const e = world.elevators[i]!;
    const score = e.targetFloors.length * 100 + Math.abs(e.floor - call.fromFloor);
    if (score < bestScore) {
      best = e;
      bestScore = score;
    }
  }
  return best.id;
}
