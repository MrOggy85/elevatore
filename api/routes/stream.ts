import { subscribe } from '../sim/engine.ts';

export function getStream(req: Request): Response {
  const encoder = new TextEncoder();
  let unsubscribe: (() => void) | null = null;

  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      // Initial paint
      // (Subscriber will be called every tick, but we can emit an immediate one too.)
      unsubscribe = subscribe((world) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(world)}\n\n`));
        } catch {
          // Stream was closed by the client; safe to ignore.
        }
      });

      // Heartbeat to keep proxies from closing the connection.
      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(`: ping\n\n`));
        } catch {
          clearInterval(heartbeat);
        }
      }, 15_000);

      req.signal.addEventListener('abort', () => {
        clearInterval(heartbeat);
        if (unsubscribe) unsubscribe();
        try {
          controller.close();
        } catch {
          // already closed
        }
      });
    },
    cancel() {
      if (unsubscribe) unsubscribe();
    },
  });

  return new Response(body, {
    headers: {
      'content-type': 'text/event-stream',
      'cache-control': 'no-cache, no-transform',
      'connection': 'keep-alive',
      'x-accel-buffering': 'no',
    },
  });
}
