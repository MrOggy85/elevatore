import { updateConfig } from '../sim/engine.ts';
import type { Config } from '../sim/state.ts';

export async function postConfig(req: Request): Promise<Response> {
  let body: Partial<Config>;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'invalid json' }), {
      status: 400,
      headers: { 'content-type': 'application/json' },
    });
  }
  updateConfig(body);
  return new Response(JSON.stringify({ ok: true }), {
    headers: { 'content-type': 'application/json' },
  });
}
