import { beforeEach, describe, expect, it, vi } from 'vitest';
import { isDemoMode, showcaseContract } from '../demo';
import { createShowcaseFetch } from '../fetchMock';
import { POST as transformRoute } from '../../app/api/transform/route';
import { POST as billingRoute } from '../../app/api/billing/checkout/route';
import { POST as webhookRoute } from '../../app/api/webhooks/stripe/route';
import packageJson from '../../package.json';

describe('public showcase safety boundary', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('cannot enable production services through environment configuration', async () => {
    process.env.NEXT_PUBLIC_DEMO_MODE = 'false';
    process.env.DEMO_MODE = 'false';
    process.env.OPENAI_API_KEY = 'must-not-be-used';
    process.env.GEMINI_API_KEY = 'must-not-be-used';
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://production.invalid';
    process.env.STRIPE_SECRET_KEY = 'must-not-be-used';

    expect(isDemoMode).toBe(true);
    expect(showcaseContract).toEqual(expect.objectContaining({
      mode: 'deterministic-showcase',
      providerCalls: false,
      remoteStorage: false,
      realAuthentication: false,
      realBilling: false,
      externalWrites: false,
    }));

    const networkFetch = vi.fn(() => Promise.reject(new Error('network access attempted')));
    const showcaseFetch = createShowcaseFetch(networkFetch as typeof fetch);

    const transformResponse = await showcaseFetch('/api/transform', {
      method: 'POST',
      body: JSON.stringify({ inputText: 'We should leverage synergy.' }),
    });
    const billingResponse = await showcaseFetch('/api/billing/checkout', {
      method: 'POST',
      body: JSON.stringify({ tier: 'pro' }),
    });

    expect(transformResponse.status).toBe(200);
    expect(billingResponse.status).toBe(200);
    expect(networkFetch).not.toHaveBeenCalled();
  });

  it('keeps direct server routes deterministic and ships no production provider SDKs', async () => {
    const networkFetch = vi.fn(() => Promise.reject(new Error('network access attempted')));
    vi.stubGlobal('fetch', networkFetch);

    const transformResponse = await transformRoute(new Request('http://showcase.local/api/transform', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ inputText: 'We should leverage synergy.' }),
    }));
    const billingResponse = await billingRoute(new Request('http://showcase.local/api/billing/checkout', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ tier: 'power' }),
    }));
    const webhookResponse = await webhookRoute();

    expect(await transformResponse.json()).toEqual(expect.objectContaining({ demo: true, engine: 'deterministic-showcase-v1' }));
    const billingPayload = await billingResponse.json();
    expect(billingPayload).toEqual(expect.objectContaining({ demo: true, externalAction: false }));
    expect(billingPayload).not.toHaveProperty('url');
    expect(await webhookResponse.json()).toEqual(expect.objectContaining({ demo: true, externalAction: false }));
    expect(networkFetch).not.toHaveBeenCalled();

    const dependencies = packageJson.dependencies as Record<string, string>;
    for (const dependency of ['openai', '@google/generative-ai', 'stripe', '@stripe/stripe-js', '@upstash/redis', '@upstash/ratelimit', '@supabase/ssr', '@supabase/supabase-js']) {
      expect(dependencies).not.toHaveProperty(dependency);
    }
  });
});
