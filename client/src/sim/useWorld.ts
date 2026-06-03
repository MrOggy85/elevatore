import { useEffect, useState } from 'react';
import type { World } from './types';

export function useWorld(): World | null {
  const [world, setWorld] = useState<World | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch('/api/state')
      .then((r) => r.json())
      .then((w: World) => {
        if (!cancelled) setWorld(w);
      })
      .catch(() => {
        // ignore — stream will fill it in
      });

    const es = new EventSource('/api/stream');
    es.onmessage = (e) => {
      try {
        const next = JSON.parse(e.data) as World;
        setWorld(next);
      } catch {
        // skip malformed event
      }
    };
    es.onerror = () => {
      // EventSource auto-reconnects; nothing to do.
    };

    return () => {
      cancelled = true;
      es.close();
    };
  }, []);

  return world;
}
