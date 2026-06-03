import { postConfig } from '../sim/api';
import styles from './Header.module.css';

type Props = {
  buildMode: boolean;
  paused: boolean;
  onToggleBuildMode: () => void;
  tick: number;
};

export function Header({ buildMode, paused, onToggleBuildMode, tick }: Props) {
  function togglePause() {
    postConfig({ paused: !paused });
  }

  return (
    <header className={styles.header}>
      <h1 className={styles.title}>
        Elevatore <span style={{ fontWeight: 400, fontSize: 12, color: '#1c1c1c88' }}>tick {tick}</span>
      </h1>
      <div className={styles.controls}>
        <button
          type="button"
          className={`${styles.btn} ${paused ? styles.btnPlay : styles.btnPause}`}
          onClick={togglePause}
        >
          {paused ? '▶ Play' : '⏸ Pause'}
        </button>
        <button
          type="button"
          className={`${styles.btn} ${buildMode ? styles.btnActive : ''}`}
          onClick={onToggleBuildMode}
        >
          {buildMode ? '✓ Done' : '🛠 Build mode'}
        </button>
      </div>
    </header>
  );
}
