import type { Person, World } from '../sim/types';
import { ElevatorCar } from './Elevator';
import { PersonFigure } from './Person';
import styles from './Building.module.css';

type Props = { world: World };

// Queue layout: slot 0 is at the elevator entrance (x = 1).
// Each subsequent slot sits one gap to the left.
const QUEUE_GAP = 0.06;
const QUEUE_MAX_SPAN = 0.85;

function slotX(slot: number, queueLength: number): number {
  const gap = queueLength <= 1 ? QUEUE_GAP : Math.min(QUEUE_GAP, QUEUE_MAX_SPAN / (queueLength - 1));
  const x = 1 - slot * gap;
  return Math.max(0, x);
}

type FloorContent = {
  people: { person: Person; slotX: number }[];
};

function buildFloorContents(people: Person[], floors: number): Map<number, FloorContent> {
  const out = new Map<number, FloorContent>();
  for (let f = 1; f <= floors; f++) out.set(f, { people: [] });

  // Group queue members (arriving + waiting) by from-floor, oldest first.
  const queueByFloor = new Map<number, Person[]>();
  for (const p of people) {
    if (p.state === 'arriving' || p.state === 'waiting') {
      const arr = queueByFloor.get(p.fromFloor) ?? [];
      arr.push(p);
      queueByFloor.set(p.fromFloor, arr);
    }
  }
  for (const arr of queueByFloor.values()) arr.sort((a, b) => a.id - b.id);

  for (const [floor, arr] of queueByFloor) {
    const bucket = out.get(floor);
    if (!bucket) continue;
    arr.forEach((person, i) => {
      bucket.people.push({ person, slotX: slotX(i, arr.length) });
    });
  }

  // Leaving people: render on their to-floor at server-driven x (no queue slot).
  for (const p of people) {
    if (p.state === 'leaving') {
      const bucket = out.get(p.toFloor);
      if (!bucket) continue;
      bucket.people.push({ person: p, slotX: p.x });
    }
  }

  return out;
}

export function Building({ world }: Props) {
  const { config, elevators, people } = world;
  const floors: number[] = [];
  for (let i = 1; i <= config.floors; i++) floors.push(i);

  const calledFloors = new Set<number>();
  for (const p of people) {
    if (p.state === 'waiting') calledFloors.add(p.fromFloor);
  }

  const floorContents = buildFloorContents(people, config.floors);

  return (
    <div className={styles.building}>
      <div className={styles.floors}>
        {floors.map((floorNum) => {
          const content = floorContents.get(floorNum);
          return (
            <div key={floorNum} className={styles.floor}>
              <div className={styles.floorLabel}>{floorNum}</div>
              <div className={styles.walkArea}>
                {content?.people.map(({ person, slotX }) => (
                  <PersonFigure key={person.id} person={person} slotX={slotX} />
                ))}
                <div
                  className={`${styles.callButton} ${calledFloors.has(floorNum) ? styles.callButtonActive : ''}`}
                >
                  {calledFloors.has(floorNum) ? '●' : ''}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className={styles.shaftsLayer}>
        {elevators.map((e) => (
          <div key={e.id} className={styles.shaft}>
            <ElevatorCar elevator={e} floors={config.floors} people={people} />
          </div>
        ))}
      </div>
    </div>
  );
}
