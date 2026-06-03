import type { Config } from '../sim/types';
import { postConfig } from '../sim/api';
import styles from './BuildPanel.module.css';

type Props = { config: Config };

export function BuildPanel({ config }: Props) {
  return (
    <aside className={styles.panel}>
      <h2 className={styles.heading}>Build mode</h2>

      <div className={styles.field}>
        <div className={styles.fieldLabel}>
          <span>Floors</span>
          <span className={styles.fieldValue}>{config.floors}</span>
        </div>
        <input
          className={styles.slider}
          type="range"
          min={2}
          max={20}
          step={1}
          value={config.floors}
          onChange={(e) => postConfig({ floors: Number(e.target.value) })}
        />
      </div>

      <div className={styles.field}>
        <div className={styles.fieldLabel}>
          <span>Elevators</span>
          <span className={styles.fieldValue}>{config.elevatorCount}</span>
        </div>
        <input
          className={styles.slider}
          type="range"
          min={1}
          max={6}
          step={1}
          value={config.elevatorCount}
          onChange={(e) => postConfig({ elevatorCount: Number(e.target.value) })}
        />
      </div>

      <div className={styles.field}>
        <div className={styles.fieldLabel}>
          <span>Spawn rate</span>
          <span className={styles.fieldValue}>{config.spawnRate}/min</span>
        </div>
        <input
          className={styles.slider}
          type="range"
          min={0}
          max={120}
          step={1}
          value={config.spawnRate}
          onChange={(e) => postConfig({ spawnRate: Number(e.target.value) })}
        />
        <div className={styles.hint}>How often new people arrive.</div>
      </div>

      <div className={styles.field}>
        <div className={styles.fieldLabel}>
          <span>Max people</span>
          <span className={styles.fieldValue}>{config.maxPeople}</span>
        </div>
        <input
          className={styles.slider}
          type="range"
          min={1}
          max={100}
          step={1}
          value={config.maxPeople}
          onChange={(e) => postConfig({ maxPeople: Number(e.target.value) })}
        />
        <div className={styles.hint}>Cap on concurrent people.</div>
      </div>
    </aside>
  );
}
