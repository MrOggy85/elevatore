import {
  DOOR_CLOSING_MS,
  DOOR_OPEN_MS,
  DOOR_OPENING_MS,
  ELEVATOR_CAPACITY,
  ELEVATOR_SPEED,
  type Elevator,
  type Person,
  WALK_SPEED,
  type World,
} from './state.ts';
import { dispatch } from './dispatch.ts';

const FLOOR_EPS = 0.02;

function spawnPeople(world: World, tickMs: number) {
  if (world.config.floors < 2) return;
  if (world.people.filter((p) => p.state !== 'gone').length >= world.config.maxPeople) return;

  const expected = (world.config.spawnRate / 60_000) * tickMs;
  // Poisson-ish: draw 0 or 1 per tick with probability `expected` (expected < 1 in normal use)
  if (Math.random() < expected) {
    const fromFloor = 1 + Math.floor(Math.random() * world.config.floors);
    let toFloor = 1 + Math.floor(Math.random() * world.config.floors);
    while (toFloor === fromFloor) {
      toFloor = 1 + Math.floor(Math.random() * world.config.floors);
    }
    world.people.push({
      id: world.nextPersonId++,
      fromFloor,
      toFloor,
      state: 'arriving',
      x: 0,
      assignedElevator: null,
      colorSeed: Math.floor(Math.random() * 1e9),
    });
  }
}

function stepPeople(world: World, tickMs: number) {
  const dx = (WALK_SPEED * tickMs) / 1000;
  for (const p of world.people) {
    if (p.state === 'arriving') {
      p.x = Math.min(1, p.x + dx);
      if (p.x >= 1) p.state = 'waiting';
    } else if (p.state === 'leaving') {
      p.x = Math.max(0, p.x - dx);
      if (p.x <= 0) p.state = 'gone';
    }
  }
}

function assignCalls(world: World) {
  const floorsAlreadyAssigned = new Set<string>();
  // Build a set of (floor) that already have an elevator coming with doors open or going there.
  for (const e of world.elevators) {
    for (const f of e.targetFloors) floorsAlreadyAssigned.add(`${e.id}:${f}`);
  }

  for (const p of world.people) {
    if (p.state !== 'waiting' || p.assignedElevator !== null) continue;
    const elevatorId = dispatch(world, { fromFloor: p.fromFloor });
    if (elevatorId === null) continue;
    const elevator = world.elevators.find((e) => e.id === elevatorId);
    if (!elevator) continue;
    p.assignedElevator = elevatorId;
    if (!elevator.targetFloors.includes(p.fromFloor)) {
      elevator.targetFloors.push(p.fromFloor);
    }
    floorsAlreadyAssigned.add(`${elevator.id}:${p.fromFloor}`);
  }
}

function sortTargets(e: Elevator) {
  // While moving in one direction, visit floors in that direction first (in order).
  if (e.targetFloors.length <= 1) return;
  if (e.direction === 1) {
    e.targetFloors.sort((a, b) => a - b);
  } else if (e.direction === -1) {
    e.targetFloors.sort((a, b) => b - a);
  }
}

function arriveAtFloor(world: World, e: Elevator) {
  const floor = Math.round(e.floor);
  e.floor = floor;

  // Anyone riding who wants this floor: alight.
  const alighting: Person[] = [];
  for (const id of e.passengers) {
    const p = world.people.find((p) => p.id === id);
    if (p && p.toFloor === floor) alighting.push(p);
  }
  for (const p of alighting) {
    p.state = 'leaving';
    p.x = 1; // they exit at the door, then walk left
    e.passengers = e.passengers.filter((id) => id !== p.id);
  }

  // Anyone waiting on this floor (assigned to this elevator): board, with capacity.
  const waiting = world.people.filter(
    (p) => p.state === 'waiting' && p.fromFloor === floor && p.assignedElevator === e.id,
  );
  for (const p of waiting) {
    if (e.passengers.length >= ELEVATOR_CAPACITY) {
      // Capacity full — they remain waiting and will be re-dispatched.
      p.assignedElevator = null;
      continue;
    }
    p.state = 'riding';
    e.passengers.push(p.id);
    if (!e.targetFloors.includes(p.toFloor)) {
      e.targetFloors.push(p.toFloor);
    }
  }
}

function stepElevator(world: World, e: Elevator, tickMs: number) {
  // Door phases first
  if (e.state === 'doorsOpening') {
    e.doorTimer -= tickMs;
    if (e.doorTimer <= 0) {
      e.state = 'doorsOpen';
      e.doorTimer = DOOR_OPEN_MS;
      arriveAtFloor(world, e);
    }
    return;
  }
  if (e.state === 'doorsOpen') {
    e.doorTimer -= tickMs;
    if (e.doorTimer <= 0) {
      e.state = 'doorsClosing';
      e.doorTimer = DOOR_CLOSING_MS;
    }
    return;
  }
  if (e.state === 'doorsClosing') {
    e.doorTimer -= tickMs;
    if (e.doorTimer <= 0) {
      // pop the current target (we already serviced it on doorsOpening)
      const serviced = Math.round(e.floor);
      e.targetFloors = e.targetFloors.filter((f) => f !== serviced);
      if (e.targetFloors.length === 0) {
        e.state = 'idle';
        e.direction = 0;
      } else {
        // recompute direction
        const next = e.targetFloors[0]!;
        e.direction = next > e.floor ? 1 : next < e.floor ? -1 : 0;
        sortTargets(e);
        e.state = 'moving';
      }
    }
    return;
  }

  // Idle or moving
  if (e.targetFloors.length === 0) {
    e.state = 'idle';
    e.direction = 0;
    return;
  }

  if (e.state === 'idle') {
    const next = e.targetFloors[0]!;
    e.direction = next > e.floor ? 1 : next < e.floor ? -1 : 0;
    e.state = 'moving';
    sortTargets(e);
  }

  const next = e.targetFloors[0]!;
  if (Math.abs(e.floor - next) <= FLOOR_EPS) {
    e.floor = next;
    e.state = 'doorsOpening';
    e.doorTimer = DOOR_OPENING_MS;
    return;
  }

  const step = (ELEVATOR_SPEED * tickMs) / 1000;
  if (next > e.floor) {
    e.floor = Math.min(next, e.floor + step);
    e.direction = 1;
  } else {
    e.floor = Math.max(next, e.floor - step);
    e.direction = -1;
  }
}

function garbageCollect(world: World) {
  world.people = world.people.filter((p) => p.state !== 'gone');
}

export function tick(world: World, tickMs: number) {
  spawnPeople(world, tickMs);
  stepPeople(world, tickMs);
  assignCalls(world);
  for (const e of world.elevators) stepElevator(world, e, tickMs);
  garbageCollect(world);
}
