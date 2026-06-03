export type ElevatorState =
  | 'idle'
  | 'moving'
  | 'doorsOpening'
  | 'doorsOpen'
  | 'doorsClosing';

export type Elevator = {
  id: number;
  floor: number;
  state: ElevatorState;
  direction: 1 | -1 | 0;
  targetFloors: number[];
  passengers: number[];
  doorTimer: number;
};

export type PersonState = 'arriving' | 'waiting' | 'riding' | 'leaving' | 'gone';

export type Person = {
  id: number;
  fromFloor: number;
  toFloor: number;
  state: PersonState;
  x: number;
  assignedElevator: number | null;
  colorSeed: number;
};

export type Config = {
  floors: number;
  elevatorCount: number;
  spawnRate: number;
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
