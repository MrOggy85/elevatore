type LogLevel = 'info' | 'warn' | 'error' | 'debug';

function formatTimestamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const mo = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const h = String(now.getHours()).padStart(2, '0');
  const mi = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  const cs = String(Math.floor(now.getMilliseconds() / 10)).padStart(2, '0');
  return `${y}-${mo}-${d} ${h}:${mi}:${s}.${cs}`;
}

function serializeError(err: unknown): string {
  if (err instanceof Error) {
    return err.stack || err.message;
  }
  return String(err);
}

function log(level: LogLevel, message: string, extra?: Record<string, unknown>) {
  const entry: Record<string, unknown> = {
    timestamp: formatTimestamp(),
    level,
    message,
    ...extra,
  };
  const output = JSON.stringify(entry);
  if (level === 'error') {
    console.error(output);
  } else {
    console.log(output);
  }
}

export function getClientIp(req: Request, remoteAddr?: string): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0].trim()
    || remoteAddr
    || 'unknown';
}

const logger = {
  info: (message: string, extra?: Record<string, unknown>) => log('info', message, extra),
  warn: (message: string, extra?: Record<string, unknown>) => log('warn', message, extra),
  error: (message: string, extra?: Record<string, unknown>) => log('error', message, extra),
  debug: (message: string, extra?: Record<string, unknown>) => log('debug', message, extra),
  serializeError,
};

export default logger;
