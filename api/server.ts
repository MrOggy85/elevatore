import { serveFile } from 'jsr:@std/http/file-server';
import logger, { getClientIp } from './logger.ts';
import { getState } from './routes/state.ts';
import { getStream } from './routes/stream.ts';
import { postConfig } from './routes/config.ts';

const RESOURCE_FILE_ENDING = ['.ico', '.css', '.js', '.json', '.png', '.jpg', '.svg', '.map'];

const CLIENT_ROOT_FOLDER = Deno.env.get('CLIENT_ROOT_FOLDER') || '/client';
const root = `${Deno.cwd()}${CLIENT_ROOT_FOLDER}`;

const STATIC_IMMUTABLE = 'public, max-age=31536000, immutable';
const STATIC_REVALIDATE = 'public, max-age=86400, must-revalidate';
const HTML_NO_CACHE = 'no-cache, must-revalidate';

function withCache(resp: Response, cacheControl: string) {
  const headers = new Headers(resp.headers);
  headers.set('cache-control', cacheControl);
  return new Response(resp.body, { status: resp.status, headers });
}

export function init(host: string, port: string) {
  return Deno.serve({ hostname: host, port: Number(port) }, async (req, info) => {
    const start = Date.now();
    const url = new URL(req.url);
    const ip = getClientIp(req, info.remoteAddr.hostname);
    const userAgent = req.headers.get('user-agent') || '';

    try {
      // ---- API ROUTING ----
      if (url.pathname.startsWith('/api')) {
        // SSE is long-lived; don't log it as a normal request.
        if (url.pathname === '/api/stream' && req.method === 'GET') {
          return getStream(req);
        }

        let resp: Response;

        if (url.pathname === '/api/state' && req.method === 'GET') {
          resp = getState();
        } else if (url.pathname === '/api/config' && req.method === 'POST') {
          resp = await postConfig(req);
        } else {
          resp = new Response('404 Not Found', { status: 404 });
        }

        logger.info('request', {
          method: req.method,
          path: url.pathname,
          status: resp.status,
          durationMs: Date.now() - start,
          ip,
          userAgent,
        });
        return resp;
      }

      // ---- STATIC SERVE ----
      for (const r of RESOURCE_FILE_ENDING) {
        if (url.pathname.endsWith(r)) {
          const filePath = `${root}${url.pathname}`;
          const cacheControl = url.searchParams.has('v') ? STATIC_IMMUTABLE : STATIC_REVALIDATE;
          return withCache(await serveFile(req, filePath), cacheControl);
        }
      }

      // ---- PAGE SERVE ----
      try {
        return withCache(await serveFile(req, `${root}/index.html`), HTML_NO_CACHE);
      } catch {
        return new Response('404 File not found', { status: 404 });
      }
    } catch (err) {
      logger.error('request', {
        method: req.method,
        path: url.pathname,
        status: 500,
        durationMs: Date.now() - start,
        ip,
        userAgent,
        error: logger.serializeError(err),
      });
      return new Response('Internal Server Error', { status: 500 });
    }
  });
}
