'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';

type Service = { id: string; teacher_id: string; name: string; description: string | null; amount_cny: number; active: boolean };

export default function TeacherDashboard() {
  const supabase = createSupabaseBrowserClient();
  const router = useRouter();
  const [userId, setUserId] = useState('');
  const [services, setServices] = useState<Service[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [qr, setQr] = useState<{ id: string; url: string } | null>(null);

  async function load() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.replace('/teacher'); return; }
    setUserId(user.id);
    const { data, error } = await supabase.from('services').select('*').eq('teacher_id', user.id).order('created_at');
    if (error) setMessage(error.message); else setServices(data ?? []);
  }
  useEffect(() => { void load(); }, []);

  async function addService(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage('');
    const parsedAmount = Number(amount);
    if (!Number.isInteger(parsedAmount) || parsedAmount < 1 || parsedAmount > 1000000) { setMessage('Enter a whole-number price between ¥1 and ¥1,000,000.'); setBusy(false); return; }
    const { error } = await supabase.from('services').insert({ teacher_id: userId, name: name.trim(), description: description.trim(), amount_cny: parsedAmount });
    setBusy(false);
    if (error) setMessage(error.message); else { setName(''); setDescription(''); setAmount(''); setMessage('Class added.'); await load(); }
  }
  async function makeQr(serviceId: string) {
    setMessage(''); setQr(null);
    try {
      const response = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ serviceId }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || 'Could not create checkout.');
      setQr({ id: serviceId, url: body.url });
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not create checkout.'); }
  }
  async function signOut() { await supabase.auth.signOut(); router.push('/teacher'); }
  return <main className="dashboard-page"><nav className="nav wrap"><Link className="brand" href="/">WeChat<span>PAyble</span></Link><div className="nav-actions"><Link href="/">View storefront ↗</Link><button className="text-button" onClick={signOut}>Sign out</button></div></nav><div className="dashboard wrap"><div className="dashboard-title"><div><div className="eyebrow">YOUR TEACHER STUDIO</div><h1>Your classes, your way.</h1><p>Set a price in CNY and generate a one-time WeChat Pay checkout QR code.</p></div><span className="teacher-badge">✳ TEACHER</span></div><div className="dashboard-grid"><section className="panel add-panel"><div className="panel-label">CREATE A CLASS <span>01</span></div><h2>Add your offering</h2><form onSubmit={addService}><label>Class name<input required maxLength={80} value={name} onChange={e => setName(e.target.value)} placeholder="e.g. 1v1 English Class" /></label><label>Short description <span className="optional">OPTIONAL</span><textarea rows={3} maxLength={300} value={description} onChange={e => setDescription(e.target.value)} placeholder="What will students learn?" /></label><label>Price <span className="currency-label">CNY ¥</span><input type="number" min="1" max="1000000" step="1" required value={amount} onChange={e => setAmount(e.target.value)} placeholder="230" /></label><button className="button button-dark full-button" disabled={busy}>{busy ? 'Saving…' : 'Add class'} <span>＋</span></button></form>{message && <div className="status-message">{message}</div>}</section><section className="panel offers-panel"><div className="panel-label">YOUR OFFERINGS <span>02</span></div><h2>Ready to book</h2>{services.length ? <div className="offer-list">{services.map(service => <article className="offer-row" key={service.id}><div className="offer-mark">✳</div><div className="offer-details"><h3>{service.name}</h3><p>{service.description || 'English class'}</p><strong>¥{service.amount_cny} <small>CNY</small></strong></div><button className="button button-lime qr-button" onClick={() => makeQr(service.id)}>Create QR <span>↗</span></button></article>)}</div> : <div className="no-offers"><span>◌</span><p>Your classes will appear here. Add an offering to get started.</p><small>Suggested prices: 1v2 ¥115 · 1v1 ¥230 CNY</small></div>}{qr && <div className="qr-result"><div><h3>Scan to pay</h3><p>One-time checkout for this class. Expires according to Stripe Checkout settings.</p><a href={qr.url} target="_blank" rel="noreferrer">Open Stripe checkout ↗</a></div><QRCodeSVG value={qr.url} size={160} level="M" includeMargin /></div>}<div className="billing-note"><span>ⓘ</span><p>Stripe currently supports WeChat Pay as a one-time payment method, not recurring subscriptions. Set a price per lesson or package instead.</p></div></section></div></div></main>;
}
