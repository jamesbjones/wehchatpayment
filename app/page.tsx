import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';

type Service = { id: string; name: string; description: string | null; amount_cny: number };

async function getServices(): Promise<Service[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return [];
  const supabase = createClient(url, key);
  const { data } = await supabase.from('services').select('id,name,description,amount_cny').eq('active', true).order('created_at');
  return data ?? [];
}

export default async function HomePage() {
  const services = await getServices();
  return (
    <main>
      <nav className="nav wrap">
        <Link className="brand" href="/">WeChat<span>PAyble</span></Link>
        <div className="nav-actions"><a href="#classes">Classes</a><Link className="nav-login" href="/teacher">Teacher login ↗</Link></div>
      </nav>
      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="live-dot" /> ENGLISH THAT OPENS DOORS</div>
          <h1>Speak English<br />with <em>confidence.</em></h1>
          <p>Friendly, practical English lessons made around you. Choose your class, scan to pay with WeChat Pay, and get ready to speak.</p>
          <a className="button button-dark" href="#classes">Explore classes <span>↓</span></a>
          <div className="trust-note"><span className="check">✓</span> Secure payment powered by Stripe</div>
        </div>
        <div className="hero-art" aria-label="Illustration of a friendly English class">
          <div className="sun" />
          <div className="art-note note-top">你好! <span>→</span></div>
          <div className="book book-one" /><div className="book book-two" />
          <div className="person person-back"><div className="hair"/><div className="face"/><div className="body"/></div>
          <div className="person person-front"><div className="hair"/><div className="face"/><div className="body"/></div>
          <div className="art-note note-bottom"><strong>你的英语时间</strong><small>YOUR TIME TO SHINE</small></div>
          <div className="art-spark">✦</div>
        </div>
      </section>
      <section className="classes-section" id="classes">
        <div className="wrap">
          <div className="section-heading"><div><div className="eyebrow">FIND YOUR FLOW</div><h2>Classes for every conversation.</h2></div><p>Small steps, real progress.<br />Pick the way you like to learn.</p></div>
          {services.length ? <div className="class-grid">{services.map((service, i) => <article className="class-card" key={service.id}><div className={`class-icon icon-${i % 3}`}>{i % 3 === 0 ? '✳' : i % 3 === 1 ? '↗' : '◎'}</div><div className="class-tag">{i === 0 ? 'PERSONAL' : i === 1 ? 'LEARN TOGETHER' : 'SMALL GROUP'}</div><h3>{service.name}</h3><p>{service.description || 'A welcoming class focused on the English you want to use.'}</p><div className="card-bottom"><strong>¥{service.amount_cny}<small> CNY</small></strong><form action="/api/checkout" method="post"><input type="hidden" name="serviceId" value={service.id} /><button className="button button-lime" type="submit">Book a class <span>↗</span></button></form></div></article>)}</div> : <div className="empty-classes"><div className="empty-icon">✳</div><h3>New classes are on their way.</h3><p>Teachers can sign in to create a class, set a price in CNY, and share a secure payment QR code.</p><Link className="button button-dark" href="/teacher">Teacher sign in <span>↗</span></Link></div>}
          <div className="pay-note"><span>▦</span><div><strong>Easy WeChat Pay</strong><p>Scan the Stripe checkout QR code with WeChat to pay securely.</p></div><span className="note-arrow">↗</span></div>
        </div>
      </section>
      <footer className="footer wrap"><Link className="brand" href="/">WeChat<span>PAyble</span></Link><p>Learn a little. Say a lot.</p><span>© {new Date().getFullYear()} WeChatPAyble</span></footer>
    </main>
  );
}
