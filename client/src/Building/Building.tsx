import type { World } from '../sim/types';
import { ElevatorCar } from './Elevator';
import { PersonFigure } from './Person';
import styles from './Building.module.css';

type Props = { world: World };

export function Building({ world }: Props) {
  const { config, elevators, people } = world;
  const floors: number[] = [];
  for (let i = 1; i <= config.floors; i++) floors.push(i);

  // Button lights up only once a person has reached and pressed it (state=waiting).
  const calledFloors = new Set<number>();
  for (const p of people) {
    if (p.state === 'waiting') calledFloors.add(p.fromFloor);
  }

  return (
    <div className={styles.building}>
      <div className={styles.floors}>
        {floors.map((floorNum) => {
          const onThisFloor = people.filter(
            (p) =>
              (p.state === 'arriving' || p.state === 'waiting' || p.state === 'leaving') &&
              ((p.state === 'leaving' ? p.toFloor : p.fromFloor) === floorNum),
          );
          return (
            <div key={floorNum} className={styles.floor}>
              <div className={styles.floorLabel}>{floorNum}</div>
              <div className={styles.walkArea}>
                {onThisFloor.map((p) => (
                  <PersonFigure key={p.id} person={p} />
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
