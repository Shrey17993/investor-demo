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
import { Play } from 'lucide-react';

export function HUD() {
  const lowPowerMode = useTelemetryStore(s => s.lowPowerMode);
  const toggleLowPowerMode = useTelemetryStore(s => s.toggleLowPowerMode);
  const aiStatus = useTelemetryStore(s => s.aiStatus);
  const autoAnomalyActive = useTelemetryStore(s => s.autoAnomalyActive);
  const demoActive = useTelemetryStore(s => s.demoActive);
  const demoAct = useTelemetryStore(s => s.demoAct);

  const statusColors: Record<string, string> = {
    OBSERVING: '#8a8f98',
    LEARNING: '#f59e0b',
    REASONING: '#00ff66',
    PREDICTING: '#22c55e',
    OPTIMIZING: '#22c55e',
  };

  // Hide HUD panels during cinematic demo acts (1-3, 8) or when vision ending
  const cinematicActs = demoActive && (demoAct <= 3 || demoAct === 8);

  return (
    <div className="absolute inset-0 z-10 flex flex-col pointer-events-none select-none font-sans text-[#e8e8e8] overflow-hidden bg-transparent" style={{ letterSpacing: '0.05em' }}>
      {!cinematicActs && <HUDHeader />}

      {/* MAIN ROW */}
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

      {/* FOOTER BAR */}
      <div className="h-10 glass-panel-floating shrink-0 flex items-center justify-between px-5 pointer-events-auto mx-5 mb-3 animate-glass-in"
      >
        <div className="flex items-center gap-3" style={{ fontSize: '12px', color: '#8a8f98' }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: statusColors[aiStatus] || '#8a8f98', display: 'inline-block', boxShadow: `0 0 6px ${statusColors[aiStatus] || '#8a8f98'}` }} />
          <span>AI: <span style={{ fontWeight: 600, color: statusColors[aiStatus] || '#e8e8e8' }}>{aiStatus}</span></span>
          <span style={{ color: 'rgba(255,255,255,0.06)' }}>//</span>
          <span>{autoAnomalyActive ? 'Auto-detection active' : 'All systems operational'}</span>
        </div>
        <div className="flex items-center gap-4">
          {/* Hardware Status */}
          <div className="flex items-center gap-2 font-mono" style={{ fontSize: '12px', color: '#8a8f98', borderLeft: '1px solid rgba(255, 255, 255, 0.03)', paddingLeft: '16px' }}>
            <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: '#8a8f98' }} />
            <span>SENSING MESH: <span className="font-bold" style={{ color: '#e8e8e8' }}>142</span> NODES ONLINE</span>
            <span style={{ color: 'rgba(255,255,255,0.06)' }}>//</span>
            <span>IEEE 802.11bf ALIGNED</span>
          </div>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleLowPowerMode}
            className="glass-button"
            style={{ fontSize: '12px', padding: '4px 8px', letterSpacing: '0.05em', textTransform: 'uppercase', fontWeight: 500 }}
          >
            {lowPowerMode ? 'POWER SAVER' : 'HIGH QUALITY'}
          </button>
          <button
            onClick={runInvestorDemo}
            className="glass-button"
            style={{ fontSize: '12px', padding: '4px 12px', letterSpacing: '0.05em', textTransform: 'uppercase', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Play size={10} /> Play Investor Demo
          </button>
        </div>
      </div>
      </div>

    </div>
  );
}
