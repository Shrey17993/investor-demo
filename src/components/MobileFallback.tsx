'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

function isMobile() {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    || (navigator.maxTouchPoints > 1 && window.innerWidth < 900);
}

export function MobileFallback({ children }: { children: React.ReactNode }) {
  const [mobile, setMobile] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setMobile(isMobile());
  }, []);

  if (!mobile || dismissed) return <>{children}</>;

  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#08090a] p-6 overflow-y-auto">
      <div className="max-w-md w-full flex flex-col items-center gap-8">
        {/* Logo */}
        <div className="flex items-center gap-3"
          style={{
            padding: '10px 16px',
            background: 'rgba(0, 255, 102, 0.02)',
            border: '1px solid rgba(0, 255, 102, 0.06)',
            borderRadius: '6px',
          }}
        >
          <span style={{ color: '#00ff66', fontSize: '16px', fontWeight: 700, letterSpacing: '0.2em' }}>PHASOR</span>
          <div style={{ width: '1px', height: '16px', background: 'rgba(0,255,102,0.06)' }} />
          <span className="text-[14px] text-[#8a8f98]" style={{ letterSpacing: '0.1em', fontWeight: 400 }}>Spatial Intelligence</span>
        </div>

        {/* Main card */}
        <div className="w-full p-6"
          style={{
            background: 'rgba(11, 12, 14, 0.6)',
            border: '1px solid rgba(255, 255, 255, 0.04)',
            borderRadius: '12px',
          }}
        >
          <div className="flex flex-col items-center text-center gap-4">
            <div className="w-12 h-12 flex items-center justify-center"
              style={{
                border: '1px solid rgba(0,255,102,0.15)',
                borderRadius: '8px',
                background: 'rgba(0,255,102,0.03)',
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#00ff66" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
                <line x1="8" y1="21" x2="16" y2="21"/>
                <line x1="12" y1="17" x2="12" y2="21"/>
              </svg>
            </div>

            <div>
              <div className="text-[16px] font-semibold text-[#e8e8e8]" style={{ letterSpacing: '0.05em' }}>
                Spatial OS — Interactive Demo
              </div>
              <div className="text-[13px] text-[#8a8f98] mt-1" style={{ lineHeight: '1.5' }}>
                The full 3D telemetry viewport is optimized for desktop presentation theaters.
              </div>
            </div>

            {/* Metrics */}
            <div className="w-full grid grid-cols-3 gap-3 py-3"
              style={{ borderTop: '1px solid rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.03)' }}
            >
              {[
                { label: 'AI Decisions', value: '142/day' },
                { label: 'Energy Saved', value: '₹4.01L' },
                { label: 'Coverage', value: '27 bldgs' },
              ].map(item => (
                <div key={item.label} className="flex flex-col items-center">
                  <span className="text-[14px] font-bold text-[#e8e8e8] font-mono">{item.value}</span>
                  <span className="text-[10px] text-[#8a8f98]" style={{ letterSpacing: '0.05em', textTransform: 'uppercase' }}>{item.label}</span>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="w-full flex flex-col gap-3">
              <motion.button
                onClick={() => setDismissed(true)}
                className="w-full py-3 text-[12px] font-semibold"
                style={{
                  background: 'rgba(0,255,102,0.08)',
                  border: '1px solid rgba(0,255,102,0.15)',
                  borderRadius: '6px',
                  color: '#e8e8e8',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                }}
                whileHover={{ background: 'rgba(0,255,102,0.12)', borderColor: 'rgba(0,255,102,0.25)' }}
                whileTap={{ scale: 0.98 }}
              >
                Watch 60-Second Overview
              </motion.button>

              <div className="text-[11px] text-[#4a4c50] text-center" style={{ letterSpacing: '0.05em' }}>
                Open this link on a desktop to access the full interactive telemetry dashboard.
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2.5 text-[10px] font-mono" style={{ color: '#3a3c40', letterSpacing: '0.06em' }}>
          <motion.span
            className="w-1 h-1 rounded-full"
            style={{ background: '#00ff66' }}
            animate={{ opacity: [1, 0.15, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          PHASOR SPATIAL OS v2.4
        </div>
      </div>
    </div>
  );
}
