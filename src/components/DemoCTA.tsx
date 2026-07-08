'use client';

import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { runInvestorDemo } from '../utils/demoSequence';

export function DemoCTA() {
  return (
    <motion.div
      className="absolute bottom-32 left-1/2 -translate-x-1/2 z-40 pointer-events-auto"
      initial={{ opacity: 0, y: 24, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.button
        onClick={runInvestorDemo}
        className="flex items-center gap-4 px-6 py-3"
        style={{
          background: 'linear-gradient(135deg, rgba(0,255,102,0.08) 0%, rgba(0,255,102,0.02) 100%)',
          border: '1px solid rgba(0,255,102,0.12)',
          borderRadius: '8px',
          color: '#e8e8e8',
          cursor: 'pointer',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
        }}
        animate={{
          boxShadow: [
            '0 0 24px rgba(0,255,102,0.04)',
            '0 0 48px rgba(0,255,102,0.12)',
            '0 0 24px rgba(0,255,102,0.04)',
          ],
        }}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        whileHover={{ scale: 1.02, borderColor: 'rgba(0,255,102,0.25)', boxShadow: '0 0 48px rgba(0,255,102,0.15)' }}
        whileTap={{ scale: 0.97 }}
      >
        <motion.div
          style={{
            width: '28px', height: '28px', borderRadius: '6px',
            background: 'rgba(0,255,102,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
          animate={{ background: ['rgba(0,255,102,0.1)', 'rgba(0,255,102,0.05)', 'rgba(0,255,102,0.1)'] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Play size={12} fill="#00ff66" stroke="#00ff66" />
        </motion.div>
        <div className="flex flex-col items-start gap-0.5">
          <span style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', lineHeight: 1.2 }}>
            Play Guided Pitch Tour
          </span>
          <span style={{ fontSize: '9px', color: '#6b6e74', letterSpacing: '0.04em', fontWeight: 400 }}>
            2 min 40 sec · Interactive walkthrough
          </span>
        </div>
      </motion.button>

      <motion.div
        className="text-center mt-3 text-[10px] font-mono"
        style={{ color: '#4a4c50', letterSpacing: '0.06em' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
      >
        <span className="flex items-center justify-center gap-2">
          <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#3a3c40" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          ~3 min — press Esc to skip at any time
        </span>
      </motion.div>
    </motion.div>
  );
}
