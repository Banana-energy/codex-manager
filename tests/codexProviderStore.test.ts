import { describe, expect, it } from 'vitest';

describe('Codex provider store contract', () => {
  it('uses openai as the explicit initial current provider', async () => {
    const { useCodexProviderStore } = await import('../src/stores/useCodexProviderStore');

    expect(useCodexProviderStore.getState().currentProviderId).toBe('openai');
  });
});
