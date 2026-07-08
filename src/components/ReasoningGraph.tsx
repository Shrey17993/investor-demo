'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ReasoningNode } from '@/types';

const NODE_COLORS: Record<ReasoningNode['type'], { bg: string; border: string; text: string }> = {
  observation: { bg: 'rgba(255, 255, 255, 0.03)', border: 'rgba(255, 255, 255, 0.06)', text: '#8a8f98' },
  event: { bg: 'rgba(245, 158, 11, 0.04)', border: 'rgba(245, 158, 11, 0.1)', text: '#f59e0b' },
  rule: { bg: 'rgba(0, 255, 102, 0.04)', border: 'rgba(0, 255, 102, 0.08)', text: '#00ff66' },
  conclusion: { bg: 'rgba(34, 197, 94, 0.04)', border: 'rgba(34, 197, 94, 0.1)', text: '#22c55e' },
};

const staggerVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: i * 0.15,
      duration: 0.4,
      ease: 'easeOut' as const,
    },
  }),
};

function NodeCard({ node, depth = 0, index = 0 }: { node: ReasoningNode; depth?: number; index?: number }) {
  const [expanded, setExpanded] = useState(depth < 2);
  const colors = NODE_COLORS[node.type];
  const hasChildren = node.children && node.children.length > 0;

  return (
    <motion.div
      className="relative"
      custom={index}
      variants={staggerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Vertical connector line */}
      {depth > 0 && (
        <div className="absolute left-[19px] top-0 bottom-1/2 w-px" style={{ background: 'rgba(255,255,255,0.03)' }} />
      )}

      <div className="flex items-start gap-3">
        {/* Timeline dot */}
        <div className="relative z-10 mt-2 shrink-0">
          <motion.div
            className="w-[10px] h-[10px] rounded-full"
            style={{
              background: colors.bg,
              border: '1px solid rgba(255, 255, 255, 0.06)',
            }}
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: 0.6, delay: index * 0.15 + 0.3 }}
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <motion.div
            className="p-2.5 border cursor-pointer transition-colors"
            style={{
              background: colors.bg,
              borderColor: colors.border,
              borderRadius: '4px',
            }}
            whileHover={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}
            onClick={() => hasChildren && setExpanded(!expanded)}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px]" style={{ color: colors.text, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {node.type}
              </span>
              {node.confidence !== undefined && (
                <span className="text-[12px] font-mono telemetry-metadata">{node.confidence}% conf</span>
              )}
            </div>
            <div className="text-[12px] text-[#e8e8e8] mt-1" style={{ lineHeight: '1.5', fontWeight: 500 }}>{node.label}</div>
            <div className="text-[12px] telemetry-metadata mt-0.5">{node.value}</div>
            {node.delta && (
              <div className="text-[12px] mt-1" style={{ color: colors.text, fontWeight: 500 }}>
                {node.delta}
              </div>
            )}
          </motion.div>

          {/* Children */}
          <AnimatePresence>
            {expanded && hasChildren && (
              <motion.div
                className="ml-2 pl-4 mt-2 space-y-2"
                style={{ borderLeft: '1px solid rgba(255,255,255,0.03)' }}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                {node.children.map((child, ci) => (
                  <NodeCard key={child.id} node={child} depth={depth + 1} index={index + ci + 1} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

interface ReasoningGraphProps {
  chain: ReasoningNode[];
  confidence: number;
  onClose?: () => void;
}

export function ReasoningGraph({ chain, confidence, onClose }: ReasoningGraphProps) {
  return (
    <div className="p-4"
      style={{
        background: 'rgba(11, 12, 14, 0.4)',
        border: '1px solid rgba(255, 255, 255, 0.03)',
        borderRadius: '4px',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-3" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)' }}>
        <div className="flex items-center gap-2">
          <span className="hud-label">Reasoning Chain</span>
          <div className="px-2 py-0.5 text-[12px] font-mono"
            style={{
              background: confidence >= 90 ? 'rgba(34, 197, 94, 0.08)' : 'rgba(0, 255, 102, 0.06)',
              border: `1px solid ${confidence >= 90 ? 'rgba(34, 197, 94, 0.15)' : 'rgba(0, 255, 102, 0.1)'}`,
              borderRadius: '4px',
              color: confidence >= 90 ? '#22c55e' : '#00ff66',
            }}
          >
            {confidence}% Confidence
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-[#8a8f98] text-[12px]" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>✕</button>
        )}
      </div>

      {/* Chain — staggered animated entrance */}
      <motion.div
        className="space-y-2"
        initial="hidden"
        animate="visible"
      >
        {chain.map((node, i) => (
          <div key={node.id} className="relative">
            {i > 0 && (
              <div className="absolute left-[19px] top-0 -mt-2 h-4 w-px" style={{ background: 'rgba(255, 255, 255, 0.03)' }} />
            )}
            <NodeCard node={node} depth={i > 0 ? 1 : 0} index={i} />
          </div>
        ))}
      </motion.div>

      {/* Legend */}
      <motion.div
        className="mt-4 pt-3 flex gap-4"
        style={{ borderTop: '1px solid rgba(255, 255, 255, 0.03)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 + chain.length * 0.15 }}
      >
        {Object.entries(NODE_COLORS).map(([key, val]) => (
          <div key={key} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: val.text, boxShadow: `0 0 4px ${val.border}` }} />
            <span className="text-[12px]" style={{ color: val.text, fontWeight: 500 }}>{key}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
