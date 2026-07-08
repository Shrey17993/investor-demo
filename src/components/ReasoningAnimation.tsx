'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTelemetryStore } from '@/store/useTelemetryStore';

const REASONING_STEPS = [
  { icon: 'S', label: 'Meeting Scheduled', detail: '9:00-10:00 AM', type: 'event' },
  { icon: 'X', label: 'Meeting Cancelled', detail: 'At 08:47 AM', type: 'event' },
  { icon: 'B', label: 'Badge Logs', detail: 'All 12 attendees left by 09:18', type: 'observation' },
  { icon: '∅', label: 'No Entry', detail: 'Zero occupancy detected', type: 'observation' },
  { icon: '0', label: 'Occupancy = 0', detail: 'Room empty since 09:18', type: 'conclusion' },
  { icon: 'H', label: 'HVAC Never Updated', detail: 'AHU-7 continued at 100%', type: 'observation' },
  { icon: '∞', label: 'Cooling Continued', detail: '42 minutes of waste', type: 'observation' },
  { icon: 'W', label: 'Energy Wasted', detail: '42 kWh × ₹14.02/kWh', type: 'conclusion' },
  { icon: '₹', label: '₹58,900 Lost', detail: 'Today avoidable loss', type: 'impact' },
];

const TYPE_COLORS: Record<string, string> = {
  event: '#f59e0b',
  observation: '#8a8f98',
  conclusion: '#00ff66',
  impact: '#ef4444',
};

export function ReasoningAnimation() {
  const demoAct = useTelemetryStore(s => s.demoAct);
  const demoPhase = useTelemetryStore(s => s.demoPhase);
  const [visible, setVisible] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);
  const [completed, setCompleted] = useState(false);
  const [showConfidence, setShowConfidence] = useState(false);

  useEffect(() => {
    if (demoAct === 3 && demoPhase === 'playing') {
      setVisible(true);
      setActiveStep(-1);
      setCompleted(false);
      setShowConfidence(false);
      const timers: NodeJS.Timeout[] = [];
      const startDelay = setTimeout(() => {
        for (let i = 0; i < REASONING_STEPS.length; i++) {
          timers.push(setTimeout(() => {
            setActiveStep(i);
            if (i === REASONING_STEPS.length - 1) {
              setTimeout(() => {
                setCompleted(true);
                setShowConfidence(true);
              }, 800);
            }
          }, i * 500));
        }
      }, 300);
      return () => {
        clearTimeout(startDelay);
        timers.forEach(clearInterval);
      };
    } else {
      setVisible(false);
      setActiveStep(-1);
    }
  }, [demoAct, demoPhase]);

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
          {/* Reasoning chain - top center */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-start gap-3 max-w-3xl w-full px-8">
            <div className="flex flex-col gap-2.5 w-full">
              {/* Header */}
              <motion.div
                className="flex items-center gap-2 mb-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              >
                <motion.span
                  className="w-2 h-2 rounded-full"
                  style={{ background: '#00ff66', boxShadow: '0 0 8px rgba(0,255,102,0.6)' }}
                  animate={{ opacity: [1, 0.2, 1] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                />
                <span className="text-[12px] text-[#00ff66] font-mono" style={{ letterSpacing: '0.15em', fontWeight: 600, textTransform: 'uppercase' }}>
                  AI Reasoning Chain
                </span>
              </motion.div>

              {/* Step nodes */}
              <div className="flex flex-col gap-1.5">
                {REASONING_STEPS.map((step, i) => {
                  const isActive = activeStep >= i;
                  const isCurrent = activeStep === i;
                  const color = TYPE_COLORS[step.type] || '#8a8f98';
                  return (
                    <motion.div
                      key={step.label}
                      className="flex items-center gap-3 transition-all duration-500"
                      initial={{ opacity: 0, x: -30, height: 0 }}
                      animate={isActive ? {
                        opacity: 1,
                        x: 0,
                        height: 'auto',
                      } : {
                        opacity: 0,
                        x: -30,
                        height: 38,
                      }}
                      transition={{ duration: 0.4, ease: 'easeOut' }}
                      style={{ marginBottom: isActive ? '6px' : '0px' }}
                    >
                      {/* Timeline dot */}
                      <div className="relative flex flex-col items-center" style={{ width: '24px', flexShrink: 0 }}>
                        <div style={{
                          width: '14px',
                          height: '14px',
                          borderRadius: '50%',
                          background: isCurrent ? `${color}22` : 'rgba(255,255,255,0.03)',
                          border: `1px solid ${isCurrent ? color : 'rgba(255,255,255,0.06)'}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.3s ease',
                          boxShadow: isCurrent ? `0 0 12px ${color}44` : 'none',
                        }}>
                          <div style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            background: color,
                            opacity: isCurrent ? 1 : 0.4,
                          }} />
                        </div>
                        {i < REASONING_STEPS.length - 1 && (
                          <div style={{
                            width: '1px',
                            height: '24px',
                            background: `linear-gradient(to bottom, ${color}44, transparent)`,
                            marginTop: '2px',
                          }} />
                        )}
                      </div>

                      {/* Content card */}
                      <motion.div
                        className="flex-1 p-3"
                        style={{
                          background: isCurrent ? `${color}08` : 'rgba(11, 12, 14, 0.3)',
                          border: `1px solid ${isCurrent ? `${color}22` : 'rgba(255,255,255,0.03)'}`,
                          borderRadius: '6px',
                          backdropFilter: 'blur(20px)',
                        }}
                        animate={isCurrent ? {
                          scale: 1.02,
                          borderColor: `${color}44`,
                        } : {
                          scale: 1,
                        }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-[12px] font-mono" style={{
                            color,
                            fontWeight: 600,
                            letterSpacing: '0.05em',
                            textTransform: 'uppercase',
                          }}>
                            {step.label}
                          </span>
                          <span className="text-[12px]" style={{ color: '#6b7280', fontWeight: 400 }}>
                            {step.detail}
                          </span>
                          {isCurrent && (
                            <motion.span
                              className="ml-auto w-1.5 h-1.5 rounded-full"
                              style={{ background: color, boxShadow: `0 0 6px ${color}` }}
                              animate={{ opacity: [1, 0.2, 1] }}
                              transition={{ duration: 1, repeat: Infinity }}
                            />
                          )}
                        </div>
                      </motion.div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Confidence reveal */}
              {showConfidence && (
                <motion.div
                  className="flex items-center gap-4 mt-4 p-3"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  style={{
                    background: 'rgba(0, 255, 102, 0.04)',
                    border: '1px solid rgba(0, 255, 102, 0.1)',
                    borderRadius: '6px',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] text-[#8a8f98]" style={{ letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                      Confidence
                    </span>
                    <span className="text-[16px] font-mono font-bold" style={{ color: '#00ff66' }}>
                      97%
                    </span>
                  </div>
                  <div className="w-px h-6" style={{ background: 'rgba(255,255,255,0.06)' }} />
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] text-[#8a8f98]" style={{ letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                      Sources
                    </span>
                    {['HVAC Logs', 'Badge Access', 'WiFi Sensing'].map(src => (
                      <span key={src} className="px-2 py-0.5 text-[10px] font-mono"
                        style={{
                          background: 'rgba(0, 255, 102, 0.06)',
                          border: '1px solid rgba(0, 255, 102, 0.1)',
                          borderRadius: '4px',
                          color: '#00ff66',
                        }}
                      >
                        {src}
                      </span>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
