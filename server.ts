// Slide "HTTP Caching with ETags"
import express from 'express';
import type { Request, Response } from 'express';

import crypto from 'node:crypto';

type Module = { code: string; title: string };

const store: Record<string, Module> = {
  SEE602: { code: 'SEE602', title: 'Full Stack and Dynamic Application Development' },
};

const modules = { find: async (code: string): Promise<Module | undefined> => store[code] };

const app = express();

app.get('/api/modules/:code', async (req: Request, res: Response) => {
  const module = await modules.find(String(req.params.code));
  if (!module) return res.status(404).json({ title: 'Module not found' });

  const body = JSON.stringify(module);
  const etag = '"' + crypto.createHash('sha1').update(body).digest('hex') + '"';
  if (req.headers['if-none-match'] === etag) return res.status(304).end(); // unchanged

  res.set({ ETag: etag, 'Cache-Control': 'private, max-age=60' }).type('json').send(body);
});

// Listen on this fo testing
app.listen(3100, '127.0.0.1', () => console.log('Server on http://localhost:3100'));
