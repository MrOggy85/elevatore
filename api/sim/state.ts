export const TICK_MS = 100;
export const ELEVATOR_SPEED = 1.5; // floors per second
export const ELEVATOR_CAPACITY = 4;
export const DOOR_OPENING_MS = 400;
export const DOOR_OPEN_MS = 2000;
export const DOOR_CLOSING_MS = 400;
export const WALK_SPEED = 0.5; // x units per second (x is 0..1)

export type ElevatorState =
  | 'idle'
  | 'moving'
  | 'doorsOpening'
  | 'doorsOpen'
  | 'doorsClosing';

export type Elevator = {
  id: number;
  floor: number; // float during motion, integer at rest
  state: ElevatorState;
  direction: 1 | -1 | 0;
  targetFloors: number[]; // queue of floors to visit, head is current target
  passengers: number[]; // person ids currently inside
  doorTimer: number; // ms remaining in current door phase
};

export type PersonState = 'arriving' | 'waiting' | 'riding' | 'leaving' | 'gone';

export type Person = {
  id: number;
  fromFloor: number;
  toFloor: number;
  state: PersonState;
  x: number; // 0 (far left) .. 1 (at elevator doors)
  assignedElevator: number | null;
  colorSeed: number;
};

export type Config = {
  floors: number;
  elevatorCount: number;
  spawnRate: number; // people per minute
  maxPeople: number;
  paused: boolean;
};

export type World = {
  config: Config;
  elevators: Elevator[];
  people: Person[];
  tick: number;
  nextPersonId: number;
};

export function defaultConfig(): Config {
  return {
    floors: 6,
    elevatorCount: 2,
    spawnRate: 24,
    maxPeople: 30,
    paused: false,
  };
}

export function makeElevators(count: number): Elevator[] {
  const out: Elevator[] = [];
  for (let i = 0; i < count; i++) {
    out.push({
      id: i,
      floor: 1,
      state: 'idle',
      direction: 0,
      targetFloors: [],
      passengers: [],
      doorTimer: 0,
    });
  }
  return out;
}

export function createWorld(): World {
  const config = defaultConfig();
  return {
    config,
    elevators: makeElevators(config.elevatorCount),
    people: [],
    tick: 0,
    nextPersonId: 1,
  };
}
