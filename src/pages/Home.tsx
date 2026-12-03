import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

const HERO_IMAGES = [
  '/images/hero/sb-hall-1.jpg',
  '/images/hero/sb-hall-2.jpg',
  '/images/hero/sb-hall-3.jpg',
];

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setVisible(true);
      } else {
        setVisible(false);
        setDisplay(0);
      }
    }, { threshold: 0.3 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const start = performance.now();
    const duration = 1200;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(eased * value));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, value]);

  return <p ref={ref} style={{ fontSize: 36, fontWeight: 800, lineHeight: 1, marginTop: 8 }}>{display}</p>;
}

export default function Home() {
  const [legislations, setLegislations] = useState<any[]>([]);
  const [news, setNews] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [slide, setSlide] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.from('legislations').select('*').order('created_at', { ascending: false }).then(({ data }) => { if (data) setLegislations(data); });
    supabase.from('news').select('*').eq('is_published', true).order('created_at', { ascending: false }).then(({ data }) => { if (data) setNews(data); });
    supabase.from('sb_members').select('*').order('display_order', { ascending: true }).then(({ data }) => { if (data) setMembers(data); });
    fetch('/api/sessions').then(r => r.json()).then(d => { if (Array.isArray(d)) setSessions(d); }).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setInterval(() => setSlide(s => (s + 1) % HERO_IMAGES.length), 4000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        // DESKTOP: ayaw pag-bulge, hover ra. Mobile ra ang bulge.
        if (window.innerWidth > 640) {
          document.querySelectorAll('.v2-bulge-target').forEach((c: any) => c.classList.remove('v2-bulge-active'));
          return;
        }
        const center = window.innerHeight / 2;
        const cards = document.querySelectorAll('.v2-bulge-target');
        let best: any = null;
        let bestDist = Infinity;
        cards.forEach((c: any) => {
          const r = c.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) {
            const d = Math.abs((r.top + r.bottom) / 2 - center);
            if (d < bestDist) { bestDist = d; best = c; }
          }
        });
        cards.forEach((c: any) => c.classList.remove('v2-bulge-active'));
        if (best && bestDist < 180) best.classList.add('v2-bulge-active');
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, []);

  function initials(name: string) {
    return String(name || '').split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'H';
  }

  function parseDate(d: any): Date | null {
    if (!d) return null;
    const s = String(d).trim();
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) {
      const tm = s.match(/T(\d{2}):(\d{2})/);
      return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), tm ? Number(tm[1]) : 9, tm ? Number(tm[2]) : 0);
    }
    const dt = new Date(s);
    return isNaN(dt.getTime()) ? null : dt;
  }

  function shortDate(d: any) {
    const dt = parseDate(d);
    if (!dt) return '';
    return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const upcoming = sessions.filter((s) => { const d = parseDate(s.session_date); return d && d >= today; }).sort((a, b) => (parseDate(a.session_date)?.getTime() || 0) - (parseDate(b.session_date)?.getTime() || 0));
  const next = upcoming[0];
  const nextDate = next ? parseDate(next.session_date) : null;

  const onSearch = (e: any) => {
    e.preventDefault();
    navigate(`/ordinances?search=${encodeURIComponent(q)}`);
  };

  function getTypeText(l: any) {
    return String(l.type || l.legislation_type || l.category || '').toLowerCase();
  }
  const ordinanceCount = legislations.filter((l: any) => getTypeText(l).includes('ord')).length;
  const resolutionCount = legislations.filter((l: any) => getTypeText(l).includes('res') || getTypeText(l).includes('reso')).length;

  return (
    <div style={{ background: '#fefce8', fontFamily: 'Inter, system-ui, sans-serif', color: '#0f172a' }}>
      <style>{`
        .v2-wrap{max-width:1170px;margin:0 auto;padding-left:1rem;padding-right:1rem;width:100%;box-sizing:border-box}
        @media(min-width:640px){.v2-wrap{padding-left:1.5rem;padding-right:1.5rem}}
        @media(min-width:1024px){.v2-wrap{padding-left:2rem;padding-right:2rem}}
        .v2-hero{position:relative;background:#0f172a;color:#fff;overflow:hidden}
        .v2-slide{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.2s ease}
        .v2-slide.active{opacity:.95;animation:v2zoom 5s ease-out forwards}
        @keyframes v2zoom{from{transform:scale(1)}to{transform:scale(1.12)}}
        .v2-hero-overlay{position:absolute;inset:0;background:linear-gradient(90deg, rgba(15,23,42,.45) 0%, rgba(15,23,42,.25) 55%, rgba(15,23,42,.10) 100%)}
        .v2-hero-inner{position:relative;padding:70px 0 110px}
        .v2-hero h2{font-family:Georgia,serif;font-size:56px;line-height:1.05}
        .v2-hero h2 span{color:#facc15}
        .v2-hero p{color:#e2e8f0;margin-top:14px;max-width:640px;font-size:16px;line-height:1.5}
        .v2-search{margin-top:28px;background:#fff;border-radius:999px;padding:6px 6px 6px 18px;display:flex;align-items:center;max-width:620px;box-shadow:0 10px 30px rgba(0,0,0,.25)}
        .v2-search input{flex:1;border:none;outline:none;font-size:14px;color:#0f172a}
        .v2-search button{background:#facc15;color:#0f172a;border:none;padding:10px 22px;border-radius:999px;font-weight:800;cursor:pointer}
        .v2-try{font-size:13px;color:#e2e8f0;margin-top:10px}
        .v2-dots{display:flex;gap:8px;margin-top:22px}
        .v2-dot{width:28px;height:4px;border-radius:999px;background:rgba(255,255,255,.35);border:none;cursor:pointer;padding:0}
        .v2-dot.active{background:#facc15}
        .v2-next{margin-top:-56px;position:relative;z-index:10}
        .v2-next-card{background:#fff;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.12);padding:18px 20px;display:flex;align-items:center;gap:16px;justify-content:space-between;flex-wrap:wrap}
        .v2-datebox{background:#0f172a;color:#fff;border-radius:12px;padding:12px 16px;text-align:center;min-width:72px}
        .v2-datebox b{font-size:26px;color:#facc15;display:block;line-height:1}
        .v2-datebox span{font-size:11px;letter-spacing:.2em;font-weight:800}
        .v2-pill{background:#0f172a;color:#fff;font-size:11px;font-weight:800;padding:4px 10px;border-radius:999px}
        .v2-card{background:#fff;border:1px solid #eee6c8;border-radius:14px;padding:22px;box-shadow:0 2px 10px rgba(0,0,0,.04)}
        .v2-glance{transition:transform .25s ease, box-shadow .25s ease;cursor:pointer}
        .v2-glance:hover{transform:scale(1.06) translateY(-6px);box-shadow:0 18px 35px rgba(0,0,0,.16);border-color:#facc15}
        .v2-bulge-target{transition:transform .35s ease, box-shadow .35s ease !important;}
        @media(max-width:640px){
          .v2-bulge-active{transform:scale(1.06) translateY(-6px) !important;box-shadow:0 18px 35px rgba(0,0,0,.18) !important;border-color:#facc15 !important;z-index:2;}
        }
        .v2-member-card{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:22px;text-align:center;box-shadow:0 2px 10px rgba(0,0,0,.04)}
        .v2-member-avatar{width:120px;height:120px;border-radius:999px;background:#fff;color:#0f172a;border:3px solid #facc15;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:30px;margin:0 auto;overflow:hidden}
        .v2-member-avatar img{width:100% !important;height:100% !important;object-fit:cover !important;object-position:center top !important;transform:none !important;background:#fff !important;border-radius:999px !important;}
        .v2-committee{background:#0f172a;color:#facc15;font-size:11px;font-weight:700;padding:5px 10px;border-radius:999px;display:inline-block}
        .v2-yellow{background:#facc15;border-radius:14px;padding:28px;display:flex;justify-content:space-between;gap:20px;align-items:center;flex-wrap:wrap}
        .v2-yellow-bulge{transition:transform .25s ease, box-shadow .25s ease;cursor:pointer}
        .v2-yellow-bulge:hover{transform:scale(1.03) translateY(-4px);box-shadow:0 18px 35px rgba(0,0,0,.20)}
        .v2-legis-row{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;padding:18px 0;border-bottom:1px solid #f1e8c8;transition:background .25s ease}
        .v2-legis-row:hover{background:#fffbeb}
        .v2-legis-row:last-child{border-bottom:none}
        .v2-type-res{background:#0f172a;color:#facc15;font-size:11px;font-weight:800;padding:4px 10px;border-radius:999px;display:inline-block}
        .v2-type-ord{background:#fef3c7;color:#92400e;font-size:11px;font-weight:800;padding:4px 10px;border-radius:999px;display:inline-block}
        .v2-view{background:#0f172a;color:#fff;padding:8px 16px;border-radius:999px;font-weight:800;font-size:13px;white-space:nowrap}
        .v2-link-hover{transition:transform .25s ease, background .25s ease, color .25s ease, box-shadow .25s ease;display:inline-block}
        .v2-link-hover:hover{transform:scale(1.08) translateY(-2px);background:#facc15 !important;color:#0f172a !important;box-shadow:0 10px 20px rgba(0,0,0,.20)}
        .v2-text-link{transition:transform .25s ease, color .25s ease;display:inline-block}
        .v2-text-link:hover{transform:translateX(4px) scale(1.05);color:#0f172a !important;text-decoration:underline}
        .v2-members-section{position:relative;z-index:1;clear:both;margin-top:48px}
        @media(max-width:768px){
          .v2-wrap{padding-left:16px !important;padding-right:16px !important;box-sizing:border-box !important;}
          .v2-hero-inner{padding:44px 16px 90px !important;box-sizing:border-box !important;}
          .v2-hero h2{font-size:32px !important;line-height:1.15 !important;overflow-wrap:break-word !important;word-break:break-word !important;max-width:100% !important;}
          .v2-hero p{font-size:14px !important;line-height:1.5 !important;max-width:100% !important;overflow-wrap:break-word !important;}
          .v2-search{max-width:100% !important;box-sizing:border-box !important;}
          .v2-search input{min-width:0 !important;}
          .v2-legis-row{flex-direction:column}
        }
        /* ===== HOME MOBILE FIX ===== */
        @media(max-width:900px){
          .home-grid{grid-template-columns:1fr 1fr !important;}
          .home-grid-news{grid-template-columns:1fr !important;}
          .home-grid-stats{grid-template-columns:1fr 1fr !important;gap:10px !important;}
          .home-grid-stats .v2-card{padding:14px 8px !important;}
        }
        @media(max-width:520px){
          .home-grid{grid-template-columns:1fr !important;}
          .home-grid-stats{grid-template-columns:1fr 1fr !important;}
          .home-grid-news img{height:200px !important;object-fit:cover !important;}
          .home-grid h3,.home-grid p{display:-webkit-box !important;-webkit-line-clamp:3 !important;-webkit-box-orient:vertical !important;overflow:hidden !important;}
        }
      `}</style>

      <section className="v2-hero">
        {HERO_IMAGES.map((src, i) => (
          <img key={src} src={src} alt="" className={`v2-slide ${i === slide ? 'active' : ''}`} onError={(e) => { (e.target as any).style.display = 'none'; }} />
        ))}
        <div className="v2-hero-overlay" />
        <div className="v2-wrap v2-hero-inner">
          <h2>Legislative Transparency<br /><span>at Your Fingertips</span></h2>
          <p>Follow ordinances, resolutions, sessions, and public notices from the Sangguniang Bayan of Ubay — clear, open, and easy to find.</p>
          <form className="v2-search" onSubmit={onSearch}>
            <span style={{ marginRight: 8 }}>🔍</span>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search ordinances, resolutions..." />
            <button type="submit">Search</button>
          </form>
          <p className="v2-try">Try: “plastics”, “Wi-Fi”, or “2025-211”</p>
          <div className="v2-dots">
            {HERO_IMAGES.map((_, i) => (
              <button key={i} className={`v2-dot ${i === slide ? 'active' : ''}`} onClick={() => setSlide(i)} aria-label={`Slide ${i + 1}`} />
            ))}
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 120,
            pointerEvents: 'none',
            background: 'linear-gradient(to bottom, rgba(254,252,232,0) 0%, rgba(254,252,232,1) 100%)'
          }}
        />
      </section>

      <div className="v2-wrap v2-next">
        <div className="v2-next-card v2-glance">
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div className="v2-datebox">
              <b>{nextDate ? String(nextDate.getDate()).padStart(2, '0') : '02'}</b>
              <span>{nextDate ? nextDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase() : 'DEC'}</span>
            </div>
            <div>
              <span className="v2-pill">Next Session</span>
              <h3 style={{ fontFamily: 'Georgia,serif', fontSize: 22, marginTop: 8 }}>{next ? next.title || 'Regular Session' : 'Regular Session No. 58'}</h3>
              <p style={{ color: '#64748b', fontSize: 13, marginTop: 2 }}>📍 Session Hall, Municipal Hall of Ubay &nbsp;·&nbsp; 🕐 9:00 AM</p>
            </div>
          </div>
          <Link to="/sessions" className="v2-link-hover" style={{ background: '#0f172a', color: '#facc15', padding: '10px 18px', borderRadius: 999, fontWeight: 800, fontSize: 14 }}>View Agenda</Link>
        </div>
      </div>

      <div className="v2-wrap">
        <div className="v2-members-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ color: '#a16207', fontWeight: 800, fontSize: 12, letterSpacing: '.2em' }}>MEET YOUR LEADERS</p>
              <h2 style={{ fontFamily: 'Georgia,serif', fontSize: 28, marginTop: 6 }}>SB Members</h2>
            </div>
            <Link to="/members" className="v2-text-link" style={{ fontWeight: 700, fontSize: 14, color: '#a16207' }}>View all members →</Link>
          </div>
          <div className="home-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginTop: 16 }}>
            {members.slice(0, 4).map((m: any) => {
              const photo = m.photo_url || m.photo || '';
              const isViceMayor = Number(m.display_order) === 1;
              const subtitle = m.position || (isViceMayor ? 'Vice Mayor / Presiding Officer' : 'SB Member');
              const committeeLabel = isViceMayor ? 'Presiding Officer' : (m.committee || m.committee_chairmanship || 'SB Member');
              return (
                <div key={m.id} className="v2-member-card v2-glance v2-bulge-target" style={{ textAlign: 'center' }}>
                  <div className="v2-member-avatar">
                    {photo ? <img src={photo} alt={m.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', transform: 'none', background: '#fff', borderRadius: 999 }} /> : initials(m.name)}
                  </div>
                  <h3 style={{ fontFamily: 'Inter, system-ui, sans-serif', fontSize: 15, fontWeight: 700, marginTop: 14, lineHeight: 1.3, color: '#0f172a' }}>{m.name}</h3>
                  <p style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>{subtitle}</p>
                  <span className="v2-committee" style={{ marginTop: 12 }}>{committeeLabel}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ textAlign: 'center', padding: '56px 0 0' }}>
          <p style={{ color: '#a16207', fontWeight: 800, fontSize: 12, letterSpacing: '.25em' }}>AT A GLANCE</p>
          <h2 style={{ fontFamily: 'Georgia,serif', fontSize: 36, fontWeight: 800, marginTop: 10, color: '#0f172a' }}>Work of the Sanggunian, in numbers</h2>
        </div>
        <div className="home-grid home-grid-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginTop: 24 }}>
          <div className="v2-card v2-glance" style={{ textAlign: 'center', padding: '24px 16px' }}>
            <p style={{ fontSize: 22 }}>📄</p>
            <AnimatedNumber value={ordinanceCount} />
            <p style={{ color: '#64748b', fontSize: 12, fontWeight: 700, letterSpacing: '.08em', marginTop: 8 }}>ORDINANCES PASSED</p>
          </div>
          <div className="v2-card v2-glance" style={{ textAlign: 'center', padding: '24px 16px' }}>
            <p style={{ fontSize: 22 }}>📜</p>
            <AnimatedNumber value={resolutionCount} />
            <p style={{ color: '#64748b', fontSize: 12, fontWeight: 700, letterSpacing: '.08em', marginTop: 8 }}>RESOLUTIONS ADOPTED</p>
          </div>
          <div className="v2-card v2-glance" style={{ textAlign: 'center', padding: '24px 16px' }}>
            <p style={{ fontSize: 22 }}>📅</p>
            <AnimatedNumber value={sessions.length} />
            <p style={{ color: '#64748b', fontSize: 12, fontWeight: 700, letterSpacing: '.08em', marginTop: 8 }}>SESSIONS THIS TERM</p>
          </div>
          <div className="v2-card v2-glance" style={{ textAlign: 'center', padding: '24px 16px' }}>
            <p style={{ fontSize: 22 }}>👥</p>
            <AnimatedNumber value={members.length} />
            <p style={{ color: '#64748b', fontSize: 12, fontWeight: 700, letterSpacing: '.08em', marginTop: 8 }}>SB MEMBERS</p>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 48 }}>
          <div>
            <p style={{ color: '#a16207', fontWeight: 800, fontSize: 12, letterSpacing: '.2em' }}>RECENTLY PASSED</p>
            <h2 style={{ fontFamily: 'Georgia,serif', fontSize: 28, marginTop: 6 }}>Latest Legislation</h2>
          </div>
          <Link to="/ordinances" className="v2-text-link" style={{ fontWeight: 700, fontSize: 14, color: '#a16207' }}>View all →</Link>
        </div>

        <div className="v2-card" style={{ marginTop: 16, padding: '8px 22px' }}>
          {legislations.length === 0 && (
            <p style={{ color: '#64748b', fontSize: 14, padding: '18px 0', textAlign: 'center' }}>No legislations found yet.</p>
          )}
          {legislations.slice(0, 4).map((l: any) => {
            const isRes = String(l.type || l.legislation_type || '').toLowerCase().includes('res');
            const num = l.ordinance_no || l.number || '';
            return (
              <div key={l.id} className="v2-legis-row">
                <div>
                  <span className={isRes ? 'v2-type-res' : 'v2-type-ord'}>{String(l.type || l.legislation_type || 'Legislation').toUpperCase()}</span>
                  <h3 style={{ marginTop: 10, fontSize: 16, lineHeight: 1.4 }}>{l.title}</h3>
                  <p style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>
                    {num ? `${l.type || l.legislation_type || ''} No. ${num} · ` : ''}{l.author || ''}{l.date_approved ? ` · Approved ${l.date_approved}` : ''}{l.classification ? ` · ${l.classification}` : ''}
                  </p>
                </div>
                <Link to="/ordinances" className="v2-view v2-link-hover">View</Link>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 48 }}>
          <p style={{ color: '#a16207', fontWeight: 800, fontSize: 12, letterSpacing: '.2em' }}>FROM THE SANGGUNIAN</p>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontFamily: 'Georgia,serif', fontSize: 28, marginTop: 6 }}>News & Events</h2>
            <Link to="/news" className="v2-text-link" style={{ fontWeight: 700, fontSize: 14, color: '#a16207' }}>View all news →</Link>
          </div>
        </div>
        <div className="home-grid home-grid-news" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 16, marginTop: 16 }}>
          {news.length === 0 && (
            <p style={{ color: '#64748b', fontSize: 14, padding: '18px 0' }}>No news yet. Add one from Admin → News & Events, check Publish immediately.</p>
          )}
          {news.slice(0, 2).map((n: any) => (
            <div key={n.id} className="v2-card v2-glance v2-bulge-target">
              {n.image_url && <img src={n.image_url} alt={n.title} style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 10, marginBottom: 12 }} />}
              <span style={{ background: '#0f172a', color: '#facc15', fontSize: 11, fontWeight: 800, padding: '5px 10px', borderRadius: 999 }}>{(n.category || 'PUBLIC NOTICE').toUpperCase()}</span>
              <h3 style={{ marginTop: 14, fontSize: 18 }}>{n.title}</h3>
              <p style={{ color: '#64748b', fontSize: 14, marginTop: 8 }}>{String(n.content || '').slice(0, 180)}{String(n.content || '').length > 180 ? '...' : ''}</p>
              <p style={{ color: '#64748b', fontSize: 13, marginTop: 14 }}>{shortDate(n.event_date || n.created_at)} · {n.author || 'Sangguniang Bayan'}</p>
            </div>
          ))}
        </div>

        <div className="v2-yellow v2-yellow-bulge" style={{ margin: '40px 0 60px' }}>
          <div>
            <h2 style={{ fontFamily: 'Georgia,serif', fontSize: 24 }}>Your voice matters</h2>
            <p style={{ color: '#422006', fontSize: 14, marginTop: 8, maxWidth: 640 }}>Share a concern, ask about a measure, or request information from the Sangguniang Bayan. We will help point you to the right office or record.</p>
          </div>
          <Link to="/contact" className="v2-link-hover" style={{ background: '#0f172a', color: '#fff', padding: '12px 20px', borderRadius: 999, fontWeight: 800, fontSize: 14 }}>Contact Us</Link>
        </div>
      </div>
    </div>
  );
}