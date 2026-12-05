import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {expect,it} from 'vitest';
import {portalAccess,validProfile,validPassword} from '../src/auth';
it('blocks direct admin route and incomplete profiles',()=>{
  expect(portalAccess('/admin',false,true)).toBe('denied');
  expect(portalAccess('/admin',true,true)).toBe('admin');
  expect(portalAccess('/admin',true,false)).toBe('profile');
  expect(validProfile('Tutor fictício','(31) 99999-0000')).toBe(true);
  expect(validProfile('T','123')).toBe(false);
  expect(validPassword('123456')).toBe(false);
});
it('enforces ownership and prevents self-promotion in PostgreSQL',async()=>{
  const db=new PGlite();
  const a='00000000-0000-4000-8000-000000000001';
  const b='00000000-0000-4000-8000-000000000002';
  try {
    await db.exec(`create role anon; create role authenticated; create schema auth;
      create table auth.users(id uuid primary key);
      insert into auth.users values ('${a}'),('${b}');
      create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
      grant usage on schema auth to authenticated;`);
    await db.exec(readFileSync(new URL('../../supabase/migrations/202612050002_auth.sql',import.meta.url),'utf8'));
    await db.exec(`insert into public.admin_memberships values ('${b}'); set role authenticated; set request.jwt.claim.sub='${a}';`);
    await db.exec(`insert into public.profiles(user_id,full_name,phone) values ('${a}','Tutor fictício','31999990000');`);
    await expect(db.exec(`insert into public.profiles(user_id,full_name,phone) values ('${b}','Outro tutor','31999990001')`)).rejects.toThrow();
    await expect(db.exec(`insert into public.admin_memberships values ('${a}')`)).rejects.toThrow(/permission denied/);
    expect((await db.query('select * from public.admin_memberships')).rows).toEqual([]);
    await db.exec(`set request.jwt.claim.sub='${b}';`);
    expect((await db.query('select * from public.profiles')).rows).toEqual([]);
    expect((await db.query('select * from public.admin_memberships')).rows).toHaveLength(1);
    await db.exec('reset role; set role anon');
    await expect(db.query('select * from public.profiles')).rejects.toThrow(/permission denied/);
  } finally {await db.close();}
},30000);
