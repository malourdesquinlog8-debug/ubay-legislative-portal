import { useState, useMemo, useEffect, useRef } from 'react';
import { Search, MapPin, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import PageBanner from '../components/PageBanner';

const CREAM = '#fefce8';
const NAVY = '#0f172a';
const GOLD = '#facc15';

const EVENT_COLORS = ['#14b8a6', '#e11d48', '#ea580c', '#0f172a', '#059669', '#7c3aed', '#b45309'];
const EVENT_ICONS = ['SB', 'EDU', 'PUB', 'SB', 'BUD', 'ENV', 'EVT'];

const EVENTS = [
  { id: 's1', title: 'Regular Session No. 58', date: '2026-12-02', location: 'Session Hall', time: '9:00 AM' },
  { id: 's2', title: 'Public Hearing: Annual Budget 2027', date: '2026-12-16', location: 'Session Hall', time: '9:00 AM' },
  { id: 's3', title: 'Committee on Appropriations Hearing', date: '2026-12-09', location: 'Conference Room', time: '2:00 PM' },
  { id: 's4', title: 'Youth Leadership Forum', date: '2026-12-12', location: 'Municipal Gym', time: '1:00 PM' },
  { id: 's5', title: 'Public Hearing: Tourism Ordinance', date: '2026-12-18', location: 'Session Hall', time: '9:00 AM' },
  { id: 's6', title: 'Committee on Environment Meeting', date: '2026-12-11', location: 'Conference Room', time: '10:00 AM' },
  { id: 's7', title: 'Barangay Road Naming Consultation', date: '2026-12-15', location: 'Session Hall', time: '2:00 PM' },
];

function newsIcon(title: string, category: string) {
  const t = (title + ' ' + category).toLowerCase();
  if (t.includes('tourism')) return 'TOUR';
  if (t.includes('waste') || t.includes('solid')) return 'WASTE';
  if (t.includes('road') || t.includes('barangay')) return 'ROAD';
  if (t.includes('holiday') || t.includes('closed') || t.includes('office')) return 'OFFICE';
  if (t.includes('budget')) return 'BUDGET';
  if (t.includes('youth') || t.includes('leadership')) return 'YOUTH';
  if (t.includes('hearing') || t.includes('public')) return 'HEARING';
  if (t.includes('session')) return 'SB';
  return 'NEWS';
}

function newsBg(title: string, category: string) {
  const t = (title + ' ' + category).toLowerCase();
  if (t.includes('tourism')) return 'linear-gradient(135deg,#06b6d4,#0e7490)';
  if (t.includes('waste') || t.includes('solid')) return 'linear-gradient(135deg,#22c55e,#15803d)';
  if (t.includes('road') || t.includes('barangay')) return 'linear-gradient(135deg,#f59e0b,#b45309)';
  if (t.includes('holiday') || t.includes('closed') || t.includes('office')) return 'linear-gradient(135deg,#1e293b,#0f172a)';
  if (t.includes('budget')) return 'linear-gradient(135deg,#f97316,#c2410c)';
  return 'linear-gradient(135deg,#1e3a8a,#0f172a)';
}

export default function News() {
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [visible, setVisible] = useState(6);
  const [expanded, setExpanded] = useState<string | null>(null);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef(0);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const lastTimeRef = useRef(0);
  const SPEED = 45;

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data } = await supabase.from('news').select('*').eq('is_published', true).order('event_date', { ascending: false });
      if (data) setNews(data);
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    let raf = 0;
    const tick = (t: number) => {
      const el = trackRef.current;
      if (el) {
        const dt = lastTimeRef.current ? (t - lastTimeRef.current) / 1000 : 0;
        lastTimeRef.current = t;
        if (!draggingRef.current) {
          offsetRef.current -= SPEED * dt;
        }
        const half = el.scrollWidth / 2;
        if (half > 0) {
          if (offsetRef.current <= -half) offsetRef.current += half;
          if (offsetRef.current > 0) offsetRef.current -= half;
        }
        el.style.transform = `translateX(${offsetRef.current}px)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // DESKTOP: hover ra. MOBILE: automatic bulge once naa sa center.
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        // Desktop - ayaw pag-auto bulge, tangtang tanan
        if (window.innerWidth > 640) {
          document.querySelectorAll('.v2-bulge-target').forEach((c: any) => c.classList.remove('v2-bulge-active'));
          return;
        }
        // Mobile ra - pangitaa ang pinaka-duol sa center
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
        if (best && bestDist < 220) best.classList.add('v2-bulge-active');
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    draggingRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = offsetRef.current;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    offsetRef.current = dragStartOffsetRef.current + (e.clientX - dragStartXRef.current);
  };
  const onPointerUp = () => {
    draggingRef.current = false;
  };

  const filtered = useMemo(() => {
    return news.filter((n: any) => {
      const cat = (n.category || 'News').toLowerCase();
      const catOk = filter === 'All' || cat === filter.toLowerCase();
      const q = searchTerm.toLowerCase();
      const searchOk = !q || (n.title || '').toLowerCase().includes(q) || (n.content || '').toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [news, filter, searchTerm]);

  const grouped = useMemo(() => {
    const groups: { label: string; items: any[] }[] = [];
    filtered.slice(0, visible).forEach((n: any) => {
      const d = n.event_date ? new Date(n.event_date) : new Date(n.created_at);
      const label = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      const g = groups.find(x => x.label === label);
      if (g) g.items.push(n); else groups.push({ label, items: [n] });
    });
    return groups;
  }, [filtered, visible]);

  const fmtDay = (n: any) => {
    const d = n.event_date ? new Date(n.event_date) : new Date(n.created_at);
    return { day: d.getDate(), mon: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase() };
  };

  const fmtEvent = (e: any) => {
    const d = new Date(e.date);
    return {
      day: d.getDate(),
      mon: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
      title: e.title,
      loc: e.location,
      time: e.time,
    };
  };

  const loopEvents = [...EVENTS, ...EVENTS];

  return (
    <div style={{ background: CREAM, minHeight: '100vh' }}>
      <style>{`
        .v2-bulge-target{transition:transform .35s ease, box-shadow .35s ease !important;}
        /* Desktop hover ra - dili auto */
        .news-card:hover{transform:scale(1.01) !important;}
        /* Mobile ra mo-auto bulge - naa sulod sa 640px */
        @media(max-width:640px){
          .v2-bulge-active{transform:scale(1.03) translateY(-4px) !important;box-shadow:0 18px 35px rgba(0,0,0,.15) !important;border-color:#facc15 !important;z-index:2;}
          .news-card{flex-direction:column !important;padding:0 !important;overflow:hidden !important;gap:0 !important;}
          .news-card-body{padding:16px !important;width:100% !important;box-sizing:border-box !important;}
          .news-thumb{width:100% !important;height:180px !important;border-radius:0 !important;order:-1 !important;}
          .news-date{position:absolute !important;top:12px !important;left:12px !important;background:rgba(255,255,255,.95) !important;z-index:2 !important;min-width:0 !important;padding:8px 12px !important;display:flex !important;gap:6px !important;align-items:baseline !important;}
          .news-date div{line-height:1 !important;}
        }
      `}</style>
      <PageBanner
        crumb="News & Events"
        title="News & Events"
        description="Stay updated on the latest announcements, activities, and public hearings of the Sangguniang Bayan of Ubay."
      />

      <div style={{ maxWidth: 1170, margin: '0 auto', padding: '28px 24px 40px' }}>

        <p style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, color: '#a16207', margin: 0 }}>MARK YOUR CALENDAR</p>
        <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 32, fontWeight: 700, color: NAVY, margin: '8px 0 20px' }}>Upcoming Events</h2>

        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={onPointerUp}
          style={{ overflow: 'hidden', paddingBottom: 8, cursor: 'grab', touchAction: 'pan-y', userSelect: 'none' }}>
          <div ref={trackRef} style={{ display: 'flex', width: 'max-content', willChange: 'transform' }}>
            {loopEvents.map((e: any, i: number) => {
              const ev = fmtEvent(e);
              const idx = i % EVENTS.length;
              return (
                <div key={e.id + '-' + i}
                  onDragStart={x => x.preventDefault()}
                  style={{ minWidth: 260, maxWidth: 260, marginRight: 16, background: '#fff', borderRadius: 14, overflow: 'hidden', border: '1px solid #e7e5e4', transition: 'transform .25s', cursor: 'grab', flexShrink: 0 }}
                  onMouseEnter={x => (x.currentTarget.style.transform = 'scale(1.03) translateY(-4px)')}
                  onMouseLeave={x => (x.currentTarget.style.transform = 'scale(1)')}>
                  <div style={{ height: 140, background: EVENT_COLORS[idx % EVENT_COLORS.length], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 900, color: '#ffffff', letterSpacing: 2 }}>
                    {EVENT_ICONS[idx % EVENT_ICONS.length]}
                  </div>
                  <div style={{ padding: 16 }}>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                      <div style={{ background: NAVY, color: '#fff', borderRadius: 10, padding: '8px 10px', textAlign: 'center', minWidth: 52, flexShrink: 0 }}>
                        <div style={{ color: GOLD, fontWeight: 900, fontSize: 20, lineHeight: 1 }}>{ev.day}</div>
                        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1 }}>{ev.mon}</div>
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <h3 style={{ fontFamily: 'Georgia, serif', fontSize: 17, fontWeight: 700, color: NAVY, margin: 0, lineHeight: 1.3 }}>{ev.title}</h3>
                        <p style={{ fontSize: 12, color: '#64748b', margin: '8px 0 0', display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={12} /> {ev.loc} &nbsp; <Clock size={12} /> {ev.time}</p>
                      </div>
                    </div>
                    <p style={{ fontSize: 13, fontWeight: 700, color: NAVY, margin: '14px 0 0' }}>Details →</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <p style={{ fontSize: 12, color: '#78716c', margin: '10px 0 36px' }}>Continuously scrolling — drag left or right, release to keep going.</p>

        <p style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, color: '#a16207', margin: 0 }}>TIMELINE</p>
        <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 32, fontWeight: 700, color: NAVY, margin: '8px 0 20px' }}>Latest News & Events</h2>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            {['All', 'News', 'Events'].map(f => (
              <button key={f} onClick={() => { setFilter(f); setVisible(6); }}
                style={{ border: '1px solid #e7e5e4', background: filter === f ? NAVY : '#fff', color: filter === f ? '#fff' : NAVY, padding: '8px 16px', borderRadius: 999, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                {f}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid #e7e5e4', borderRadius: 999, padding: '8px 16px', minWidth: 240 }}>
            <Search size={15} color="#94a3b8" />
            <input value={searchTerm} onChange={e => { setSearchTerm(e.target.value); setVisible(6); }} placeholder="Search..." style={{ border: 'none', outline: 'none', fontSize: 14, flex: 1, background: 'transparent' }} />
          </div>
        </div>

        {loading ? <p style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>Loading news...</p> : grouped.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, background: '#fff', borderRadius: 14, border: '1px solid #e7e5e4' }}>
            <p style={{ fontWeight: 800, color: NAVY, margin: 0 }}>No events found.</p>
            <p style={{ fontSize: 13, color: '#64748b' }}>Try adjusting your search or filter.</p>
          </div>
        ) : grouped.map(g => (
          <div key={g.label}>
            <h3 style={{ fontFamily: 'Georgia, serif', fontSize: 18, fontWeight: 700, color: NAVY, margin: '10px 0 14px' }}>{g.label}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 20 }}>
              {g.items.map((n: any) => {
                const d = fmtDay(n);
                const isNotice = (n.category || '').toLowerCase().includes('notice');
                const isOpen = expanded === String(n.id);
                return (
                  <div key={n.id} className="news-card v2-bulge-target" style={{ background: '#fff', border: '1px solid #e7e5e4', borderRadius: 14, padding: 18, display: 'flex', gap: 16, alignItems: 'flex-start', transition: 'transform .25s', position: 'relative' }}
                    onMouseEnter={x => (x.currentTarget.style.transform = 'scale(1.01)')}
                    onMouseLeave={x => (x.currentTarget.style.transform = 'scale(1)')}>
                    <div className="news-date" style={{ background: CREAM, borderRadius: 10, padding: '10px 12px', textAlign: 'center', minWidth: 56, flexShrink: 0 }}>
                      <div style={{ fontFamily: 'Georgia, serif', fontSize: 24, fontWeight: 800, color: NAVY, lineHeight: 1 }}>{d.day}</div>
                      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1, color: '#78716c' }}>{d.mon}</div>
                    </div>
                    <div className="news-card-body" style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ display: 'inline-block', fontSize: 11, fontWeight: 800, color: isNotice ? NAVY : '#fff', background: isNotice ? GOLD : NAVY, padding: '4px 10px', borderRadius: 999 }}>{isNotice ? 'Notice' : 'News'}</span>
                      <h4 style={{ fontFamily: 'Georgia, serif', fontSize: 18, fontWeight: 700, color: NAVY, margin: '8px 0 4px', lineHeight: 1.3 }}>{n.title}</h4>
                      <p style={{ fontSize: 14, color: '#57534e', margin: 0, lineHeight: 1.5 }}>
                        {isOpen ? (n.content || '') : ((n.content || '').slice(0, 140) + ((n.content || '').length > 140 ? '...' : ''))}
                      </p>
                      <button onClick={() => setExpanded(isOpen ? null : String(n.id))} style={{ border: 'none', background: 'none', fontSize: 13, fontWeight: 700, color: NAVY, cursor: 'pointer', padding: 0, marginTop: 10 }}>
                        {isOpen ? 'Read less ▴' : 'Read more ▾'}
                      </button>
                    </div>
                    {n.image_url ? (
                      <img src={n.image_url} alt="" className="news-thumb" style={{ width: 110, height: 110, objectFit: 'cover', borderRadius: 12, flexShrink: 0 }} />
                    ) : (
                      <div className="news-thumb" style={{ width: 110, height: 110, borderRadius: 12, flexShrink: 0, background: newsBg(n.title, n.category), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 900, color: '#ffffff', letterSpacing: 1, textAlign: 'center', padding: 8 }}>
                        {newsIcon(n.title, n.category)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {filtered.length > visible && (
          <div style={{ textAlign: 'center', margin: '10px 0 30px' }}>
            <button onClick={() => setVisible(v => v + 6)} style={{ background: '#fff', border: '1px solid ' + NAVY, color: NAVY, padding: '10px 22px', borderRadius: 999, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>Load more</button>
          </div>
        )}

        <div style={{ background: NAVY, borderRadius: 16, padding: '28px 30px', display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
          <div>
            <h3 style={{ fontFamily: 'Georgia, serif', fontSize: 24, fontWeight: 700, color: '#fff', margin: 0 }}>Need a document or have a concern?</h3>
            <p style={{ color: '#cbd5e1', fontSize: 14, margin: '6px 0 0' }}>Send a request to the Secretary to the Sanggunian.</p>
          </div>
          <a href="/contact" style={{ background: GOLD, color: NAVY, padding: '12px 22px', borderRadius: 999, fontSize: 14, fontWeight: 800, textDecoration: 'none' }}>Contact Us</a>
        </div>

      </div>
    </div>
  );
}