import type { Config } from './types';

export function postConfig(partial: Partial<Config>): Promise<void> {
  return fetch('/api/config', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(partial),
  }).then(() => undefined);
}
