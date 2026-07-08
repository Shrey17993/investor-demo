export const dynamic = 'force-dynamic';

export default function NotFound() {
  return (
    <div style={{
      background: '#08090a',
      color: '#e8e8e8',
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      gap: '12px',
      fontFamily: 'var(--font-jetbrains), monospace',
    }}>
      <span style={{ color: '#00ff66', fontSize: '48px', fontWeight: 700, letterSpacing: '0.15em' }}>PHASOR</span>
      <span style={{ color: '#8a8f98', fontSize: '14px', letterSpacing: '0.1em' }}>404 — Page Not Found</span>
    </div>
  );
}
