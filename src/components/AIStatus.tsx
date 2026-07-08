"use client";

import { useEffect, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useTelemetryStore } from '@/store/useTelemetryStore';
import { FLOORS_COUNT, FLOOR_HEIGHT_CONST } from '@/store/useTelemetryStore';

const STATUS_COLORS: Record<string, string> = {
  OBSERVING: '#8a8f98',
  LEARNING: '#f59e0b',
  REASONING: '#00ff66',
  PREDICTING: '#22c55e',
  OPTIMIZING: '#22c55e',
};

export function AIScanningBadge() {
  const aiStatus = useTelemetryStore(s => s.aiStatus);
  const startAIStatusCycle = useTelemetryStore(s => s.startAIStatusCycle);
  const dotRef = useRef<HTMLSpanElement>(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const cleanup = startAIStatusCycle();
    return cleanup;
  }, [startAIStatusCycle]);

  useFrame((_, delta) => {
    timeRef.current += delta;
    if (dotRef.current) {
      const pulse = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(timeRef.current * 3));
      dotRef.current.style.opacity = String(pulse);
    }
  });

  const color = STATUS_COLORS[aiStatus] || '#8a8f98';

  return (
    <group position={[0, FLOORS_COUNT * FLOOR_HEIGHT_CONST + 8, -14]}>
      <Html center distanceFactor={45} style={{ pointerEvents: 'none' }} zIndexRange={[50, 0]}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(11, 12, 14, 0.85)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            borderRadius: '20px',
            padding: '6px 14px',
            fontFamily: 'var(--font-sans), system-ui, sans-serif',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            fontSize: '11px',
            fontWeight: 500,
            color: '#e8e8e8',
          }}
        >
          <span
            ref={dotRef}
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: color,
              boxShadow: `0 0 8px ${color}`,
              display: 'inline-block',
            }}
          />
          <span style={{ color: '#8a8f98' }}>AI STATUS</span>
          <span style={{ color, fontWeight: 700 }}>{aiStatus}</span>
        </div>
      </Html>
    </group>
  );
}
