import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import PageBanner from '../components/PageBanner'

const CREAM = '#fefce8'
const NAVY = '#0f172a'
const GOLD = '#facc15'

type Member = {
  id: string
  name: string
  position: string
  committee: string
  photo_url: string
  term: string
  display_order: number
}

export default function Members() {
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)

  useEffect(() => {
    async function fetchMembers() {
      const { data } = await supabase.from('sb_members').select('*').order('display_order', { ascending: true })
      if (data) setMembers(data)
      setLoading(false)
    }
    fetchMembers()
  }, [])

  // CENTER BULGE - mobile ra, pag naa sa tunga sa screen
  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const center = window.innerHeight / 2
        const cards = document.querySelectorAll('.v2-bulge-target')
        let best: any = null
        let bestDist = Infinity
        cards.forEach((c: any) => {
          const r = c.getBoundingClientRect()
          if (r.top < window.innerHeight && r.bottom > 0) {
            const d = Math.abs((r.top + r.bottom) / 2 - center)
            if (d < bestDist) { bestDist = d; best = c }
          }
        })
        cards.forEach((c: any) => c.classList.remove('v2-bulge-active'))
        if (best && bestDist < 220) best.classList.add('v2-bulge-active')
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [])

  const presiding = members.find((m) => m.display_order === 1)
  const sbMembers = members.filter((m) => m.display_order !== 1)

  const filtered = sbMembers.filter((m) => {
    const pos = (m.position || '').toLowerCase()
    const matchFilter =
      filter === 'All' ||
      (filter === 'Regular' && !pos.includes('ex-officio') && !pos.includes('ex officio')) ||
      (filter === 'Ex-Officio' && (pos.includes('ex-officio') || pos.includes('ex officio')))
    const matchSearch = (m.name || '').toLowerCase().includes(search.toLowerCase())
    return matchFilter && matchSearch
  })

  if (loading) return <div className="min-h-screen flex items-center justify-center"><p>Loading SB Members...</p></div>

  return (
    <div style={{ minHeight: '100vh', background: CREAM }}>
      <style>{`
        @media (max-width: 900px) {
          .members-grid { grid-template-columns: 1fr 1fr !important; }
          .presiding-grid { grid-template-columns: 1fr !important; }
          .filter-row { flex-wrap: wrap !important; }
        }
        @media (max-width: 520px) {
          .members-grid { grid-template-columns: 1fr !important; }
        }
        .member-card { transition: transform 200ms cubic-bezier(0.4,0,0.2,1), box-shadow 200ms; }
        .member-card:hover { transform: scale(1.03); box-shadow: 0 12px 30px rgba(0,0,0,0.12); }
        .v2-bulge-target { transition: transform .35s ease, box-shadow .35s ease !important; }
        @media (max-width: 640px) {
          .v2-bulge-active { transform: scale(1.04) translateY(-4px) !important; box-shadow: 0 18px 35px rgba(0,0,0,.15) !important; border-color:#facc15 !important; z-index:2; }
        }
      `}</style>

      <PageBanner
        crumb="SB Members"
        title="SB Members"
        description="Meet the dedicated officials serving the Municipality of Ubay."
      />

      <div style={{ maxWidth: 1170, margin: '0 auto', padding: '24px 24px 40px' }}>
        {members.length === 0 ? (
          <div style={{ background: '#fff', borderRadius: 12, padding: 40, textAlign: 'center', border: '1px solid #e7e5e4' }}><p>No members available.</p></div>
        ) : (
          <>
            {presiding && (
              <div className="presiding-grid v2-bulge-target" style={{ display: 'grid', gridTemplateColumns: '340px 1fr', background: '#fff', borderRadius: 12, border: '1px solid #e7e5e4', overflow: 'hidden', marginBottom: 28 }}>
                <div style={{ background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                  {presiding.photo_url ? (
                    <img src={presiding.photo_url} alt={presiding.name} style={{ width: '100%', maxWidth: 300, height: 360, objectFit: 'contain', background: '#fff', borderRadius: 8 }} />
                  ) : (
                    <div style={{ width: '100%', height: 360, background: '#f5f5f4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60 }}>👤</div>
                  )}
                </div>
                <div style={{ padding: '32px 28px' }}>
                  <span style={{ background: GOLD, color: NAVY, fontSize: 11, fontWeight: 800, padding: '6px 12px', borderRadius: 999 }}>PRESIDING OFFICER</span>
                  <h2 style={{ fontSize: 30, fontWeight: 800, color: NAVY, margin: '14px 0 4px' }}>{presiding.name}</h2>
                  <p style={{ fontSize: 14, fontWeight: 700, color: '#57534e', margin: 0 }}>{presiding.position || 'Vice Mayor'}</p>
                  {presiding.committee && presiding.committee !== 'EMPTY' && (
                    <p style={{ fontSize: 13, color: NAVY, marginTop: 12 }}><b>Committee:</b> {presiding.committee}</p>
                  )}
                  <button
                    onClick={() => setOpenId(openId === presiding.id ? null : presiding.id)}
                    style={{ marginTop: 16, background: NAVY, color: '#fff', border: 'none', borderRadius: 999, padding: '10px 20px', fontSize: 13, fontWeight: 800, cursor: 'pointer' }}
                  >
                    {openId === presiding.id ? 'Hide Details ▲' : 'View Details ▼'}
                  </button>
                  {openId === presiding.id && (
                    <div style={{ marginTop: 16, background: '#fefce8', border: '1px solid #e7e5e4', borderRadius: 8, padding: 16, fontSize: 13, lineHeight: 1.7, color: '#44403c' }}>
                      <p style={{ margin: '4px 0' }}><b>Term:</b> {presiding.term || '-'}</p>
                      <p style={{ margin: '4px 0' }}><b>Committee:</b> {presiding.committee || '-'}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="filter-row" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'nowrap', marginBottom: 20 }}>
              {['All', 'Regular', 'Ex-Officio'].map(f => (
                <button key={f} onClick={() => setFilter(f)} style={{ padding: '8px 18px', borderRadius: 999, border: '1px solid #e7e5e4', background: filter === f ? NAVY : '#fff', color: filter === f ? '#fff' : NAVY, fontSize: 13, fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  {f}
                </button>
              ))}
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search members..."
                style={{ marginLeft: 'auto', minWidth: 200, padding: '9px 14px', borderRadius: 999, border: '1px solid #e7e5e4', fontSize: 13, outline: 'none' }}
              />
            </div>

            <div className="members-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 16 }}>
              {filtered.map((m) => (
                <div key={m.id} className="member-card v2-bulge-target" style={{ background: '#fff', borderRadius: 12, border: '1px solid #e7e5e4', overflow: 'hidden' }}>
                  <div style={{ background: '#fff', height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    {m.photo_url ? (
                      <img src={m.photo_url} alt={m.name} style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#fff' }} />
                    ) : (
                      <span style={{ fontSize: 60 }}>👤</span>
                    )}
                  </div>
                  <div style={{ padding: '16px 14px', textAlign: 'center' }}>
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: NAVY, margin: 0, lineHeight: 1.3 }}>{m.name}</h3>
                    <p style={{ fontSize: 12, color: '#57534e', margin: '6px 0 0' }}>{m.position || 'SB Member'}</p>
                    <button
                      onClick={() => setOpenId(openId === m.id ? null : m.id)}
                      style={{ marginTop: 12, background: NAVY, color: '#fff', border: 'none', borderRadius: 999, padding: '8px 16px', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
                    >
                      {openId === m.id ? 'Hide Details ▲' : 'View Details ▼'}
                    </button>
                    {openId === m.id && (
                      <div style={{ marginTop: 12, background: '#fefce8', border: '1px solid #e7e5e4', borderRadius: 8, padding: 12, fontSize: 12, lineHeight: 1.6, color: '#44403c', textAlign: 'left' }}>
                        {m.committee && m.committee !== 'EMPTY' && <p style={{ margin: '4px 0' }}><b>Chair:</b> {m.committee}</p>}
                        <p style={{ margin: '4px 0' }}><b>Term:</b> {m.term || '-'}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {filtered.length === 0 && (
              <p style={{ textAlign: 'center', padding: 30, color: '#78716c' }}>No members found.</p>
            )}
          </>
        )}
      </div>
    </div>
  )
}