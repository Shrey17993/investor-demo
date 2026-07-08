'use client';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body>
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
          <span style={{ color: 'var(--color-danger)', fontSize: '48px', fontWeight: 700, letterSpacing: '0.15em' }}>PHASOR</span>
          <span style={{ color: '#8a8f98', fontSize: '14px', letterSpacing: '0.1em' }}>Error — System Malfunction</span>
          <button
            onClick={reset}
            style={{
              marginTop: '8px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.03)',
              color: '#e8e8e8',
              padding: '8px 16px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px',
              letterSpacing: '0.1em',
            }}
          >
            Retry
          </button>
        </div>
      </body>
    </html>
  );
}
