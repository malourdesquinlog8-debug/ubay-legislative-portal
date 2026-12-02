type Props = {
  crumb: string;
  title: string;
  description: string;
};

export default function PageBanner({ crumb, title, description }: Props) {
  return (
    <div style={{ background: '#0f172a', borderBottom: '3px solid #facc15' }}>
      <div style={{ maxWidth: 1170, margin: '0 auto', padding: '36px 24px 32px', minHeight: 178, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <p style={{ fontSize: 13, margin: 0, lineHeight: 1.4 }}>
          <span style={{ color: '#facc15', fontWeight: 700 }}>Home</span>
          <span style={{ color: '#94a3b8', margin: '0 8px' }}>/</span>
          <span style={{ color: '#ffffff' }}>{crumb}</span>
        </p>
        <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 44, fontWeight: 700, color: '#ffffff', margin: '12px 0 0', lineHeight: 1.1 }}>{title}</h1>
        <p style={{ color: '#cbd5e1', fontSize: 15, margin: '10px 0 0', maxWidth: 640, lineHeight: 1.5, minHeight: 45 }}>{description}</p>
      </div>
    </div>
  );
}