"use client";

import { motion } from 'framer-motion';
import { HUDHeader } from "./HUDHeader";
import { HUDLeftPanel } from "./HUDLeftPanel";
import { HUDRightPanel } from "./HUDRightPanel";
import { HUDBottomPanel } from "./HUDBottomPanel";
import { HUDCenter } from "./HUDCenter";
import { PortfolioView } from "./PortfolioView";
import { DemoOverlay } from "./DemoOverlay";
import { runInvestorDemo } from "../utils/demoSequence";
import { useTelemetryStore } from "../store/useTelemetryStore";
import { Play, Lock, Radio } from 'lucide-react';

export function HUD() {
  const lowPowerMode = useTelemetryStore(s => s.lowPowerMode);
  const toggleLowPowerMode = useTelemetryStore(s => s.toggleLowPowerMode);
  const aiStatus = useTelemetryStore(s => s.aiStatus);
  const autoAnomalyActive = useTelemetryStore(s => s.autoAnomalyActive);
  const demoActive = useTelemetryStore(s => s.demoActive);
  const demoAct = useTelemetryStore(s => s.demoAct);
  const privacyShieldActive = useTelemetryStore(s => s.privacyShieldActive);
  const phyLayerVisible = useTelemetryStore(s => s.phyLayerVisible);
  const togglePrivacyShield = useTelemetryStore(s => s.togglePrivacyShield);
  const togglePhyLayer = useTelemetryStore(s => s.togglePhyLayer);

  const statusColors: Record<string, string> = {
    OBSERVING: '#8a8f98',
    LEARNING: '#f59e0b',
    REASONING: '#00ff66',
    PREDICTING: '#22c55e',
    OPTIMIZING: '#22c55e',
  };

  const cinematicActs = demoActive && (demoAct <= 3 || demoAct === 8);

  const btnBase = {
    fontSize: '10px',
    padding: '6px 10px',
    letterSpacing: '0.06em',
    textTransform: 'uppercase' as const,
    fontWeight: 500,
    borderRadius: '6px',
    border: '1px solid rgba(255,255,255,0.04)',
    background: 'rgba(255,255,255,0.02)',
    color: '#8a8f98',
    cursor: 'pointer' as const,
    transition: 'all 0.15s ease',
    display: 'flex' as const,
    alignItems: 'center' as const,
    gap: '6px',
    lineHeight: 1,
    fontFamily: 'inherit',
  };

  return (
    <div className="absolute inset-0 z-10 flex flex-col pointer-events-none select-none font-sans text-[#e8e8e8] overflow-hidden bg-transparent" style={{ letterSpacing: '0.05em' }}>
      {!cinematicActs && <HUDHeader />}

      {!cinematicActs && (
        <div className="flex-1 flex overflow-hidden">
          <motion.div
            animate={{ y: [0, -2, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="flex"
          >
            <HUDLeftPanel />
          </motion.div>
          <motion.div
            animate={{ y: [0, -1, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
            className="flex-1 flex"
          >
            <HUDCenter />
          </motion.div>
          <motion.div
            animate={{ y: [0, -2, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
            className="flex"
          >
            <HUDRightPanel />
          </motion.div>
        </div>
      )}

      {!cinematicActs && (
        <motion.div
          animate={{ y: [0, -1, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        >
          <HUDBottomPanel />
        </motion.div>
      )}

      <div className="h-11 shrink-0 flex items-center justify-between px-5 pointer-events-auto mx-5 mb-3"
        style={{
          background: 'rgba(11, 12, 14, 0.55)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.03)',
          borderRadius: '8px',
        }}
      >
        <div className="flex items-center gap-4" style={{ fontSize: '11px', color: '#8a8f98' }}>
          <div className="flex items-center gap-2">
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: statusColors[aiStatus] || '#8a8f98', display: 'inline-block', boxShadow: `0 0 6px ${statusColors[aiStatus] || '#8a8f98'}` }} />
            <span>AI: <span style={{ fontWeight: 600, color: statusColors[aiStatus] || '#e8e8e8' }}>{aiStatus}</span></span>
          </div>
          <span style={{ color: 'rgba(255,255,255,0.04)' }}>/</span>
          <span style={{ color: '#6b6e74' }}>{autoAnomalyActive ? 'Auto-detection active' : 'All systems nominal'}</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 font-mono" style={{ fontSize: '10px', color: '#6b6e74', borderRight: '1px solid rgba(255,255,255,0.03)', paddingRight: '12px' }}>
            <span style={{ display: 'inline-block', width: '5px', height: '5px', borderRadius: '50%', background: '#3a3c40' }} />
            <span>142 NODES</span>
            <span style={{ color: 'rgba(255,255,255,0.04)' }}>/</span>
            <span>802.11bf</span>
          </div>

          <button
            onClick={togglePrivacyShield}
            style={{
              ...btnBase,
              color: privacyShieldActive ? '#b388ff' : '#8a8f98',
              borderColor: privacyShieldActive ? 'rgba(179,136,255,0.12)' : 'rgba(255,255,255,0.04)',
              background: privacyShieldActive ? 'rgba(179,136,255,0.06)' : 'rgba(255,255,255,0.02)',
            }}
            onMouseEnter={e => { if (!privacyShieldActive) { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}}
            onMouseLeave={e => { if (!privacyShieldActive) { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.04)'; }}}
          >
            <Lock size={10} /> Shield
          </button>
          <button
            onClick={togglePhyLayer}
            style={{
              ...btnBase,
              color: phyLayerVisible ? '#00ff66' : '#8a8f98',
              borderColor: phyLayerVisible ? 'rgba(0,255,102,0.12)' : 'rgba(255,255,255,0.04)',
              background: phyLayerVisible ? 'rgba(0,255,102,0.06)' : 'rgba(255,255,255,0.02)',
            }}
            onMouseEnter={e => { if (!phyLayerVisible) { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}}
            onMouseLeave={e => { if (!phyLayerVisible) { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.04)'; }}}
          >
            <Radio size={10} /> PHY
          </button>
          <button
            onClick={toggleLowPowerMode}
            style={{
              ...btnBase,
              color: lowPowerMode ? '#f59e0b' : '#8a8f98',
              borderColor: lowPowerMode ? 'rgba(245,158,11,0.12)' : 'rgba(255,255,255,0.04)',
              background: lowPowerMode ? 'rgba(245,158,11,0.06)' : 'rgba(255,255,255,0.02)',
            }}
            onMouseEnter={e => { if (!lowPowerMode) { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}}
            onMouseLeave={e => { if (!lowPowerMode) { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.04)'; }}}
          >
            {lowPowerMode ? 'Power Save' : 'High Quality'}
          </button>
          <button
            onClick={runInvestorDemo}
            style={{
              ...btnBase,
              padding: '6px 14px',
              color: '#e8e8e8',
              background: 'rgba(0, 255, 102, 0.06)',
              borderColor: 'rgba(0, 255, 102, 0.1)',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,255,102,0.1)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,255,102,0.06)'; }}
          >
            <Play size={10} /> Play Demo
          </button>
        </div>
      </div>
    </div>
  );
}
