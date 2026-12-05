import { afterEach, describe, expect, it, vi } from 'vitest';
import { getSupabaseClient } from '../src/supabase';
afterEach(() => vi.unstubAllEnvs());
describe('fundação', () => {
  it('não conecta ao banco sem configuração', () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', '');
    expect(() => getSupabaseClient()).toThrow(/Configure o ambiente/);
  });
});
