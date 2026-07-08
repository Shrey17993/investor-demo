'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTelemetryStore } from '@/store/useTelemetryStore';

const DISCOVERY_NODES = [
  { label: 'Floor 7', type: 'location' as const },
  { label: 'Conference Room Empty', type: 'finding' as const },
  { label: 'Cooling Active', type: 'finding' as const },
  { label: 'Running Since 09:18 AM', type: 'detail' as const },
  { label: 'Loss: ₹58,900', type: 'impact' as const },
];

export function DiscoverySequence() {
  const demoAct = useTelemetryStore(s => s.demoAct);
  const demoPhase = useTelemetryStore(s => s.demoPhase);
  const [visible, setVisible] = useState(false);
  const [revealIndex, setRevealIndex] = useState(-1);

  useEffect(() => {
    if (demoAct === 2 && demoPhase === 'playing') {
      setVisible(true);
      setRevealIndex(-1);
      const timer = setTimeout(() => setRevealIndex(0), 500);
      const intervals: NodeJS.Timeout[] = [];
      for (let i = 1; i < DISCOVERY_NODES.length; i++) {
        intervals.push(setTimeout(() => {
          setRevealIndex(i);
        }, 500 + i * 600));
      }
      return () => {
        clearTimeout(timer);
        intervals.forEach(clearInterval);
      };
    } else {
      setVisible(false);
      setRevealIndex(-1);
    }
  }, [demoAct, demoPhase]);

  const activeRec = useTelemetryStore(s =>
    s.recommendations.find(r => r.id === 'rec-1')
  );

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-40 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Left side discovery chain */}
          <div className="absolute left-12 top-1/2 -translate-y-1/2 flex flex-col gap-4">
            <motion.div
              className="flex items-center gap-2 mb-2"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="text-[12px] text-[#00ff66] font-mono" style={{ letterSpacing: '0.15em', fontWeight: 600, textTransform: 'uppercase' }}>
                AI Found
              </span>
              <span className="w-2 h-2 rounded-full" style={{ background: '#00ff66', boxShadow: '0 0 8px rgba(0,255,102,0.6)' }} />
            </motion.div>

            {DISCOVERY_NODES.map((node, i) => (
              <motion.div
                key={node.label}
                className="flex items-center gap-3"
                initial={{ opacity: 0, x: -30, filter: 'blur(4px)' }}
                animate={revealIndex >= i ? {
                  opacity: 1,
                  x: 0,
                  filter: 'blur(0px)',
                } : {
                  opacity: 0,
                  x: -30,
                  filter: 'blur(4px)',
                }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              >
                {/* Connector */}
                {i > 0 && (
                  <div className="absolute left-[7px] -top-4 h-4 w-px" style={{ background: 'rgba(0,255,102,0.2)' }} />
                )}
                <div className="relative flex items-center gap-3">
                  <div style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    background: node.type === 'impact' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(0, 255, 102, 0.1)',
                    border: `1px solid ${node.type === 'impact' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(0, 255, 102, 0.2)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    <div style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: node.type === 'impact' ? 'var(--color-danger)' : '#00ff66',
                      boxShadow: node.type === 'impact' ? '0 0 8px rgba(239,68,68,0.6)' : '0 0 8px rgba(0,255,102,0.6)',
                    }} />
                  </div>
                  <span style={{
                    fontSize: node.type === 'impact' ? '18px' : '14px',
                    fontWeight: node.type === 'impact' ? 700 : 500,
                    color: node.type === 'impact' ? 'var(--color-danger)' : '#e8e8e8',
                    textShadow: node.type === 'impact' ? '0 0 12px rgba(239,68,68,0.3)' : 'none',
                    fontFamily: node.type === 'impact' ? 'var(--font-jetbrains), monospace' : 'inherit',
                  }}>
                    {node.label}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Bottom-right context */}
          {revealIndex >= DISCOVERY_NODES.length - 1 && activeRec && (
            <motion.div
              className="absolute bottom-16 right-12"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <div className="p-4"
                style={{
                  background: 'rgba(11, 12, 14, 0.6)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                  borderRadius: '8px',
                }}
              >
                <div className="text-[12px] text-[#8a8f98] mb-1" style={{ letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  {activeRec.location}
                </div>
                <div className="text-[14px] text-[#e8e8e8]" style={{ fontWeight: 500 }}>
                  {activeRec.title}
                </div>
                <div className="text-[12px] text-[#8a8f98] mt-1" style={{ lineHeight: '1.4' }}>
                  {activeRec.description}
                </div>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-[12px] font-mono" style={{ color: 'var(--color-danger)', fontWeight: 600 }}>
                    ₹{activeRec.savings.toLocaleString('en-IN')}/day
                  </span>
                  <span className="text-[12px]" style={{ color: '#00ff66' }}>
                    {activeRec.confidence}% confidence
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
