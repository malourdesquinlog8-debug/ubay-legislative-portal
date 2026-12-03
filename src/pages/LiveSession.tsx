import { useState, useMemo, useEffect, useRef } from 'react';
import { Search, MapPin, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import PageBanner from '../components/PageBanner';

const CREAM = '#fefce8';
const NAVY = '#0f172a';
const GOLD = '#facc15';

type Session = {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  type: string;
  committee?: string;
  status?: string;
  agenda?: string[];
  video_url?: string;
};

const TYPE_COLOR: Record<string, string> = {
  'Regular Session': '#facc15',
  'Committee Hearing': '#14b8a6',
  'Meeting': '#22c55e',
  'Public Hearing': '#8b5cf6',
  'Special Session': '#e11d48',
};

function parseDate(s: string) {
  if (!s) return new Date();
  const [y, m, d] = s.slice(0, 10).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function formatTimeFromISO(iso: string) {
  const t = iso.slice(11, 16);
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${String(m).padStart(2, '0')} ${ampm}`;
}

export default function SessionCalendar() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewDate, setViewDate] = useState(() => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), 1); });
  const [selectedDate, setSelectedDate] = useState(() => {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  });
  const [showAgenda, setShowAgenda] = useState(true);

  // FIX: SUPABASE DIRETSO, DILI NA /api/sessions
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('sessions')
          .select('*')
          .order('session_date', { ascending: true });
        if (error) throw error;
        const rows = Array.isArray(data) ? data : [];
        const mapped: Session[] = rows.map((r: any) => {
          const iso = r.session_date || '';
          const rawDesc: string = r.description || r.agenda || '';
          return {
            id: String(r.id),
            title: (r.title || '').trim() || r.type || 'Session',
            date: iso.slice(0, 10),
            time: formatTimeFromISO(iso),
            location: r.location || 'Session Hall, Municipal Hall of Ubay',
            type: r.type || 'Regular Session',
            committee: r.committee || '',
            status: r.status || 'Scheduled',
            agenda: rawDesc ? rawDesc.split('\n').map((x: string) => x.trim()).filter(Boolean) : [],
            video_url: r.video_url || '',
          };
        });
        setSessions(mapped);
      } catch (e: any) {
        console.error('Load sessions error:', e?.message || e);
        setSessions([]);
      }
      setLoading(false);
    })();
  }, []);

  const selectedSessions = useMemo(() => sessions.filter(s => s.date === selectedDate), [sessions, selectedDate]);
  const selected = selectedSessions[0];

  const todayStr = useMemo(() => {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  }, []);

  const upcoming = useMemo(() => {
    return [...sessions]
      .filter(s => s.date >= todayStr && (s.status || '').toLowerCase() !== 'ended')
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [sessions, todayStr]);

  const cells = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const arr: (string | null)[] = [];
    for (let i = 0; i < firstDay; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) arr.push(`${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    return arr;
  }, [viewDate]);

  const monthLabel = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const selectedLabel = parseDate(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  const goMonth = (dir: number) => setViewDate(v => new Date(v.getFullYear(), v.getMonth() + dir, 1));
  const goToday = () => {
    const t = new Date();
    setViewDate(new Date(t.getFullYear(), t.getMonth(), 1));
    setSelectedDate(`${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`);
  };

  const isPast = (s: Session) => (s.status || '').toLowerCase() === 'ended' || s.date < todayStr;
  const isLive = (s: Session) => (s.status || '').toLowerCase() === 'live';

  return (
    <div style={{ background: CREAM, minHeight: '100vh' }}>
      <PageBanner crumb="Session Calendar" title="Session Calendar" description="View the schedule of regular sessions, committee hearings, and public hearings of the Sangguniang Bayan of Ubay." />

      <div className="session-layout" style={{ maxWidth: 1170, margin: '0 auto', padding: '28px 24px 40px', display: 'grid', gridTemplateColumns: '1fr 360px', gap: 20, alignItems: 'start' }}>
        <style>{`
          @media (max-width: 900px) { .session-layout { grid-template-columns: 1fr !important; } }
          .cal-dot{ display:none; }
          @media (max-width: 640px) {
            .session-layout{ padding:16px 12px 28px !important; gap:14px !important; }
            .cal-cell{
              min-height:52px !important;
              height:52px !important;
              padding:4px 2px 6px !important;
              display:flex !important;
              flex-direction:column !important;
              align-items:center !important;
              justify-content:flex-start !important;
            }
            .cal-cell-empty{ min-height:52px !important; height:52px !important; }
            .cal-pill{ display:none !important; }
            .cal-dot{
              display:block !important;
              width:6px !important;
              height:6px !important;
              border-radius:999px !important;
              background:${GOLD} !important;
              margin-top:3px !important;
              flex-shrink:0 !important;
            }
            .cal-day-num{ width:24px !important; height:24px !important; font-size:12px !important; }
            .cal-weekday{ padding:8px 2px !important; font-size:10px !important; }
          }
        `}</style>

        <div style={{ background: '#fff', borderRadius: 16, overflow: 'hidden', border: '1px solid #e7e5e4', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ background: NAVY, color: '#fff', padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 20, fontWeight: 700, margin: 0 }}>{monthLabel}</h2>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <button onClick={() => goMonth(-1)} style={{ width: 28, height: 28, borderRadius: 999, background: GOLD, color: NAVY, border: 'none', fontWeight: 900, cursor: 'pointer' }}>‹</button>
              <button onClick={goToday} style={{ background: GOLD, color: NAVY, border: 'none', padding: '6px 12px', borderRadius: 999, fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>Today</button>
              <button onClick={() => goMonth(1)} style={{ width: 28, height: 28, borderRadius: 999, background: GOLD, color: NAVY, border: 'none', fontWeight: 900, cursor: 'pointer' }}>›</button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '1px solid #f5f5f4', background: '#fafaf9' }}>
            {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => (
              <div key={d} className="cal-weekday" style={{ padding: '10px 8px', textAlign: 'center', fontSize: 11, fontWeight: 800, letterSpacing: 1, color: '#78716c' }}>{d}</div>
            ))}
          </div>

          {loading ? <p style={{ padding: 24, textAlign: 'center', color: '#78716c' }}>Loading sessions...</p> : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
              {cells.map((dateStr, i) => {
                if (!dateStr) return <div key={'empty-' + i} className="cal-cell-empty" style={{ minHeight: 92, borderBottom: '1px solid #f5f5f4', borderRight: '1px solid #f5f5f4' }} />;
                const daySessions = sessions.filter(s => s.date === dateStr);
                const dayNum = parseDate(dateStr).getDate();
                const isSelected = dateStr === selectedDate;
                return (
                  <button key={dateStr} onClick={() => setSelectedDate(dateStr)} className="cal-cell" style={{ minHeight: 92, padding: '8px 6px', textAlign: 'left', background: isSelected ? '#fef9c3' : '#fff', border: 'none', borderBottom: '1px solid #f5f5f4', borderRight: '1px solid #f5f5f4', cursor: 'pointer', verticalAlign: 'top' }}>
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                      <span className="cal-day-num" style={{ width: 26, height: 26, borderRadius: 999, background: isSelected ? NAVY : 'transparent', color: isSelected ? '#fff' : NAVY, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800 }}>{dayNum}</span>
                    </div>
                    <div className="cal-pill" style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {daySessions.slice(0, 2).map(s => (
                        <span key={s.id} style={{ background: TYPE_COLOR[s.type] || NAVY, color: s.type === 'Regular Session' ? NAVY : '#fff', fontSize: 10, fontWeight: 700, padding: '3px 6px', borderRadius: 999, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block', textAlign: 'center' }}>
                          {s.type === 'Regular Session' ? (s.title || 'Regular Session') : s.type}
                        </span>
                      ))}
                    </div>
                    {daySessions.length > 0 && <span className="cal-dot" />}
                  </button>
                );
              })}
            </div>
          )}

          <div style={{ padding: '12px 16px', display: 'flex', flexWrap: 'wrap', gap: 16 }}>
            {Object.entries(TYPE_COLOR).map(([label, color]) => (
              <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, color: '#57534e' }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: color, display: 'inline-block' }} /> {label}
              </span>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e7e5e4', padding: 20 }}>
            <p style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1, color: '#78716c', margin: 0 }}>Selected Day</p>
            <p style={{ fontSize: 13, color: '#57534e', margin: '4px 0 16px' }}>{selectedLabel}</p>
            {selected ? (
              <div style={{ borderTop: '1px solid #f5f5f4', paddingTop: 14 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: NAVY, background: '#f5f5f4', padding: '4px 10px', borderRadius: 999 }}>{selected.type}</span>
                  {isLive(selected) && <span style={{ fontSize: 11, fontWeight: 800, color: '#fff', background: '#e11d48', padding: '4px 10px', borderRadius: 999 }}>● LIVE</span>}
                  {isPast(selected) && <span style={{ fontSize: 11, fontWeight: 800, color: '#fff', background: NAVY, padding: '4px 10px', borderRadius: 999 }}>Ended</span>}
                  {selected.committee && selected.committee !== '— Walay Committee / Regular Session —' && <span style={{ fontSize: 11, fontWeight: 800, color: NAVY, background: GOLD, padding: '4px 10px', borderRadius: 999 }}>{selected.committee}</span>}
                </div>
                <h3 style={{ fontFamily: 'Georgia, serif', fontSize: 18, fontWeight: 700, color: NAVY, margin: '10px 0 6px' }}>{selected.title}</h3>
                <p style={{ fontSize: 13, color: '#57534e', margin: '0 0 12px' }}>🕐 {selected.time}</p>
                <p style={{ fontSize: 13, color: '#57534e', margin: '0 0 12px', display: 'flex', alignItems: 'flex-start', gap: 4 }}>📍 <span>{selected.location}</span></p>
                {showAgenda && selected.agenda && selected.agenda.length > 0 && (
                  <ul style={{ margin: '0 0 14px', paddingLeft: 18, fontSize: 13, color: '#44403c', lineHeight: 1.6 }}>
                    {selected.agenda.map((a, idx) => <li key={idx}>{a}</li>)}
                  </ul>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <button onClick={() => setShowAgenda(v => !v)} style={{ background: NAVY, color: '#fff', border: 'none', padding: '10px', borderRadius: 999, fontSize: 13, fontWeight: 800, cursor: 'pointer' }}>{showAgenda ? 'Hide Agenda' : 'Show Agenda'}</button>
                  {selected.video_url ? (
                    <a href={selected.video_url} target="_blank" rel="noreferrer" style={{ background: '#e11d48', color: '#fff', padding: '10px', borderRadius: 999, fontSize: 13, fontWeight: 800, textAlign: 'center', textDecoration: 'none', display: 'block' }}>▶ Watch Session</a>
                  ) : (
                    <button onClick={() => alert('Added to calendar: ' + selected.title)} style={{ background: '#fff', color: NAVY, border: '1px solid #e7e5e4', padding: '10px', borderRadius: 999, fontSize: 13, fontWeight: 800, cursor: 'pointer' }}>Add to Calendar</button>
                  )}
                </div>
              </div>
            ) : (
              <p style={{ fontSize: 13, color: '#78716c', borderTop: '1px solid #f5f5f4', paddingTop: 14 }}>No session on this day.</p>
            )}
          </div>

          <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e7e5e4', padding: 20 }}>
            <h3 style={{ fontFamily: 'Georgia, serif', fontSize: 18, fontWeight: 700, color: NAVY, margin: '0 0 14px' }}>Upcoming Sessions</h3>
            {upcoming.length === 0 ? <p style={{ fontSize: 13, color: '#78716c' }}>No upcoming sessions.</p> : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {upcoming.map(s => {
                  const d = parseDate(s.date);
                  return (
                    <button key={s.id} onClick={() => { setSelectedDate(s.date); setViewDate(new Date(d.getFullYear(), d.getMonth(), 1)); }} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', textAlign: 'left', background: '#fff', border: '1px solid #f5f5f4', borderRadius: 12, padding: 12, cursor: 'pointer', width: '100%', transition: 'transform 200ms cubic-bezier(0.22,1,0.36,1), box-shadow 200ms cubic-bezier(0.22,1,0.36,1)' }}
                      onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.02) translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.10)'; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = 'none'; }}>
                      <div style={{ background: NAVY, color: '#fff', borderRadius: 10, padding: '8px 10px', textAlign: 'center', minWidth: 52, flexShrink: 0 }}>
                        <div style={{ color: GOLD, fontWeight: 900, fontSize: 18, lineHeight: 1 }}>{d.getDate()}</div>
                        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1 }}>{d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}</div>
                      </div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <p style={{ fontSize: 13, fontWeight: 800, color: NAVY, margin: 0, lineHeight: 1.4, whiteSpace: 'normal', wordBreak: 'break-word' }}>{s.title}</p>
                        <p style={{ fontSize: 12, color: '#78716c', margin: '4px 0 0', lineHeight: 1.5, whiteSpace: 'normal', wordBreak: 'break-word' }}>{s.time} - {s.location}</p>
                        {s.committee && s.committee !== '— Walay Committee / Regular Session —' && <p style={{ fontSize: 11, fontWeight: 700, color: NAVY, margin: '4px 0 0' }}>{s.committee}</p>}
                        {isLive(s) && <p style={{ fontSize: 11, fontWeight: 800, color: '#e11d48', margin: '4px 0 0' }}>● LIVE NOW</p>}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}