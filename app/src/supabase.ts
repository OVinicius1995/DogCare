import {createClient} from '@supabase/supabase-js';
export function getSupabaseClient() {
  const url=import.meta.env.VITE_SUPABASE_URL;
  const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Configure o ambiente Supabase de teste antes de conectar.');
  return createClient(url, key, {auth: {flowType: 'pkce'}});
}
