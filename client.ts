// Callin g server testing.
import { apiFetch, ApiError } from './apiFetch.ts';

const base = 'http://localhost:3100/api/modules';

// 1. Normal request
console.log('1 test: ', await apiFetch<{ code: string; title: string }>(`${base}/SEE602`));

// 2. ETag: ask once, then send the tag backk
const first = await fetch(`${base}/SEE602`);
const etag = first.headers.get('etag') ?? '';
const second = await fetch(`${base}/SEE602`, { headers: { 'If-None-Match': etag } });
console.log('2.', first.status, 'then', second.status);

// 3. Unknown module ets
try {
  await apiFetch(`${base}/XXX`);
} catch (e) {
  if (e instanceof ApiError) console.log('3.', e.status, e.message);
  else throw e;
}
