'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTelemetryStore } from '../store/useTelemetryStore';

const FREQ = [8, 7] as const;
const N = FREQ[0] * FREQ[1];

const COL = ['rgba(0,255,102,0.35)','rgba(179,136,255,0.35)','rgba(0,200,255,0.35)','rgba(255,200,0,0.35)'];

function NextAmplitude(): number {
  return Math.random() * 0.7 + 0.3;
}

function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number, data: Float32Array) {
  const cw = w / FREQ[1], ch = h / FREQ[0];
  ctx.clearRect(0, 0, w, h);
  for (let r = 0; r < FREQ[0]; r++) {
    for (let c = 0; c < FREQ[1]; c++) {
      const i = r * FREQ[1] + c;
      const amp = data[i] ?? 0.5;
      const colorIdx = Math.floor(amp * (COL.length - 1));
      const cx = c * cw + cw / 2;
      const cy = r * ch + ch / 2;
      const size = Math.max(6, cw * 0.35 * amp);
      ctx.beginPath();
      ctx.arc(cx, cy, size, 0, Math.PI * 2);
      ctx.fillStyle = COL[Math.min(colorIdx, COL.length - 1)];
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.font = `${Math.max(6, cw * 0.1)}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(`${(amp * 100).toFixed(0)}%`, cx, cy + size + 10);
    }
  }
}

function GridCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const data = useRef(new Float32Array(N).fill(0.5));
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    let raf: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      for (let i = 0; i < N; i++) data.current[i] = NextAmplitude();
      drawGrid(ctx, c.width, c.height, data.current);
      raf = setTimeout(() => tick(), 180);
    };
    tick();
    return () => clearTimeout(raf);
  }, []);
  return <canvas ref={ref} width={280} height={180} className="w-full rounded" style={{ background: 'rgba(0,0,0,0.2)' }} />;
}

function DopplerGraph() {
  const ref = useRef<HTMLCanvasElement>(null);
  const pts = useRef<number[]>(Array.from({ length: 80 }, () => 40 + Math.random() * 20));
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    let raf: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      pts.current.push(40 + Math.random() * 20);
      pts.current.shift();
      const w = c.width, h = c.height;
      ctx.clearRect(0, 0, w, h);
      const step = w / (pts.current.length - 1);
      ctx.beginPath();
      ctx.moveTo(0, h - pts.current[0]);
      for (let i = 1; i < pts.current.length; i++) {
        ctx.lineTo(i * step, h - pts.current[i]);
      }
      ctx.strokeStyle = '#00ff66';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(0,255,102,0.08)');
      grad.addColorStop(1, 'rgba(0,255,102,0)');
      ctx.fillStyle = grad;
      ctx.fill();

      raf = setTimeout(() => tick(), 150);
    };
    tick();
    return () => clearTimeout(raf);
  }, []);
  return <canvas ref={ref} width={280} height={64} className="w-full rounded" style={{ background: 'rgba(0,0,0,0.2)' }} />;
}

export function PhyLayerTerminal() {
  const phyLayerVisible = useTelemetryStore(s => s.phyLayerVisible);
  const togglePhyLayer = useTelemetryStore(s => s.togglePhyLayer);

  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).posthog) {
      (window as any).posthog.capture('phy_layer_toggled', { visible: phyLayerVisible });
    }
  }, [phyLayerVisible]);

  return (
    <AnimatePresence>
      {phyLayerVisible && (
        <>
          <motion.div
            className="fixed inset-0 z-[70]"
            style={{ background: 'rgba(8, 9, 10, 0.35)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={togglePhyLayer}
          />

          <motion.div
            className="fixed top-24 right-6 z-80 pointer-events-auto"
            style={{
              width: '300px',
              maxHeight: 'calc(100vh - 160px)',
              background: 'rgba(8, 9, 10, 0.92)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              border: '1px solid rgba(0, 255, 102, 0.06)',
              borderRadius: '10px',
              boxShadow: '0 16px 48px rgba(0,0,0,0.5), inset 0 1px 0 rgba(0,255,102,0.03)',
              overflow: 'hidden',
            }}
            initial={{ opacity: 0, x: 40, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.94 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-2.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
              <div className="flex items-center gap-2">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#00ff66" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 2L11 13"/>
                  <path d="M22 2l-7 20-4-9-9-4 20-7z"/>
                </svg>
                <span className="text-[9px] font-bold" style={{ color: '#00ff66', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  RAW PHY LAYER
                </span>
              </div>
              <span className="text-[9px] font-mono" style={{ color: '#3a3c40' }}>v2.4.1</span>
            </div>

            <div className="flex flex-col gap-3 p-4" style={{ overflowY: 'auto' }}>
              <div className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full" style={{ background: '#00ff66', boxShadow: '0 0 6px rgba(0,255,102,0.4)' }} />
                <span className="text-[10px] font-mono" style={{ color: '#8a8f98' }}>
                  ESP32 NODES: <span className="font-bold" style={{ color: '#e8e8e8' }}>142</span> ONLINE
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[8px] font-mono" style={{ color: '#4a4c50', letterSpacing: '0.06em' }}>
                    56-SUBCARRIER AMPLITUDE
                  </span>
                  <span className="text-[8px] font-mono" style={{ color: '#4a4c50' }}>
                    7 × 8
                  </span>
                </div>
                <GridCanvas />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[8px] font-mono" style={{ color: '#4a4c50', letterSpacing: '0.06em' }}>
                    DOPPLER SPREAD
                  </span>
                  <span className="text-[8px] font-mono" style={{ color: '#4a4c50' }}>
                    Δf ≈ 0.14 Hz
                  </span>
                </div>
                <DopplerGraph />
              </div>

              <div className="flex items-center gap-3" style={{ borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px' }}>
                <div className="flex-1">
                  <div className="text-[8px] font-mono" style={{ color: '#3a3c40', letterSpacing: '0.04em' }}>PACKET ERROR</div>
                  <div className="text-[11px] font-mono font-bold" style={{ color: '#e8e8e8' }}>0.004%</div>
                </div>
                <div className="flex-1">
                  <div className="text-[8px] font-mono" style={{ color: '#3a3c40', letterSpacing: '0.04em' }}>MEAN RSSI</div>
                  <div className="text-[11px] font-mono font-bold" style={{ color: '#e8e8e8' }}>-58 dBm</div>
                </div>
                <div className="flex-1">
                  <div className="text-[8px] font-mono" style={{ color: '#3a3c40', letterSpacing: '0.04em' }}>SNR</div>
                  <div className="text-[11px] font-mono font-bold" style={{ color: '#00ff66' }}>24.7 dB</div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
