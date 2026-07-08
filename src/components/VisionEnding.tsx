'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTelemetryStore } from '@/store/useTelemetryStore';

const BUILDING_STATUSES = [
  { label: 'Building Status', value: 'Healthy', color: '#22c55e' },
  { label: 'Learning', value: '42 Days of Patterns', color: '#00ff66' },
  { label: 'Predicting', value: 'Tomorrow: 34°C · +12% Demand', color: '#00ff66' },
  { label: 'Optimizing', value: 'Active: 8 opportunities', color: '#00ff66' },
];

export function VisionEnding() {
  const showVisionEnding = useTelemetryStore(s => s.showVisionEnding);
  const [phase, setPhase] = useState<'intro' | 'status' | 'zoom' | 'vision'>('intro');

  useEffect(() => {
    if (!showVisionEnding) {
      setPhase('intro');
      return;
    }
    const t1 = setTimeout(() => setPhase('status'), 500);
    const t2 = setTimeout(() => setPhase('zoom'), 3000);
    const t3 = setTimeout(() => setPhase('vision'), 5000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [showVisionEnding]);

  return (
    <AnimatePresence>
      {showVisionEnding && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center pointer-events-none"
          style={{ background: '#08090a' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
        >
          {/* Status cards */}
          {phase === 'status' && (
            <motion.div
              className="flex flex-col gap-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
            >
              {BUILDING_STATUSES.map((s, i) => (
                <motion.div
                  key={s.label}
                  className="flex items-center gap-4 p-3"
                  style={{
                    background: 'rgba(11, 12, 14, 0.5)',
                    border: `1px solid ${s.color}22`,
                    borderRadius: '8px',
                    minWidth: '360px',
                  }}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.3, duration: 0.4 }}
                >
                  <span className="w-2 h-2 rounded-full" style={{
                    background: s.color,
                    boxShadow: `0 0 8px ${s.color}`,
                  }} />
                  <div>
                    <div className="text-[12px] text-[#8a8f98]" style={{ letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                      {s.label}
                    </div>
                    <div className="text-[16px] font-bold" style={{ color: s.color, textShadow: `0 0 12px ${s.color}44` }}>
                      {s.value}
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* Zoom out — building becomes a dot */}
          {phase === 'zoom' && (
            <motion.div
              className="flex flex-col items-center gap-4"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
            >
              <motion.div
                className="w-16 h-16"
                style={{
                  border: '1px solid rgba(0,255,102,0.2)',
                  borderRadius: '4px',
                }}
                animate={{
                  scale: [1, 0.5, 0.1],
                  opacity: [1, 0.8, 0.3],
                  borderRadius: ['4px', '50%', '50%'],
                }}
                transition={{ duration: 4, ease: 'easeInOut' }}
              />
              <motion.div
                className="flex flex-wrap gap-3 justify-center max-w-lg"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5, duration: 1 }}
                style={{ position: 'absolute' }}
              >
                {Array.from({ length: 40 }).map((_, i) => {
                  const isCenter = i === 0;
                  const clusterIdx = Math.floor(i / 5);
                  return (
                    <motion.div
                      key={i}
                      className="rounded-full"
                      style={{
                        width: isCenter ? '3px' : `${1 + Math.random()}px`,
                        height: isCenter ? '3px' : `${1 + Math.random()}px`,
                        background: isCenter ? '#00ff66' : `rgba(255,255,255,${0.04 + Math.random() * 0.08})`,
                        boxShadow: isCenter ? '0 0 12px rgba(0,255,102,0.6)' : 'none',
                      }}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{
                        opacity: [0, 0.6 + Math.random() * 0.4, 0.2 + Math.random() * 0.3],
                        scale: [0, 1 + Math.random(), 0.5 + Math.random() * 0.5],
                        x: [0, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 2],
                        y: [0, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 2],
                      }}
                      transition={{
                        delay: 2 + clusterIdx * 0.08 + Math.random() * 0.3,
                        duration: 1.5 + Math.random(),
                        ease: 'easeOut',
                      }}
                    />
                  );
                })}
              </motion.div>
            </motion.div>
          )}

          {/* Final vision text */}
          {phase === 'vision' && (
            <motion.div
              className="flex flex-col items-center gap-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
            >
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center px-3 py-1"
                  style={{ border: '1px solid rgba(0,255,102,0.2)', borderRadius: '4px' }}
                >
                  <span className="text-[14px] font-bold" style={{ color: '#00ff66', letterSpacing: '0.15em' }}>PHASOR</span>
                </div>
                <span className="text-[14px] text-[#8a8f98]" style={{ letterSpacing: '0.1em', fontWeight: 300 }}>Spatial Intelligence</span>
              </div>

              <motion.div
                className="text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.8 }}
              >
                <div className="text-[48px] font-black text-[#e8e8e8] leading-none" style={{ letterSpacing: '0.03em' }}>
                  10,000 Buildings
                </div>
                <div className="text-[32px] font-bold mt-2" style={{ color: '#00ff66', letterSpacing: '0.1em' }}>
                  One Intelligence
                </div>
              </motion.div>

              <motion.div
                className="flex items-center gap-2 mt-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5, duration: 1 }}
              >
                <motion.span
                  className="w-2 h-2 rounded-full"
                  style={{ background: '#00ff66', boxShadow: '0 0 8px rgba(0,255,102,0.6)' }}
                  animate={{ opacity: [1, 0.2, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
                <span className="text-[12px] text-[#8a8f98] font-mono" style={{ letterSpacing: '0.15em' }}>
                  POWERED BY PHASOR
                </span>
              </motion.div>

              <motion.div
                className="flex flex-col items-center gap-3 mt-10"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.5, duration: 0.8 }}
              >
                <div className="flex gap-4">
                  <span className="text-[12px] text-[#4a4c50] font-mono" style={{ letterSpacing: '0.1em' }}>
                    phasor.energy
                  </span>
                  <span className="text-[12px] text-[#4a4c50]" style={{ letterSpacing: '0.05em' }}>/</span>
                  <span className="text-[12px] text-[#4a4c50] font-mono" style={{ letterSpacing: '0.1em' }}>
                    hello@phasor.energy
                  </span>
                </div>
                <div
                  className="px-4 py-2 mt-1"
                  style={{
                    border: '1px solid rgba(0,255,102,0.15)',
                    borderRadius: '4px',
                    cursor: 'default',
                  }}
                >
                  <span className="text-[11px] text-[#00ff66] font-mono" style={{ letterSpacing: '0.15em', opacity: 0.7 }}>
                    BOOK A DEMO
                  </span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
