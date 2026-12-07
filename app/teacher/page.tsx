'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';

export default function TeacherLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    const { error: authError } = await createSupabaseBrowserClient().auth.signInWithPassword({ email, password });
    setBusy(false);
    if (authError) setError(authError.message); else router.push('/teacher/dashboard');
  }
  return <main className="login-page"><Link className="brand" href="/">WeChat<span>PAyble</span></Link><section className="login-card"><div className="eyebrow">TEACHER STUDIO</div><h1>Welcome back.</h1><p>Sign in to manage your classes and payment QR codes.</p><form onSubmit={submit}><label>Email address<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password" /></label>{error && <div className="error-message">{error}</div>}<button className="button button-dark full-button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <span>↗</span></button></form><div className="login-help">Teacher account setup is managed by your site administrator. <Link href="/">Back to classes</Link></div></section><div className="login-foot">Secure teacher access · Payments processed by Stripe</div></main>;
}
