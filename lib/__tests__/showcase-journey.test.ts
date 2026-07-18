import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createShowcaseFetch } from '../fetchMock';
import { getLocalData } from '../localStore';
import { supabase } from '../supabase';

describe('critical synthetic showcase journey', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('exposes identity influence, corrective retry, memory, history, persona switching, and simulated billing', async () => {
    const networkFetch = vi.fn(() => Promise.reject(new Error('network access attempted')));
    const showcaseFetch = createShowcaseFetch(networkFetch as typeof fetch);

    const activeIdentity = getLocalData('identities').find((persona) => persona.is_active);
    expect(activeIdentity.name).toBe('Founder / Operator');
    expect(activeIdentity.identity_json.rules.never).toContain('Pretend certainty when the evidence is mixed');

    const transformResponse = await showcaseFetch('/api/transform', {
      method: 'POST',
      body: JSON.stringify({
        inputText: 'We should leverage cross-functional synergy to maximize stakeholder outcomes before launch.',
      }),
    });
    const transformed = await transformResponse.json();

    expect(transformed.demo).toBe(true);
    expect(transformed.engine).toBe('deterministic-showcase-v1');
    expect(transformed.attempts).toBe(2);
    expect(transformed.auditTrail).toEqual([
      expect.objectContaining({ attempt: 1, decision: 'retry' }),
      expect.objectContaining({ attempt: 2, decision: 'accept' }),
    ]);
    expect(transformed.influences.identity).toBe('Founder / Operator');
    expect(transformed.influences.memories.length).toBeGreaterThan(0);
    expect(transformed.output).not.toContain('leverage');

    expect(getLocalData('transformations')[0]).toEqual(expect.objectContaining({
      model_used: 'deterministic-showcase-v1',
      audit_attempts: 2,
    }));

    const historyQuery = await supabase
      .from('transformations')
      .select('id, final_output, model_used', { count: 'exact' })
      .eq('user_id', 'demo-user-resonate')
      .order('created_at', { ascending: false })
      .range(0, 9);
    expect(historyQuery.count).toBeGreaterThan(0);
    expect(historyQuery.data[0]).toEqual(expect.objectContaining({
      model_used: 'deterministic-showcase-v1',
    }));

    const switchResponse = await showcaseFetch('/api/personas/switch', {
      method: 'POST',
      body: JSON.stringify({ id: 'identity-demo-support' }),
    });
    expect(switchResponse.status).toBe(200);

    const supportTransformResponse = await showcaseFetch('/api/transform', {
      method: 'POST',
      body: JSON.stringify({ inputText: 'We should leverage synergy.' }),
    });
    const supportTransform = await supportTransformResponse.json();
    expect(supportTransform.influences.identity).toBe('Customer Support');
    expect(supportTransform.output).toContain('Thanks for raising this.');

    const memoriesResponse = await showcaseFetch('/api/memory', { method: 'GET' });
    const memories = await memoriesResponse.json();
    expect(memories.demo).toBe(true);
    expect(memories.data.length).toBeGreaterThanOrEqual(3);

    const billingResponse = await showcaseFetch('/api/billing/checkout', {
      method: 'POST',
      body: JSON.stringify({ tier: 'pro' }),
    });
    const billing = await billingResponse.json();
    expect(billing).toEqual(expect.objectContaining({
      demo: true,
      billing: 'simulated',
      externalAction: false,
    }));
    expect(billing).not.toHaveProperty('url');
    expect(networkFetch).not.toHaveBeenCalled();
  });
});
