import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const INQUIRIES_FILE = path.resolve(DATA_DIR, 'inquiries.jsonl');

const VALID_TRACKS = new Set<string>([
  'Farm AI Deployment & Onboarding',
  'Institutional & University Research',
  'Joint Experimental Trial',
  'Paper or Dataset Submission',
  'Engineering & AI Collaboration',
]);

const VALID_DISCIPLINES = new Set<string>([
  'Aquaponics & Biological Systems',
  'Water & Environmental Engineering',
  'AI & Autonomous Agriculture',
  'Aquaculture & Fish Intelligence',
  'Crop Science & Yield Optimisation',
  'Sustainability & Farm Economics',
]);

const EMAIL_PATTERN =
  /^[^\s@<>()[\]\\,;:\s@"]+@[^\s@<>()[\]\\,;:\s@"]+\.[^\s@<>()[\]\\,;:\s@"]{2,}$/;

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 5;
const MAX_RATE_BUCKETS = 10_000;
const rateBuckets = new Map<string, number[]>();

function stripControlChars(value: string, allowNewlines: boolean): string {
  const pattern = allowNewlines
    ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
    : /[\u0000-\u001F\u007F]/g;
  return value.replace(pattern, '').trim();
}

function validateHttpUrl(raw: string): { ok: true; value: string } | { ok: false; error: string } {
  if (!raw) {
    return { ok: true, value: '' };
  }
  if (raw.length > 500) {
    return { ok: false, error: 'Reference link must be 500 characters or fewer.' };
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return {
        ok: false,
        error: 'Reference link must use http:// or https://.',
      };
    }
    if (parsed.username || parsed.password) {
      return {
        ok: false,
        error: 'Reference link must not embed credentials.',
      };
    }
    return { ok: true, value: parsed.toString() };
  } catch {
    return {
      ok: false,
      error: 'Please enter a valid http:// or https:// reference link.',
    };
  }
}

function checkRateLimit(clientKey: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const windowStart = now - RATE_WINDOW_MS;

  if (rateBuckets.size >= MAX_RATE_BUCKETS && !rateBuckets.has(clientKey)) {
    for (const [key, timestamps] of rateBuckets.entries()) {
      const fresh = timestamps.filter((t) => t > windowStart);
      if (fresh.length === 0) {
        rateBuckets.delete(key);
      } else {
        rateBuckets.set(key, fresh);
      }
    }
    if (rateBuckets.size >= MAX_RATE_BUCKETS) {
      const oldestKey = rateBuckets.keys().next().value;
      if (oldestKey !== undefined) {
        rateBuckets.delete(oldestKey);
      }
    }
  }

  const existing = (rateBuckets.get(clientKey) ?? []).filter((t) => t > windowStart);
  if (existing.length >= RATE_MAX_REQUESTS) {
    const oldestInWindow = existing[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldestInWindow + RATE_WINDOW_MS - now) / 1000));
    rateBuckets.set(clientKey, existing);
    return { allowed: false, retryAfterSec };
  }

  existing.push(now);
  rateBuckets.set(clientKey, existing);
  return { allowed: true, retryAfterSec: 0 };
}

async function appendInquiryRecord(record: Record<string, string>): Promise<void> {
  if (!INQUIRIES_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Unsafe data path.');
  }
  await fs.mkdir(DATA_DIR, { recursive: true, mode: 0o750 });
  await fs.appendFile(INQUIRIES_FILE, `${JSON.stringify(record)}\n`, {
    encoding: 'utf8',
    mode: 0o640,
  });
}

async function startServer(): Promise<void> {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use('/api', express.json({ limit: '16kb' }));

  app.use('/api', (err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err) {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    if (typeof err === 'object' && err !== null && 'type' in err && err.type === 'entity.too.large') {
      res.status(413).json({ error: 'Inquiry payload is too large.' });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/inquiries', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const clientKey = req.ip || req.socket.remoteAddress || 'unknown';
      const rate = checkRateLimit(clientKey);
      if (!rate.allowed) {
        res.setHeader('Retry-After', String(rate.retryAfterSec));
        res.status(429).json({
          error: 'Too many submissions from this address. Please wait a minute and try again.',
        });
        return;
      }

      const body = req.body as Record<string, unknown> | null;
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        res.status(400).json({ error: 'Expected a JSON object.' });
        return;
      }

      if (
        typeof body.track !== 'string' ||
        typeof body.name !== 'string' ||
        typeof body.institution !== 'string' ||
        typeof body.email !== 'string' ||
        typeof body.discipline !== 'string' ||
        typeof body.notes !== 'string' ||
        (body.doiOrUrl !== undefined && typeof body.doiOrUrl !== 'string')
      ) {
        res.status(400).json({ error: 'All form fields must be valid text values.' });
        return;
      }

      const track = stripControlChars(body.track, false);
      const name = stripControlChars(body.name, false);
      const institution = stripControlChars(body.institution, false);
      const email = stripControlChars(body.email, false).toLowerCase();
      const discipline = stripControlChars(body.discipline, false);
      const rawUrl = stripControlChars(body.doiOrUrl ?? '', false);
      const notes = stripControlChars(body.notes, true);

      if (!VALID_TRACKS.has(track)) {
        res.status(400).json({ error: 'Please select a valid collaboration track.' });
        return;
      }
      if (!VALID_DISCIPLINES.has(discipline)) {
        res.status(400).json({ error: 'Please select a valid primary discipline.' });
        return;
      }
      if (name.length < 2 || name.length > 120) {
        res.status(400).json({ error: 'Full name must be between 2 and 120 characters.' });
        return;
      }
      if (institution.length < 2 || institution.length > 160) {
        res.status(400).json({ error: 'Affiliation must be between 2 and 160 characters.' });
        return;
      }
      if (email.length < 5 || email.length > 254 || !EMAIL_PATTERN.test(email)) {
        res.status(400).json({ error: 'Please enter a valid institutional or work email address.' });
        return;
      }
      if (notes.length < 10 || notes.length > 4000) {
        res.status(400).json({ error: 'Project brief must be between 10 and 4,000 characters.' });
        return;
      }

      const urlCheck = validateHttpUrl(rawUrl);
      if (!urlCheck.ok) {
        res.status(400).json({ error: urlCheck.error });
        return;
      }

      const referenceId = `HYD-RES-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const record = {
        referenceId,
        track,
        name,
        institution,
        email,
        discipline,
        doiOrUrl: urlCheck.value,
        notes,
        submittedAt: new Date().toISOString(),
      };

      await appendInquiryRecord(record);

      res.status(201).json({
        ok: true,
        referenceId,
        track,
        name,
        institution,
      });
    } catch (err) {
      next(err);
    }
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (IS_PRODUCTION) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { dotfiles: 'ignore' }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.use((_err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    res.status(500).json({ error: 'An unexpected server error occurred.' });
  });

  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
