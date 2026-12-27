
// custom error class carrying status
export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T>(url: string, opts: RequestInit = {}, retries = 2): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);          // 8 s timeout
    try {
      const res = await fetch(url, { ...opts, signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', ...opts.headers } });
      if (res.ok) return (await res.json()) as T;
      const retryable = res.status === 503 || res.status === 429;
      const idempotent = !opts.method || ['GET', 'PUT', 'DELETE'].includes(opts.method);
      if (!(retryable && idempotent) || attempt >= retries) throw new ApiError(res.status, await res.text());
    } catch (e) {
      if (attempt >= retries || !(e instanceof DOMException)) throw e;   // retry on timeouts only
    } finally { clearTimeout(timer); }
    await new Promise(r => setTimeout(r, 300 * 2 ** attempt + Math.random() * 200));
  }
}
