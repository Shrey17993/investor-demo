'use client';

import { motion } from 'framer-motion';
import { useTelemetryStore } from '../store/useTelemetryStore';

const btnBase: React.CSSProperties = {
  padding: '8px 16px',
  borderRadius: '8px',
  border: '1px solid transparent',
  background: 'rgba(255,255,255,0.02)',
  color: '#c8c8c8',
  fontSize: '11px',
  fontFamily: 'inherit',
  fontWeight: 600,
  letterSpacing: '0.04em',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  whiteSpace: 'nowrap',
};

export function StressTestControls() {
  const stressMode = useTelemetryStore(s => s.stressMode);
  const toggleStressTest = useTelemetryStore(s => s.toggleStressTest);
  const fireMassExit = useTelemetryStore(s => s.fireMassExit);
  const fireHighCO2 = useTelemetryStore(s => s.fireHighCO2);

  return (
    <motion.div
      className="absolute bottom-40 left-6 z-40 pointer-events-auto"
      style={{
        background: 'rgba(11, 12, 14, 0.65)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.04)',
        borderRadius: '10px',
        padding: '14px 16px',
        minWidth: '240px',
        boxShadow: '0 4px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.02)',
      }}
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, delay: 1.1, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#8a8f98" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <line x1="19" y1="8" x2="19" y2="14"/>
            <line x1="22" y1="11" x2="16" y2="11"/>
          </svg>
          <span className="text-[9px] font-semibold" style={{ color: '#8a8f98', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Facility Variance
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <motion.button
          style={{
            ...btnBase,
            borderColor: stressMode === 'mass-exit' ? 'rgba(239, 68, 68, 0.25)' : 'rgba(255,255,255,0.04)',
            background: stressMode === 'mass-exit' ? 'rgba(239, 68, 68, 0.08)' : 'rgba(255,255,255,0.02)',
            color: stressMode === 'mass-exit' ? '#6b6b6b' : '#c8c8c8',
          }}
          whileHover={{ background: 'rgba(255,255,255,0.04)', y: -1 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => fireMassExit()}
          disabled={!!stressMode}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
            <polyline points="10 17 15 12 10 7"/>
            <line x1="15" y1="12" x2="3" y2="12"/>
          </svg>
          <span>5:00 PM Mass Exit</span>
        </motion.button>

        <motion.button
          style={{
            ...btnBase,
            borderColor: stressMode === 'co2' ? 'rgba(245, 158, 11, 0.25)' : 'rgba(255,255,255,0.04)',
            background: stressMode === 'co2' ? 'rgba(245, 158, 11, 0.08)' : 'rgba(255,255,255,0.02)',
            color: stressMode === 'co2' ? '#6b6b6b' : '#c8c8c8',
          }}
          whileHover={{ background: 'rgba(255,255,255,0.04)', y: -1 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => fireHighCO2()}
          disabled={!!stressMode}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z"/>
            <path d="M2 17l10 5 10-5"/>
            <path d="M2 12l10 5 10-5"/>
          </svg>
          <span>High CO₂ Spike</span>
        </motion.button>
      </div>

      <div className="mt-3 flex items-center gap-2 text-[9px] font-mono" style={{ color: '#3a3c40', letterSpacing: '0.04em' }}>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#3a3c40" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="16" x2="12" y2="12"/>
          <line x1="12" y1="8" x2="12.01" y2="8"/>
        </svg>
        Simulates real facility stress scenarios
      </div>
    </motion.div>
  );
}
