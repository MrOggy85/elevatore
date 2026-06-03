import type { CSSProperties } from 'react';
import type { Elevator, Person } from '../sim/types';
import { personColor } from './personColor';
import styles from './Elevator.module.css';

type Props = {
  elevator: Elevator;
  floors: number;
  people: Person[];
};

function doorsOpenAmount(state: Elevator['state']): number {
  if (state === 'doorsOpen') return 1;
  if (state === 'doorsOpening') return 1; // CSS transition takes care of motion
  if (state === 'doorsClosing') return 0;
  return 0;
}

export function ElevatorCar({ elevator, floors, people }: Props) {
  const style = {
    ['--floors' as string]: floors,
    ['--floor' as string]: elevator.floor,
  } as CSSProperties;

  const carClass = [
    styles.car,
    elevator.state === 'moving' ? styles.carMoving : '',
    elevator.state === 'doorsOpen' ? styles.carDoorsOpen : '',
  ].filter(Boolean).join(' ');

  const passengers = people.filter((p) => elevator.passengers.includes(p.id));
  const doorOpen = doorsOpenAmount(elevator.state) === 1;

  return (
    <div className={carClass} style={style}>
      <div className={styles.floorReadout}>{Math.round(elevator.floor)}</div>
      <div className={styles.passengers}>
        {passengers.map((p) => (
          <div
            key={p.id}
            className={styles.passengerDot}
            style={{ background: personColor(p.colorSeed) }}
            title={`→ floor ${p.toFloor}`}
          />
        ))}
      </div>
      <div className={styles.doorWrap}>
        <div className={`${styles.door} ${styles.doorL} ${doorOpen ? styles.doorsOpenL : ''}`} />
        <div className={`${styles.door} ${styles.doorR} ${doorOpen ? styles.doorsOpenR : ''}`} />
      </div>
    </div>
  );
}
