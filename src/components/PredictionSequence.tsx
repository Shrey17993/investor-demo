'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTelemetryStore } from '@/store/useTelemetryStore';

const PREDICTION_DATA = [
  { metric: 'Temperature', value: '38°C', delta: '+6°C vs today', trend: 'up' as const, confidence: 94 },
  { metric: 'HVAC Demand', value: '+12%', delta: 'vs today baseline', trend: 'up' as const, confidence: 91 },
  { metric: 'Predicted Energy', value: '+8%', delta: '1,32,000 kWh', trend: 'up' as const, confidence: 88 },
  { metric: 'Recommendation', value: 'Pre-cool Floor 3', delta: 'Confidence: 97%', trend: 'stable' as const, confidence: 97 },
];

export function PredictionSequence() {
  const demoAct = useTelemetryStore(s => s.demoAct);
  const demoPhase = useTelemetryStore(s => s.demoPhase);
  const setActiveTimeMode = useTelemetryStore(s => s.setActiveTimeMode);
  const [visible, setVisible] = useState(false);
  const [timelinePhase, setTimelinePhase] = useState<'today' | 'transitioning' | 'tomorrow'>('today');
  const [showPredictions, setShowPredictions] = useState(false);

  useEffect(() => {
    if (demoAct === 4 && demoPhase === 'playing') {
      setVisible(true);
      setTimelinePhase('today');
      setShowPredictions(false);

      // After 1s, show TODAY label
      const t1 = setTimeout(() => setTimelinePhase('today'), 500);
      // After 2.5s, transition
      const t2 = setTimeout(() => {
        setTimelinePhase('transitioning');
        setActiveTimeMode('TOMORROW');
      }, 2500);
      // After 3.5s, show TOMORROW
      const t3 = setTimeout(() => {
        setTimelinePhase('tomorrow');
      }, 3500);
      // After 4s, show predictions
      const t4 = setTimeout(() => setShowPredictions(true), 4200);

      return () => {
        clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4);
      };
    } else {
      setVisible(false);
    }
  }, [demoAct, demoPhase, setActiveTimeMode]);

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
          {/* Center content */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-8">
            {/* Timeline switch */}
            <div className="flex items-center gap-6">
              {/* TODAY */}
              <motion.div
                className="flex flex-col items-center"
                animate={{
                  opacity: timelinePhase === 'tomorrow' ? 0.2 : 1,
                  scale: timelinePhase === 'today' ? 1 : 0.8,
                }}
                transition={{ duration: 0.6 }}
              >
                <span className="text-[48px] font-black font-mono" style={{
                  color: timelinePhase === 'today' ? '#e8e8e8' : '#4a4c50',
                  letterSpacing: '0.05em',
                }}>
                  TODAY
                </span>
                {timelinePhase === 'today' && (
                  <motion.span
                    className="text-[14px] font-mono mt-2"
                    style={{ color: '#8a8f98' }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    HVAC waste active · ₹58,900 lost
                  </motion.span>
                )}
              </motion.div>

              {/* Arrow */}
              <motion.div
                className="flex items-center"
                animate={{
                  opacity: timelinePhase === 'today' ? 0.3 : 1,
                }}
                transition={{ duration: 0.4 }}
              >
                <motion.div
                  className="text-[32px]"
                  style={{ color: '#00ff66' }}
                  animate={timelinePhase === 'transitioning' ? {
                    x: [0, 20, 20],
                    opacity: [0.3, 1, 0.3],
                  } : {
                    x: 20,
                    opacity: 0.5,
                  }}
                  transition={{ duration: 1.5, repeat: timelinePhase === 'transitioning' ? 3 : 0 }}
                >
                  ⟶
                </motion.div>
              </motion.div>

              {/* TOMORROW */}
              <motion.div
                className="flex flex-col items-center"
                animate={{
                  opacity: timelinePhase === 'tomorrow' ? 1 : timelinePhase === 'transitioning' ? 0.5 : 0.15,
                  scale: timelinePhase === 'tomorrow' ? 1 : 0.8,
                }}
                transition={{ duration: 0.6 }}
              >
                <span className="text-[48px] font-black font-mono" style={{
                  color: timelinePhase === 'tomorrow' ? '#00ff66' : '#4a4c50',
                  letterSpacing: '0.05em',
                  textShadow: timelinePhase === 'tomorrow' ? '0 0 24px rgba(0,255,102,0.3)' : 'none',
                }}>
                  TOMORROW
                </span>
              </motion.div>
            </div>

            {/* Prediction cards */}
            {showPredictions && (
              <motion.div
                className="flex gap-4 mt-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                {PREDICTION_DATA.map((p, i) => (
                  <motion.div
                    key={p.metric}
                    className="p-4"
                    style={{
                      background: 'rgba(11, 12, 14, 0.5)',
                      backdropFilter: 'blur(20px)',
                      border: '1px solid rgba(0, 255, 102, 0.08)',
                      borderRadius: '8px',
                      minWidth: '160px',
                    }}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.15, duration: 0.4 }}
                  >
                    <div className="text-[12px] text-[#8a8f98] mb-1" style={{ letterSpacing: '0.05em', textTransform: 'uppercase', fontWeight: 500 }}>
                      {p.metric}
                    </div>
                    <div className="text-[22px] font-black font-mono" style={{
                      color: p.metric === 'Recommendation' ? '#00ff66' : p.trend === 'up' ? 'var(--color-danger)' : '#e8e8e8',
                      textShadow: p.metric === 'Recommendation' ? '0 0 12px rgba(0,255,102,0.3)' : 'none',
                    }}>
                      {p.value}
                    </div>
                    <div className="text-[12px] mt-1 font-mono" style={{ color: '#6b7280' }}>
                      {p.delta}
                    </div>
                    {/* Confidence bar */}
                    <div className="mt-2 h-px w-full" style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '1px', overflow: 'hidden' }}>
                      <motion.div
                        className="h-full"
                        style={{
                          background: p.confidence > 95 ? '#00ff66' : p.confidence > 85 ? '#22c55e' : '#f59e0b',
                          boxShadow: p.confidence > 95 ? '0 0 6px rgba(0,255,102,0.4)' : 'none',
                        }}
                        initial={{ width: 0 }}
                        animate={{ width: `${p.confidence}%` }}
                        transition={{ delay: 0.5 + i * 0.15, duration: 0.8, ease: 'easeOut' }}
                      />
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
