import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Building } from './Building/Building';
import { BuildPanel } from './BuildPanel/BuildPanel';
import { Header } from './Header/Header';
import { postConfig } from './sim/api';
import { useWorld } from './sim/useWorld';
import styles from './App.module.css';

function App() {
  const world = useWorld();
  const [buildMode, setBuildMode] = useState(false);

  function toggleBuildMode() {
    const next = !buildMode;
    setBuildMode(next);
    postConfig({ paused: next });
  }

  if (!world) {
    return (
      <div className={styles.app}>
        <div className={styles.loading}>connecting to elevatore…</div>
      </div>
    );
  }

  return (
    <div className={styles.app}>
      <Header
        buildMode={buildMode}
        paused={world.config.paused}
        onToggleBuildMode={toggleBuildMode}
        tick={world.tick}
      />
      <div className={styles.mainArea}>
        <Building world={world} />
        {buildMode && <BuildPanel config={world.config} />}
      </div>
    </div>
  );
}

const container = document.getElementById('root');
if (!container) {
  throw new Error('No element with #root found');
}
createRoot(container).render(<App />);
