import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseClient } from './supabase';
import { normalizePhone, portalAccess, validPassword, validProfile } from './auth';

type Mode = 'login' | 'signup' | 'forgot' | 'recovery';
type Profile = {full_name: string; phone: string};
const field = 'w-full rounded-xl border border-teal-200 bg-white px-3 py-3 text-base';
const primary = 'w-full rounded-xl bg-petrol px-4 py-3 font-semibold text-white disabled:opacity-50';
const secondary = 'w-full rounded-xl border border-teal-300 bg-white px-4 py-3 font-semibold text-petrol';
function Auth({client}: {client: SupabaseClient}) {
  const [session, setSession] = useState<Session|null>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<Mode>('login');
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [name,setName] = useState('');
  const [phone,setPhone] = useState('');
  const [profile,setProfile] = useState<Profile|null>(null);
  const [admin,setAdmin] = useState(false);
  const [checked,setChecked] = useState(false);
  const [message,setMessage] = useState('');
  const [busy,setBusy] = useState(false);
  const [failed,setFailed] = useState(false);
  const [route,setRoute] = useState(location.pathname);
  const navigate = (path:string) => { history.replaceState(null,'',path); setRoute(path); };
  useEffect(() => {
    const {data:{subscription}} = client.auth.onAuthStateChange((event,s) => {
      setSession(s); setReady(true);
      if(event === 'PASSWORD_RECOVERY') setMode('recovery');
      if(event === 'SIGNED_OUT') {setMode('login'); setChecked(false); setProfile(null); setAdmin(false);}
    });
    const pop = () => setRoute(location.pathname);
    window.addEventListener('popstate',pop);
    return () => {subscription.unsubscribe(); window.removeEventListener('popstate',pop);};
  },[client]);
  const userId = session?.user.id;
  useEffect(() => {
    let active = true;
    if (!userId) return;
    setChecked(false); setFailed(false); setProfile(null); setAdmin(false);
    void (async () => {
      const {data:{user},error} = await client.auth.getUser();
      if (!active) return;
      if (error || !user || user.id !== userId || !user.email_confirmed_at) {setFailed(true); setChecked(true); return;}
      const [p,a] = await Promise.all([
        client.from('profiles').select('full_name,phone').eq('user_id',userId).maybeSingle(),
        client.from('admin_memberships').select('user_id').eq('user_id',userId).maybeSingle()
      ]);
      if (!active) return;
      if(p.error || a.error) setFailed(true);
      else {setProfile(p.data); setAdmin(!!a.data); setName(p.data?.full_name ?? user.user_metadata.full_name ?? ''); setPhone(p.data?.phone ?? '');}
      setChecked(true);
    })().catch(() => {if(active){setFailed(true);setChecked(true);}});
    return () => {active=false;};
  },[client,userId]);
  function changeMode(next:Mode) {setMode(next);setPassword('');setMessage('');}
  async function submit(e:FormEvent) {
    e.preventDefault(); setBusy(true);setMessage('');
    try {
      if ((mode==='signup'||mode==='recovery')&&!validPassword(password)) {setMessage('Use uma senha de 12 a 72 caracteres.');return;}
      if(mode==='login') {
        const {error}=await client.auth.signInWithPassword({email:email.trim(),password});
        if(error)setMessage('Não foi possível entrar. Confira seus dados e a confirmação do e-mail.');
      } else if(mode==='signup') {
        const {error}=await client.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:location.origin+'/',data:{full_name:name.trim()}}});
        setMessage(error?'Não foi possível concluir agora. Tente novamente mais tarde.':'Se o cadastro puder ser iniciado, confira sua caixa de e-mail e spam. Se já possui conta, use Entrar ou recuperar senha.');
      } else if(mode==='forgot') {
        const {error}=await client.auth.resetPasswordForEmail(email.trim(),{redirectTo:location.origin+'/'});
        setMessage(error?'Não foi possível processar a solicitação agora. Tente mais tarde.':'Se o e-mail estiver cadastrado, você receberá instruções.');
      } else {
        const {error}=await client.auth.updateUser({password});
        if(error)setMessage('Não foi possível redefinir a senha. Solicite um novo link.');
        else {await client.auth.signOut();changeMode('login');setMessage('Senha alterada. Entre novamente.');}
      }
    } catch {setMessage('Falha de conexão. Tente novamente.');}
    finally {setBusy(false);setPassword('');}
  }
  async function google() {
    setBusy(true);setMessage('');
    try {const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/'}});
      if(error)setMessage('Login Google indisponível no momento. Use e-mail e senha.');
    } catch {setMessage('Login Google indisponível no momento.');} finally {setBusy(false);}
  }
  async function confirm(e:FormEvent) {
    e.preventDefault(); if(!userId||!validProfile(name,phone)){setMessage('Informe nome e telefone válidos.');return;}
    setBusy(true);setMessage('');
    try {const {error}=await client.from('profiles').insert({user_id:userId,full_name:name.trim(),phone:normalizePhone(phone)});
      if(error)setMessage('Não foi possível salvar. Tente novamente.');
      else setProfile({full_name:name.trim(),phone:normalizePhone(phone)});
    } catch {setMessage('Falha de conexão.');}finally{setBusy(false);}
  }
  async function logout() {
    setBusy(true);
    try {const {error}=await client.auth.signOut();if(error)setMessage('Não foi possível sair. Tente novamente.');else{navigate('/');setMessage('');}}
    catch {setMessage('Falha de conexão.');}finally{setBusy(false);}
  }
  const notice = message && <p role="status" className="rounded-lg bg-teal-50 p-3 text-sm">{message}</p>;
  if (!ready) return <p role="status">Carregando...</p>;
  if (session && mode!=='recovery') {
    if(!checked) return <p role="status">Verificando acesso...</p>;
    if(failed) return <section className="space-y-4"><p role="alert">Não foi possível verificar seu acesso. Nenhum portal foi liberado.</p><button className={secondary} onClick={logout}>Sair</button>{notice}</section>;
    const portal=portalAccess(route,admin,!!profile);
    if(portal==='profile') return <form className="space-y-4" onSubmit={confirm}>
      <h2 className="text-2xl font-bold">Confirme seus dados</h2>
      <label className="block">Nome completo<input className={field} required maxLength={120} value={name} onChange={e=>setName(e.target.value)} autoComplete="name"/></label>
      <label className="block">E-mail confirmado<input className={field} readOnly value={session.user.email??''}/></label>
      <label className="block">Telefone<input className={field} required type="tel" value={phone} onChange={e=>setPhone(e.target.value)} autoComplete="tel"/></label>
      <button className={primary} disabled={busy}>Confirmar dados</button><button className={secondary} type="button" onClick={logout}>Sair</button>{notice}
    </form>;
    return <section className="space-y-4">
      <h2 className="text-2xl font-bold">{portal==='denied'?'Acesso não autorizado':portal==='admin'?'Portal administrativo':'Portal do tutor'}</h2>
      <p>{portal==='denied'?'Sua conta não tem permissão administrativa.':`Olá, ${profile?.full_name}. Seu acesso está confirmado.`}</p>
      {portal==='denied'&&<button className={secondary} onClick={()=>navigate('/tutor')}>Voltar ao portal do tutor</button>}
      <button className={secondary} disabled={busy} onClick={logout}>Sair</button>{notice}
    </section>;
  }
  return <form className="space-y-4" onSubmit={submit}>
    <h2 className="text-2xl font-bold">{{login:'Bem-vindo de volta',signup:'Crie sua conta',forgot:'Recuperar senha',recovery:'Definir nova senha'}[mode]}</h2>
    {mode==='signup'&&<label className="block">Nome completo<input className={field} required minLength={2} maxLength={120} value={name} onChange={e=>setName(e.target.value)} autoComplete="name"/></label>}
    {mode!=='recovery'&&<label className="block">E-mail<input className={field} required type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/>{mode==='signup'&&<small>Use seu melhor e-mail pessoal para receber confirmação, recuperação de senha e alertas.</small>}</label>}
    {mode!=='forgot'&&<label className="block">Senha<input className={field} required type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete={mode==='login'?'current-password':'new-password'}/>{mode!=='login'&&<small>Use pelo menos 12 caracteres.</small>}</label>}
    <button className={primary} disabled={busy}> {busy?'Aguarde...':{login:'Entrar',signup:'Criar conta',forgot:'Enviar instruções',recovery:'Salvar senha'}[mode]}</button>
    {notice}
    {mode==='login'&&<><button className={secondary} type="button" disabled={busy} onClick={google}>Continuar com Google</button><button type="button" className={secondary} onClick={()=>changeMode('forgot')}>Esqueci minha senha</button><button type="button" className={secondary} onClick={()=>changeMode('signup')}>Criar conta</button></>}
    {mode!=='login'&&mode!=='recovery'&&<button className={secondary} type="button" onClick={()=>changeMode('login')}>Voltar ao login</button>}
  </form>;
}
export function App() {
  const [client] = useState(()=>{try{return getSupabaseClient();}catch{return null;}});
  return <main className="mx-auto max-w-md px-5 py-10">
    <header className="mb-8"><div className="text-3xl font-bold text-petrol">DogCare</div><p className="mt-2">A segunda casa do seu pet.</p></header>
    <section className="rounded-2xl border border-teal-100 bg-white p-5 shadow-sm">{client?<Auth client={client}/>:<p role="alert">Ambiente de teste não configurado. Configure o Supabase para continuar.</p>}</section>
  </main>;
}
