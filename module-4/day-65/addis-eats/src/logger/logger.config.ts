import { randomUUID } from 'node:crypto';
import type { Params } from 'nestjs-pino';

export const REDACT_PATHS: string[] = [
  'req.headers.authorization',
  'req.headers["x-api-key"]',
  'req.headers.cookie',
  // phone fields: at the top level and up to two levels deep
  'phone', 'telebirrPhone',
  '*.phone', '*.telebirrPhone',
  '*.*.phone', '*.*.telebirrPhone',
];

export function buildLoggerParams(level: string, nodeEnv: string): Params {
  const isDev = nodeEnv === 'development';
  return {
    pinoHttp: {
      level,
      redact: { paths: REDACT_PATHS, censor: '[REDACTED]' },
      // honour or generate, the same rule as RequestIdMiddleware, so both always agree
      genReqId: (req, res) => {
        const incoming = req.headers['x-request-id'];
        const id = typeof incoming === 'string' && incoming.trim() !== '' ? incoming : randomUUID();
        req.headers['x-request-id'] = id;
        res.setHeader('x-request-id', id);
        return id;
      },
      // pretty only in development; production stays one JSON object per line
      transport: isDev ? { target: 'pino-pretty', options: { singleLine: true } } : undefined,
    },
  };
}