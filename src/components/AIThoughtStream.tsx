"use client";

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTelemetryStore } from "../store/useTelemetryStore";
import { Brain, ArrowLeftRight, BookOpen, Search, Beaker, type LucideIcon } from 'lucide-react';

const PHASE_ICON: Record<string, LucideIcon> = {
  thinking: Brain,
  comparing: ArrowLeftRight,
  learning: BookOpen,
  checking: Search,
  simulating: Beaker,
};

const PHASE_COLOR: Record<string, string> = {
  thinking: '#8a8f98',
  comparing: '#f59e0b',
  learning: '#00ff66',
  checking: '#22c55e',
  simulating: '#00bcd4',
};

export function AIThoughtStream() {
  const thought = useTelemetryStore(s => s.aiThought);
  const startCycle = useTelemetryStore(s => s.startAIThoughtCycle);

  useEffect(() => {
    const stop = startCycle();
    return stop;
  }, [startCycle]);

  if (!thought) return null;

  const Icon = PHASE_ICON[thought.phase] || Brain;
  const color = PHASE_COLOR[thought.phase] || '#8a8f98';

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={thought.text}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.3 }}
        className="flex items-center gap-2 text-[12px]"
      >
        <Icon size={10} style={{ color }} className="shrink-0" />
        <span style={{ color: '#e8e8e8', fontWeight: 500 }}>{thought.text}</span>
      </motion.div>
    </AnimatePresence>
  );
}
