'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTelemetryStore } from '../store/useTelemetryStore';

function ScanLines() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    let frame = 0;
    let raf = 0;
    const animate = () => {
      frame++;
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
      ctx.lineWidth = 0.5;
      for (let y = 0; y < c.height; y += 3) {
        ctx.beginPath();
        ctx.moveTo(0, y + (frame % 2));
        ctx.lineTo(c.width, y + (frame % 2));
        ctx.stroke();
      }
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={canvasRef} width={400} height={300} className="absolute inset-0 w-full h-full" style={{ opacity: 0.4 }} />;
}

function FloorPlanDots() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const dots = Array.from({ length: 28 }, () => ({
      x: Math.random() * c.width,
      y: Math.random() * c.height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: 2 + Math.random() * 2.5,
      phase: Math.random() * Math.PI * 2,
    }));
    let frame = 0;
    let raf = 0;
    const animate = () => {
      frame++;
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.strokeStyle = 'rgba(179, 136, 255, 0.04)';
      ctx.lineWidth = 0.5;
      for (let x = 0; x < c.width; x += 28) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, c.height); ctx.stroke();
      }
      for (let y = 0; y < c.height; y += 28) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(c.width, y); ctx.stroke();
      }
      for (const d of dots) {
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0 || d.x > c.width) d.vx *= -1;
        if (d.y < 0 || d.y > c.height) d.vy *= -1;
        const pulse = Math.sin(frame * 0.04 + d.phase) * 0.25 + 0.75;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(179, 136, 255, ${pulse * 0.6})`;
        ctx.shadowColor = 'rgba(179, 136, 255, 0.25)';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={canvasRef} width={400} height={300} className="absolute inset-0 w-full h-full" />;
}

export function PrivacyShield() {
  const privacyShieldActive = useTelemetryStore(s => s.privacyShieldActive);
  const togglePrivacyShield = useTelemetryStore(s => s.togglePrivacyShield);

  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).posthog) {
      (window as any).posthog.capture('privacy_shield_toggled', { visible: privacyShieldActive });
    }
  }, [privacyShieldActive]);

  return (
    <AnimatePresence>
      {privacyShieldActive && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-center justify-center pointer-events-auto"
          style={{ background: 'rgba(8, 9, 10, 0.75)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: 'easeInOut' }}
          onClick={togglePrivacyShield}
        >
          <motion.div
            className="flex items-stretch"
            style={{
              width: '840px',
              height: '340px',
              maxWidth: '92vw',
              maxHeight: '65vh',
              borderRadius: '12px',
              overflow: 'hidden',
              boxShadow: '0 24px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.03)',
            }}
            initial={{ scale: 0.92, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 24, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex-1 relative flex flex-col items-center justify-center gap-4"
              style={{
                background: '#0a0b0c',
                borderRight: '1px solid rgba(239, 68, 68, 0.08)',
              }}
            >
              <ScanLines />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-8"
                style={{ backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' }}
              >
                <motion.div
                  className="flex items-center gap-2.5 px-4 py-2"
                  style={{
                    background: 'rgba(239, 68, 68, 0.08)',
                    border: '1px solid rgba(239, 68, 68, 0.15)',
                    borderRadius: '6px',
                  }}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.4 }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                  <span className="text-[11px] font-bold" style={{ color: '#ef4444', letterSpacing: '0.06em' }}>
                    OPTICAL FEED BLOCKED
                  </span>
                </motion.div>
                <motion.div
                  className="flex items-center gap-3"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.35, duration: 0.5 }}
                >
                  <div className="w-px h-8" style={{ background: 'rgba(239, 68, 68, 0.1)' }} />
                  <span className="text-[11px] font-medium" style={{ color: '#ef4444', letterSpacing: '0.04em', opacity: 0.6 }}>
                    CORPORATE COMPLIANCE POLICY
                  </span>
                  <div className="w-px h-8" style={{ background: 'rgba(239, 68, 68, 0.1)' }} />
                </motion.div>
                <motion.div
                  className="flex items-center gap-2 text-[10px] font-mono"
                  style={{ color: '#4a4c50', letterSpacing: '0.04em' }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.4 }}
                >
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#4a4c50" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
                    <line x1="8" y1="21" x2="16" y2="21"/>
                    <line x1="12" y1="17" x2="12" y2="21"/>
                  </svg>
                  LEGACY CCTV — 0 PEOPLE TRACKED
                </motion.div>
              </div>
              <div className="absolute top-3 left-3 w-5 h-5" style={{ borderTop: '1.5px solid rgba(239,68,68,0.25)', borderLeft: '1.5px solid rgba(239,68,68,0.25)' }} />
              <div className="absolute top-3 right-3 w-5 h-5" style={{ borderTop: '1.5px solid rgba(239,68,68,0.25)', borderRight: '1.5px solid rgba(239,68,68,0.25)' }} />
              <div className="absolute bottom-3 left-3 w-5 h-5" style={{ borderBottom: '1.5px solid rgba(239,68,68,0.25)', borderLeft: '1.5px solid rgba(239,68,68,0.25)' }} />
              <div className="absolute bottom-3 right-3 w-5 h-5" style={{ borderBottom: '1.5px solid rgba(239,68,68,0.25)', borderRight: '1.5px solid rgba(239,68,68,0.25)' }} />
            </div>

            <div className="w-px" style={{ background: 'linear-gradient(180deg, transparent, rgba(0,255,102,0.12), transparent)' }} />

            <div className="flex-1 relative flex flex-col items-center justify-center gap-4"
              style={{
                background: '#0c0d0e',
                borderLeft: '1px solid rgba(0, 255, 102, 0.04)',
              }}
            >
              <FloorPlanDots />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-8">
                <motion.div
                  className="flex items-center gap-2.5 px-4 py-2"
                  style={{
                    background: 'rgba(0, 255, 102, 0.05)',
                    border: '1px solid rgba(0, 255, 102, 0.1)',
                    borderRadius: '6px',
                  }}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.4 }}
                >
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: '#b388ff', boxShadow: '0 0 8px rgba(179,136,255,0.4)' }} />
                  <span className="text-[11px] font-bold" style={{ color: '#00ff66', letterSpacing: '0.06em' }}>
                    SOVEREIGN OS
                  </span>
                </motion.div>
                <motion.div
                  className="flex items-center gap-3"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.45, duration: 0.5 }}
                >
                  <div className="w-px h-8" style={{ background: 'rgba(179, 136, 255, 0.1)' }} />
                  <span className="text-[11px] font-medium" style={{ color: '#b388ff', letterSpacing: '0.04em' }}>
                    PRIVACY-PRESERVING SPATIAL TRACKING
                  </span>
                  <div className="w-px h-8" style={{ background: 'rgba(179, 136, 255, 0.1)' }} />
                </motion.div>
                <motion.div
                  className="flex items-center gap-3 text-[10px] font-mono"
                  style={{ color: '#4a4c50', letterSpacing: '0.04em' }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6, duration: 0.4 }}
                >
                  <span className="flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full" style={{ background: '#b388ff' }} />
                    Wi-Fi CSI NODES
                  </span>
                  <span style={{ color: 'rgba(255,255,255,0.06)' }}>/</span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full" style={{ background: '#00ff66' }} />
                    38 PEOPLE DETECTED
                  </span>
                </motion.div>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="absolute bottom-10 text-[11px] font-mono"
            style={{ color: '#4a4c50', letterSpacing: '0.06em' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
          >
            Click anywhere to close
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
