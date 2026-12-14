import { describe, it, expect, vi, afterEach } from 'vitest';
import { httpProvider, validEndpoint } from '../src/services/feedback';
import type { FeedbackEntry } from '../src/types';

const entry = { feedbackId: 'f1', status: 'local', feedback: 'x' } as unknown as FeedbackEntry;
const EP = 'https://example.invalid/collect';
afterEach(() => vi.unstubAllGlobals());
const stub = (impl: () => Promise<unknown>) => vi.stubGlobal('fetch', vi.fn(impl));
const resp = (status: number, body?: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => { if (body === undefined) throw new Error('no json'); return body; } });

describe('HttpFeedbackProvider', () => {
  it('ist ohne gültigen Endpunkt nicht verfügbar', () => {
    expect(httpProvider(undefined).available()).toBe(false);
    expect(httpProvider('ftp://x').available()).toBe(false);
    expect(httpProvider('http://example.org/x').available()).toBe(false);
    expect(validEndpoint('http://localhost:8787/x')).toBeTruthy();
    expect(httpProvider(EP).available()).toBe(true);
  });
  it('meldet Erfolg nur bei 2xx und {ok:true}', async () => {
    stub(async () => resp(200, { ok: true }));
    const r = await httpProvider(EP).submit([entry]);
    expect(r.ok).toBe(true); expect(r.status).toBe('submitted');
  });
  it('sendet ohne Cookies, ohne Referrer, ohne Preflight-Header', async () => {
    const f = vi.fn(async () => resp(200, { ok: true })); vi.stubGlobal('fetch', f);
    await httpProvider(EP).submit([entry]);
    const [, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.credentials).toBe('omit'); expect(init.referrerPolicy).toBe('no-referrer');
    expect((init.headers as Record<string, string>)['Content-Type']).toMatch(/^text\/plain/);
  });
  it('wertet 200 ohne Bestätigung, 4xx/5xx und Netzfehler als Fehler', async () => {
    stub(async () => resp(200)); expect((await httpProvider(EP).submit([entry])).status).toBe('failed');
    stub(async () => resp(200, { ok: false })); expect((await httpProvider(EP).submit([entry])).ok).toBe(false);
    stub(async () => resp(500, { ok: true })); expect((await httpProvider(EP).submit([entry])).ok).toBe(false);
    stub(async () => { throw new TypeError('network'); }); expect((await httpProvider(EP).submit([entry])).ok).toBe(false);
  });
});
