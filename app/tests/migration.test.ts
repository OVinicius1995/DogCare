import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { describe, expect, it } from 'vitest';

describe('migração inicial PostgreSQL isolada', () => {
  it('cria versão e impede acesso de anon e authenticated', async () => {
    const db = new PGlite();
    try {
      await db.exec('create role anon; create role authenticated;');
      await db.exec(readFileSync(new URL('../../supabase/migrations/202612050001_foundation.sql', import.meta.url), 'utf8'));
      const version = await db.query('select version from dogcare_internal.schema_version');
      expect(version.rows).toEqual([{ version: 1 }]);
      for (const role of ['anon', 'authenticated']) {
        await db.exec('set role ' + role);
        await expect(db.query('select * from dogcare_internal.schema_version')).rejects.toThrow(/permission denied/);
        await db.exec('reset role');
      }
    } finally { await db.close(); }
  }, 30000);
});
