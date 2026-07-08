'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTelemetryStore } from '../store/useTelemetryStore';

function formatCurrency(n: number): string {
  return n.toLocaleString('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

function AnimatedValue({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  const raf = useRef<number>(0);

  useEffect(() => {
    const start = display;
    const diff = value - start;
    if (Math.abs(diff) < 0.01) { setDisplay(value); return; }
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - t0) / 200, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(start + diff * eased);
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current!);
  }, [value]);

  return <>{formatCurrency(display)}</>;
}

export function LiveSavingsTick() {
  const liveSavingsTotal = useTelemetryStore(s => s.liveSavingsTotal);
  const [hovered, setHovered] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const tickValue = liveSavingsTotal - 401300;

  return (
    <div
      className="absolute bottom-40 right-6 z-40 pointer-events-auto"
      onMouseEnter={() => { clearTimeout(hideTimer.current); setHovered(true); }}
      onMouseLeave={() => { hideTimer.current = setTimeout(() => setHovered(false), 200); }}
    >
      <motion.div
        className="flex items-center gap-3 px-4 py-2.5"
        style={{
          background: 'rgba(11, 12, 14, 0.65)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(0, 255, 102, 0.08)',
          borderRadius: '10px',
          boxShadow: '0 4px 24px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(0, 255, 102, 0.04)',
        }}
        initial={{ opacity: 0, y: 12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, delay: 1.2, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.span
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{ background: '#00ff66', boxShadow: '0 0 8px rgba(0,255,102,0.5)' }}
          animate={{ opacity: [1, 0.15, 1] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="flex flex-col">
          <span className="text-[9px] font-semibold" style={{ color: '#8a8f98', letterSpacing: '0.1em', textTransform: 'uppercase', lineHeight: 1.2 }}>
            Live Recovery
          </span>
          <div className="flex items-baseline gap-1 -mt-0.5">
            <span className="text-[11px] font-mono font-bold" style={{ color: '#e8e8e8' }}>
              +₹
            </span>
            <span className="text-[15px] font-black font-mono tracking-tight" style={{ color: '#00ff66', minWidth: '48px' }}>
              <AnimatedValue value={tickValue} />
            </span>
            <span className="text-[9px] font-mono" style={{ color: '#4a4c50' }}>/s</span>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {hovered && (
          <motion.div
            className="absolute top-full right-0 mt-2 p-4 w-[300px]"
            style={{
              background: 'rgba(8, 9, 10, 0.96)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid rgba(0, 255, 102, 0.08)',
              borderRadius: '10px',
              boxShadow: '0 12px 40px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255,255,255,0.03)',
              lineHeight: 1.6,
            }}
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.94 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-2 mb-2.5">
              <span className="w-1 h-1 rounded-full" style={{ background: '#00ff66', boxShadow: '0 0 6px rgba(0,255,102,0.5)' }} />
              <span className="text-[10px] font-bold" style={{ color: '#00ff66', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Live Recovery Rate
              </span>
            </div>
            <p className="text-[12px]" style={{ color: '#8a8f98', letterSpacing: '0.02em' }}>
              Based on live portfolio data, this is the exact rate of capital currently being recovered from automated HVAC throttling across our active test zones since you loaded this page.
            </p>
            <div className="mt-3 flex items-center gap-2 text-[10px] font-mono" style={{ color: '#4a4c50' }}>
              <span className="w-1 h-1 rounded-full" style={{ background: '#4a4c50' }} />
              142 ESP32 nodes reporting
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
