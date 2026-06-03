import { getWorld } from '../sim/engine.ts';

export function getState(): Response {
  return new Response(JSON.stringify(getWorld()), {
    headers: { 'content-type': 'application/json' },
  });
}
