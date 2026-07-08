'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTelemetryStore } from '@/store/useTelemetryStore';

const PHASOR_SCAN_STREAMS = [
  { label: 'PARSING PHYSICAL LAYER MESH...', icon: '◆', duration: 0, section: 'init' },
  { label: 'ESTABLISHING EDGE NODE LINK...', icon: '◆', duration: 250, section: 'init' },
  { label: 'CONNECTING TO BUILDING SYSTEMS...', icon: '◈', duration: 500, section: 'sys' },
  { label: '  ✓ HVAC — AHU-7 through AHU-22', icon: '', duration: 750, section: 'sysok', indent: true },
  { label: '  ✓ Lighting — Zones A through G', icon: '', duration: 900, section: 'sysok', indent: true },
  { label: '  ✓ Security — 84 Access Points', icon: '', duration: 1050, section: 'sysok', indent: true },
  { label: '  ✓ Access Control — Floors B1-RF', icon: '', duration: 1200, section: 'sysok', indent: true },
  { label: '  ✓ Energy — Main + Sub 3/6/9/12', icon: '', duration: 1350, section: 'sysok', indent: true },
  { label: '  ✓ Elevators — 4 Shafts Online', icon: '', duration: 1500, section: 'sysok', indent: true },
  { label: '  ✓ Environmental — 28 Sensor Nodes', icon: '', duration: 1650, section: 'sysok', indent: true },
  { label: 'SCANNING OCCUPANCY...', icon: '◈', duration: 1900, section: 'scan' },
  { label: '  FLOOR 09 — 42% Capacity', icon: '', duration: 2100, section: 'scan', indent: true },
  { label: '  FLOOR 11 — 12% Capacity', icon: '', duration: 2300, section: 'scan', indent: true },
  { label: '  FLOOR 02 — 86% Capacity', icon: '', duration: 2500, section: 'scan', indent: true },
  { label: 'ANALYZING 30-DAY HISTORICAL PATTERNS...', icon: '◈', duration: 2700, section: 'scan' },
  { label: 'APPLYING BEHAVIORAL LEARNING MODEL...', icon: '◈', duration: 3100, section: 'scan' },
  { label: 'RUNNING OPTIMIZATION PREDICTORS...', icon: '◈', duration: 3500, section: 'scan' },
  { label: 'REASONING...', icon: '◆', duration: 3900, section: 'reason' },
  { label: '✓ 8 Critical Opportunities Found — ₹4,01,300/DAY', icon: '✦', duration: 4500, section: 'found', highlight: true },
];

const ILLUMINATION_FLOORS = [
  'B1', 'G', 'F1', 'F2', 'F3', 'F4', 'F5',
  'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'RF',
];

export function AIScanOverlay() {
  const onboardingPhase = useTelemetryStore(s => s.onboardingPhase);
  const startAIScan = useTelemetryStore(s => s.startAIScan);
  const illuminatedFloors = useTelemetryStore(s => s.illuminatedFloors);
  const scanningProgress = useTelemetryStore(s => s.scanningProgress);
  const aiScanPhase = useTelemetryStore(s => s.aiScanPhase);

  const [visibleStreams, setVisibleStreams] = useState<string[]>([]);
  const [showSavings, setShowSavings] = useState(false);
  const [savingsCount, setSavingsCount] = useState(0);
  const [scanComplete, setScanComplete] = useState(false);
  const [showIllumination, setShowIllumination] = useState(false);

  useEffect(() => {
    if (onboardingPhase === 'idle') {
      startAIScan();
    }
  }, [onboardingPhase, startAIScan]);

  useEffect(() => {
    if (aiScanPhase !== 'scanning') return;
    const timers: NodeJS.Timeout[] = [];
    PHASOR_SCAN_STREAMS.forEach((stream) => {
      const timer = setTimeout(() => {
        setVisibleStreams(prev => [...prev, stream.label]);
      }, stream.duration);
      timers.push(timer);
    });
    return () => timers.forEach(clearTimeout);
  }, [aiScanPhase]);

  useEffect(() => {
    if (aiScanPhase === 'analyzing') {
      setScanComplete(true);
      const timer = setTimeout(() => setShowSavings(true), 800);
      return () => clearTimeout(timer);
    }
  }, [aiScanPhase]);

  useEffect(() => {
    if (!showSavings) return;
    const target = 401300;
    const duration = 2000;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const interval = setInterval(() => {
      current += increment;
      if (current >= target) {
        setSavingsCount(target);
        clearInterval(interval);
      } else {
        setSavingsCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(interval);
  }, [showSavings]);

  useEffect(() => {
    if (onboardingPhase === 'illuminating') setShowIllumination(true);
    if (onboardingPhase === 'activating' || onboardingPhase === 'complete') {
      const timer = setTimeout(() => setShowIllumination(false), 800);
      return () => clearTimeout(timer);
    }
  }, [onboardingPhase]);

  const shouldShow = onboardingPhase !== 'complete' && onboardingPhase !== 'idle';

  if (onboardingPhase === 'idle') return null;

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center pointer-events-auto"
          style={{ background: '#08090a' }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
        >
          {aiScanPhase === 'scanning' && (
            <>
              <motion.div
                className="absolute left-0 right-0 h-px top-0"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(0,255,102,0.3), transparent)', boxShadow: '0 0 12px rgba(0,255,102,0.15)' }}
                animate={{ translateY: ['0vh', '100vh', '0vh'] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
              />
              <motion.div
                className="absolute left-0 right-0 h-px top-0"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(0,255,102,0.08), transparent)' }}
                animate={{ translateY: ['-10vh', '110vh', '-10vh'] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'linear', delay: 1 }}
              />
            </>
          )}

          <div className="relative z-10 flex flex-col items-center gap-10 max-w-2xl w-full px-8">
            {/* Phasor Logo */}
            <motion.div
              className="flex items-center gap-3"
              animate={{ opacity: onboardingPhase === 'activating' ? 0.2 : 1 }}
              transition={{ duration: 0.5 }}
              style={{
                padding: '10px 16px',
                background: 'rgba(0, 255, 102, 0.02)',
                border: '1px solid rgba(0, 255, 102, 0.06)',
                borderRadius: '6px',
              }}
            >
              <span style={{ color: '#00ff66', fontSize: '14px', fontWeight: 700, letterSpacing: '0.2em' }}>PHASOR</span>
              <div style={{ width: '1px', height: '16px', background: 'rgba(0,255,102,0.06)' }} />
              <span className="text-[#e8e8e8] text-[12px]" style={{ letterSpacing: '0.1em', fontWeight: 400 }}>Spatial Intelligence</span>
            </motion.div>

            {/* Scanning Phase */}
            {!scanComplete && (
              <>
                <div className="flex items-center gap-3">
                  <motion.div
                    className="w-2 h-2 rounded-full"
                    style={{ background: '#00ff66', boxShadow: '0 0 6px rgba(0,255,102,0.4)' }}
                    animate={{ opacity: [1, 0.2, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                  <span className="text-[12px] text-[#8a8f98]" style={{ letterSpacing: '0.2em', fontWeight: 500, textTransform: 'uppercase' }}>AI Initializing</span>
                </div>

                <div className="w-full max-w-md flex items-center gap-3">
                  <div className="flex-1 h-px" style={{ background: 'rgba(255, 255, 255, 0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                    <motion.div
                      className="h-full"
                      style={{ background: '#00ff66', width: `${scanningProgress}%`, boxShadow: '0 0 8px rgba(0,255,102,0.3)' }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <span className="text-[11px] font-mono" style={{ color: '#8a8f98', minWidth: '32px', textAlign: 'right' }}>
                    {scanningProgress}%
                  </span>
                </div>

                <div className="flex flex-col gap-2.5 w-full max-w-sm">
                  {PHASOR_SCAN_STREAMS.map((stream, idx) => {
                    const isVisible = visibleStreams.includes(stream.label);
                    const isHighlight = stream.highlight;
                    const isSectionHeader = stream.section === 'sys' || stream.section === 'scan';
                    return (
                      <motion.div
                        key={stream.label}
                        className="flex items-center gap-2 text-[12px]"
                        style={{ paddingLeft: stream.indent ? '24px' : '0px' }}
                        initial={{ opacity: 0, x: -10 }}
                        animate={isVisible ? { opacity: 1, x: 0 } : { opacity: 0.15, x: -5 }}
                        transition={{ duration: 0.35 }}
                      >
                        <span style={{
                          color: isHighlight ? '#00ff66' : isVisible ? (stream.indent ? '#22c55e' : '#8a8f98') : '#4a4c50',
                          fontSize: '10px',
                          width: '14px',
                          textAlign: 'center',
                        }}>
                          {stream.indent ? '→' : isHighlight ? '✦' : isVisible ? (isSectionHeader ? '◆' : '◈') : stream.icon}
                        </span>
                        <span style={{
                          color: isHighlight ? '#00ff66' : isVisible ? '#e8e8e8' : '#4a4c50',
                          fontWeight: isHighlight ? 600 : isSectionHeader ? 500 : 400,
                          letterSpacing: isSectionHeader ? '0.05em' : 'normal',
                        }}>
                          {stream.label}
                        </span>
                      </motion.div>
                    );
                  })}
                </div>
              </>
            )}

            {/* Analysis Complete — Show Savings */}
            {scanComplete && !showIllumination && (
              <motion.div
                className="flex flex-col items-center gap-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
              >
                <motion.div
                  className="flex items-center gap-2.5"
                  style={{
                    padding: '6px 16px',
                    background: 'rgba(0, 255, 102, 0.04)',
                    border: '1px solid rgba(0, 255, 102, 0.08)',
                    borderRadius: '6px',
                  }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <motion.span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: '#00ff66', boxShadow: '0 0 6px rgba(0,255,102,0.4)' }}
                    animate={{ opacity: [1, 0.2, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                  <span className="text-[11px]" style={{ color: '#8a8f98', fontWeight: 500, letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                    Analysis Complete
                  </span>
                </motion.div>

                {showSavings && (
                  <motion.div
                    className="flex flex-col items-center gap-4"
                    initial={{ opacity: 0, scale: 0.92, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '8px',
                      padding: '6px 14px',
                      background: 'rgba(0, 255, 102, 0.04)',
                      border: '1px solid rgba(0, 255, 102, 0.08)',
                      borderRadius: '6px',
                    }}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#00ff66', boxShadow: '0 0 6px rgba(0,255,102,0.4)' }} />
                      <span className="text-[11px]" style={{ color: '#8a8f98', fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                        Potential Savings Today
                      </span>
                    </div>

                    <div className="flex items-start gap-0">
                      <span className="text-[#e8e8e8] text-[26px] font-bold mt-2 font-mono">₹</span>
                      <motion.span
                        className="text-[#00ff66] text-[68px] font-black leading-none tracking-tight"
                        style={{ fontFamily: 'var(--font-jetbrains), monospace', textShadow: '0 0 24px rgba(0,255,102,0.3)' }}
                      >
                        {savingsCount.toLocaleString('en-IN')}
                      </motion.span>
                    </div>

                    <div className="flex items-center gap-0">
                      <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.04)' }} />
                    </div>

                    <div className="flex gap-10">
                      {[
                        { label: 'Issues Found', value: '8' },
                        { label: 'Confidence', value: '94%' },
                        { label: 'Annual Impact', value: '₹3.2 Cr' },
                      ].map(item => (
                        <div key={item.label} className="flex flex-col items-center gap-1">
                          <span className="text-[#e8e8e8] text-[15px] font-bold font-mono">{item.value}</span>
                          <span className="text-[11px]" style={{ color: '#6b6e74', fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{item.label}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* Building Illumination */}
            {showIllumination && (
              <motion.div
                className="flex flex-col items-center gap-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
              >
                <motion.div
                  className="flex items-center gap-2.5"
                  style={{
                    padding: '6px 16px',
                    background: 'rgba(0, 255, 102, 0.04)',
                    border: '1px solid rgba(0, 255, 102, 0.08)',
                    borderRadius: '6px',
                  }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <motion.span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: '#00ff66', boxShadow: '0 0 6px rgba(0,255,102,0.4)' }}
                    animate={{ opacity: [1, 0.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                  <span className="text-[11px]" style={{ color: '#8a8f98', fontWeight: 500, letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                    Building Waking Up
                  </span>
                </motion.div>

                <div className="flex flex-col items-center gap-3 w-full max-w-xs">
                  <div className="flex flex-wrap gap-1.5 justify-center">
                    {ILLUMINATION_FLOORS.map((name, i) => (
                      <motion.div
                        key={i}
                        className="px-2 py-1 text-[10px] font-mono transition-all duration-300"
                        style={{
                          background: illuminatedFloors.includes(i)
                            ? 'rgba(0, 255, 102, 0.1)'
                            : 'rgba(255, 255, 255, 0.02)',
                          border: `1px solid ${
                            illuminatedFloors.includes(i)
                              ? 'rgba(0, 255, 102, 0.2)'
                              : 'rgba(255, 255, 255, 0.03)'
                          }`,
                          borderRadius: '4px',
                          color: illuminatedFloors.includes(i) ? '#00ff66' : '#4a4c50',
                        }}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={illuminatedFloors.includes(i) ? { opacity: 1, scale: 1 } : { opacity: 0.4, scale: 0.9 }}
                      >
                        {name}
                      </motion.div>
                    ))}
                  </div>

                  <div className="w-full h-px" style={{ background: 'rgba(255, 255, 255, 0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                    <motion.div
                      className="h-full"
                      style={{ background: '#00ff66' }}
                      animate={{ width: `${(illuminatedFloors.length / ILLUMINATION_FLOORS.length) * 100}%` }}
                      transition={{ duration: 0.2 }}
                    />
                  </div>

                  <motion.div className="text-[12px]" style={{ color: '#8a8f98', fontWeight: 500 }}>
                    {illuminatedFloors.length} / {ILLUMINATION_FLOORS.length} floors online
                  </motion.div>
                </div>
              </motion.div>
            )}
          </div>

          <div className="absolute bottom-8 left-8 flex items-center gap-2.5 text-[11px] font-mono" style={{ color: '#4a4c50', letterSpacing: '0.04em' }}>
            <motion.span
              className="w-1 h-1 rounded-full"
              style={{ background: onboardingPhase === 'illuminating' ? '#00ff66' : '#3a3c40' }}
              animate={{ opacity: [1, 0.2, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            PHASOR AI ENGINE
            {onboardingPhase === 'illuminating' && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ color: '#00ff66', fontWeight: 500 }}
              >
                · WAKING BUILDING
              </motion.span>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
