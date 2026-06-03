import { type Config, createWorld, makeElevators, TICK_MS, type World } from './state.ts';
import { tick as tickWorld } from './tick.ts';

let world: World = createWorld();
const subscribers = new Set<(w: World) => void>();
let intervalId: ReturnType<typeof setInterval> | null = null;

function runTick() {
  if (!world.config.paused) {
    tickWorld(world, TICK_MS);
    world.tick += 1;
  }
  for (const sub of subscribers) sub(world);
}

export function start() {
  if (intervalId !== null) return;
  intervalId = setInterval(runTick, TICK_MS);
}

export function stop() {
  if (intervalId === null) return;
  clearInterval(intervalId);
  intervalId = null;
}

export function getWorld(): World {
  return world;
}

const FLOORS_MIN = 2;
const FLOORS_MAX = 20;
const ELEVATORS_MIN = 1;
const ELEVATORS_MAX = 6;
const SPAWN_MIN = 0;
const SPAWN_MAX = 120;

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

export function updateConfig(partial: Partial<Config>) {
  const prev = world.config;
  const next: Config = { ...prev };

  if (typeof partial.floors === 'number') {
    next.floors = clamp(Math.round(partial.floors), FLOORS_MIN, FLOORS_MAX);
  }
  if (typeof partial.elevatorCount === 'number') {
    next.elevatorCount = clamp(Math.round(partial.elevatorCount), ELEVATORS_MIN, ELEVATORS_MAX);
  }
  if (typeof partial.spawnRate === 'number') {
    next.spawnRate = clamp(partial.spawnRate, SPAWN_MIN, SPAWN_MAX);
  }
  if (typeof partial.maxPeople === 'number') {
    next.maxPeople = clamp(Math.round(partial.maxPeople), 1, 200);
  }
  if (typeof partial.paused === 'boolean') {
    next.paused = partial.paused;
  }

  const structuralChange = next.floors !== prev.floors || next.elevatorCount !== prev.elevatorCount;

  world.config = next;

  if (structuralChange) {
    world.elevators = makeElevators(next.elevatorCount);
    world.people = [];
  }
}

export function subscribe(fn: (w: World) => void): () => void {
  subscribers.add(fn);
  return () => {
    subscribers.delete(fn);
  };
}
