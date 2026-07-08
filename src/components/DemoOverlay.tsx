"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { useTelemetryStore } from '../store/useTelemetryStore';
import { Play, SkipForward, X } from 'lucide-react';

const DEMO_STEPS = [
  { act: 1, label: 'Building Wakes Up', description: 'Phasor AI scans and activates the building' },
  { act: 2, label: 'AI Finds Problems', description: 'HVAC waste detected on Floor 11 — ₹58,900/day' },
  { act: 3, label: 'AI Explains WHY', description: 'Reasoning chain reveals the causal path' },
  { act: 4, label: 'AI Predicts Tomorrow', description: '38°C forecast — pre-cooling recommended' },
  { act: 5, label: 'What-If Simulation', description: 'Drag occupancy and watch the building react' },
  { act: 6, label: 'Portfolio View', description: '27 buildings — Building 14 needs attention' },
  { act: 7, label: 'Ask the AI', description: '"Why is electricity high?" — watch it reason' },
  { act: 8, label: 'The Vision', description: '10,000 Buildings · One Intelligence' },
];

export function DemoOverlay() {
  const demoActive = useTelemetryStore(s => s.demoActive);
  const demoStep = useTelemetryStore(s => s.demoStep);
  const setDemoStep = useTelemetryStore(s => s.setDemoStep);
  const setDemoActive = useTelemetryStore(s => s.setDemoActive);

  if (!demoActive) return null;

  const current = DEMO_STEPS[demoStep] || DEMO_STEPS[0];
  const progress = ((demoStep + 1) / DEMO_STEPS.length) * 100;

  return (
    <AnimatePresence>
      {demoActive && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.4 }}
          className="absolute bottom-20 left-1/2 -translate-x-1/2 z-50 pointer-events-auto"
          style={{
            background: 'rgba(11, 12, 14, 0.85)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(0, 255, 102, 0.1)',
            borderRadius: '8px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6)',
            padding: '16px 20px',
            minWidth: '360px',
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Play size={12} style={{ color: '#00ff66' }} />
              <span style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#00ff66' }}>
                Investor Demo
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono" style={{ fontSize: '12px', color: '#8a8f98' }}>
                Step {demoStep + 1}/{DEMO_STEPS.length}
              </span>
              <button
                onClick={() => {
                  if (demoStep < DEMO_STEPS.length - 1) {
                    setDemoStep(demoStep + 1);
                  }
                }}
                className="glass-button"
                style={{ padding: '2px 6px', fontSize: '10px' }}
              >
                <SkipForward size={10} />
              </button>
              <button
                onClick={() => setDemoActive(false)}
                className="glass-button"
                style={{ padding: '2px 6px', fontSize: '10px' }}
              >
                <X size={10} />
              </button>
            </div>
          </div>

          <motion.div
            key={demoStep}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#e8e8e8', marginBottom: '2px' }}>
              {current.label}
            </div>
            <div style={{ fontSize: '12px', color: '#8a8f98' }}>
              {current.description}
            </div>
          </motion.div>

          <div className="mt-3" style={{ height: '2px', background: 'rgba(255, 255, 255, 0.06)', borderRadius: '1px', overflow: 'hidden' }}>
            <motion.div
              className="h-full"
              style={{
                background: 'linear-gradient(90deg, #00ff66, #22c55e)',
                borderRadius: '1px',
                width: `${progress}%`,
                boxShadow: '0 0 8px rgba(0,255,102,0.3)',
              }}
              layout
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
            {/* Pulsing dot at progress head */}
            <motion.div
              className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
              style={{
                background: '#00ff66',
                boxShadow: '0 0 8px rgba(0,255,102,0.6)',
                left: `${progress}%`,
                marginLeft: '-4px',
              }}
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
