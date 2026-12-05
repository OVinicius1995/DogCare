import { describe, expect, it } from 'vitest';
import { getSupabaseClient } from '../src/supabase';
describe('fundação', () => {
  it('não conecta ao banco sem configuração', () => {
    expect(() => getSupabaseClient()).toThrow(/Configure o ambiente/);
  });
});
