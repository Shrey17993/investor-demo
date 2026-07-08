"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { useTelemetryStore } from "../store/useTelemetryStore";
import { Lightbulb } from 'lucide-react';

export function AICuriosityPanel() {
  const curiosity = useTelemetryStore(s => s.aiCuriosity);

  return (
    <AnimatePresence>
      {curiosity && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.98 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="glass-panel p-4"
          style={{ borderColor: 'rgba(0, 255, 102, 0.1)' }}
        >
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb size={12} style={{ color: '#f59e0b' }} />
            <span className="hud-label" style={{ color: '#f59e0b' }}>AI Curiosity</span>
          </div>
          <div className="text-[13px]" style={{ color: '#e8e8e8', fontWeight: 500, lineHeight: '1.4' }}>
            {curiosity.label}
          </div>
          <div className="text-[12px] mt-1" style={{ color: '#8a8f98', lineHeight: '1.4' }}>
            {curiosity.detail}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
