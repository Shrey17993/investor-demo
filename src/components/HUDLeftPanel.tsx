"use client";

import { motion } from 'framer-motion';
import { useTelemetryStore } from "../store/useTelemetryStore";
import { ReasoningGraph } from "./ReasoningGraph";
import { AnimatedNumber } from "./AnimatedNumber";
import { AICuriosityPanel } from "./AICuriosityPanel";
import {
  Box, Zap, Sparkles, AlertTriangle, Flame, CheckCircle,
  ThermometerSnowflake, ArrowRight, Map, ChevronDown, Clock,
} from 'lucide-react';

export function HUDLeftPanel() {
  const flyTo = useTelemetryStore(s => s.flyTo);
  const setHighlightFloor = useTelemetryStore(s => s.setHighlightFloor);
  const setDimBuilding = useTelemetryStore(s => s.setDimBuilding);
  const recommendations = useTelemetryStore(s => s.recommendations);
  const activeSavings = useTelemetryStore(s => s.activeSavings);
  const optimizedSavings = useTelemetryStore(s => s.optimizedSavings);
  const expandedRecommendation = useTelemetryStore(s => s.expandedRecommendation);
  const toggleRecommendation = useTelemetryStore(s => s.toggleRecommendation);
  const startOptimization = useTelemetryStore(s => s.startOptimization);
  const isOptimizing = useTelemetryStore(s => s.isOptimizing);
  const enterPortfolio = useTelemetryStore(s => s.enterPortfolio);
  const energySavings = useTelemetryStore(s => s.energySavings);

  const activeRecs = recommendations.filter(r => r.status.type === 'active');
  const totalSavingsToday = activeSavings + optimizedSavings + energySavings;

  return (
    <div className="w-[320px] glass-panel-floating shrink-0 p-5 flex flex-col gap-5 overflow-y-auto hide-scrollbar pointer-events-auto ml-5 mb-2 mt-2 animate-glass-in"
    >
      {/* Mission Control */}
      <div className="glass-panel p-5">
        <span className="hud-label block mb-3">Mission Control</span>
        <span className="text-[14px] font-bold text-[#e8e8e8] block">Good Evening</span>
        <span className="telemetry-metadata text-[12px] mb-3 block">Here is what your building should do.</span>

        <div className="mt-3 mb-4">
          <div className="flex items-center gap-1 hud-label mb-1">
            <Sparkles size={10} style={{ color: '#f59e0b' }} /> AI Found Savings Today
          </div>
          <div className="text-[32px] font-bold leading-tight font-mono accent-glow">
            ₹<AnimatedNumber value={totalSavingsToday} locale="en-IN" />
          </div>
          <div className="hud-meta mt-1">Across {activeRecs.length} issues · Cost: ₹{totalSavingsToday.toLocaleString('en-IN')}/day</div>
        </div>

        <motion.button
          onClick={startOptimization}
          disabled={isOptimizing || activeRecs.length === 0}
          className="glass-button w-full py-2.5"
          style={{
            fontSize: '12px',
            fontWeight: 600,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
          }}
          whileHover={!isOptimizing && activeRecs.length > 0 ? {
            boxShadow: '0 0 20px rgba(0, 255, 102, 0.2)',
            borderColor: 'rgba(0, 255, 102, 0.3)',
          } : {}}
          animate={!isOptimizing && activeRecs.length > 0 ? {
            boxShadow: ['0 0 8px rgba(0, 255, 102, 0.1)', '0 0 16px rgba(0, 255, 102, 0.2)', '0 0 8px rgba(0, 255, 102, 0.1)'],
          } : {}}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Zap size={14} strokeWidth={1.5} style={{ color: '#00ff66' }} />
          <span>OPTIMIZE BUILDING</span>
          <span style={{ color: '#8a8f98', fontWeight: 400 }}>({activeRecs.length})</span>
        </motion.button>
      </div>

      <AICuriosityPanel />

      {/* Today's Priority — Top 5, others dimmed */}
      <div className="glass-panel p-5 flex flex-col">
        <span className="hud-label mb-5">Today's Priority</span>

        <div className="flex flex-col gap-3">
          {activeRecs.slice(0, 5).map((item, idx) => (
            <button key={item.id}
              onClick={() => {
                toggleRecommendation(item.id);
                flyTo(
                  [item.position[0] + 8, item.position[1] + 5, item.position[2] + 8],
                  item.position
                );
                setHighlightFloor(item.floor);
                setDimBuilding(true);
              }}
              className="flex justify-between items-center p-2 transition-all duration-200 w-full text-left bg-transparent border-none font-sans"
              style={{
                background: expandedRecommendation === item.id ? 'rgba(0, 255, 102, 0.04)' : 'transparent',
                border: `1px solid ${expandedRecommendation === item.id ? 'rgba(0, 255, 102, 0.15)' : 'rgba(255, 255, 255, 0.03)'}`,
                borderRadius: '4px',
                cursor: 'pointer',
                opacity: idx >= 5 ? 0.4 : 1,
              }}
              onMouseEnter={(e) => { if (expandedRecommendation !== item.id) { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0, 255, 102, 0.1)'; (e.currentTarget as HTMLElement).style.background = 'rgba(255, 255, 255, 0.02)'; }}}
              onMouseLeave={(e) => { if (expandedRecommendation !== item.id) { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255, 255, 255, 0.03)'; (e.currentTarget as HTMLElement).style.background = 'transparent'; }}}
            >
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 flex items-center justify-center" style={{ border: '1px solid rgba(255, 255, 255, 0.03)', borderRadius: '4px' }}>
                  <IconRenderer name={item.icon} size={12} color="#8a8f98" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[12px] text-[#e8e8e8]" style={{ fontWeight: 500 }}>{item.title}</span>
                  <span className="text-[12px] telemetry-metadata">Cost: ₹{item.savings.toLocaleString('en-IN')}/day</span>
                </div>
              </div>
              <span className="text-[12px] font-mono" style={{ color: '#00ff66', fontWeight: 500 }}>₹{item.savings.toLocaleString('en-IN')}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Expanded Reasoning with AI Memory */}
      <ExpandedReasoning />

      {/* Building Health Score */}
      <div className="glass-panel p-5 flex flex-col">
        <span className="hud-label mb-5 block">Building Health Score</span>

        <div className="flex items-center gap-6 mb-4">
          <div className="relative w-[72px] h-[72px] flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" style={{ filter: 'drop-shadow(0 0 6px rgba(0,255,102,0.25))' }}>
              <circle cx="36" cy="36" r="32" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
              <circle cx="36" cy="36" r="32" fill="none" stroke="url(#scoreGradient)" strokeWidth="6"
                strokeDasharray="201" strokeDashoffset="8" strokeLinecap="round" />
              <defs>
                <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#00ff66" />
                  <stop offset="100%" stopColor="#00bcd4" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
              <span className="text-[24px] font-black leading-none accent-glow">96</span>
              <span className="hud-meta mt-1" style={{ color: '#00ff66' }}>Excellent</span>
            </div>
          </div>
          <div className="flex-1 h-[40px]">
            <svg width="100%" height="100%" viewBox="0 0 100 40" preserveAspectRatio="none">
              <defs>
                <linearGradient id="sparklineGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#00ff66" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#00ff66" stopOpacity="1" />
                </linearGradient>
              </defs>
              <path d="M0,30 L15,25 L30,35 L45,20 L60,10 L75,15 L90,5 L100,8"
                fill="none" stroke="url(#sparklineGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
                style={{ filter: 'drop-shadow(0 0 3px rgba(0,255,102,0.3))' }} />
            </svg>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {[
            { label: 'Energy', val: 94 },
            { label: 'Security', val: 99 },
            { label: 'Comfort', val: 91 },
            { label: 'Maintenance', val: 95 },
            { label: 'Utilization', val: 88 }
          ].map(s => {
            const barClass = s.val >= 90 ? 'progress-excellent' : s.val >= 75 ? 'progress-good' : s.val >= 60 ? 'progress-warning' : 'progress-critical';
            return (
              <div key={s.label} className="flex items-center gap-3">
                <span className="text-[12px] telemetry-metadata w-[70px]">{s.label}</span>
                <div className="flex-1 h-1" style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                   <div className={`h-full ${barClass}`} style={{ width: `${s.val}%`, borderRadius: '4px', boxShadow: s.val >= 90 ? '0 0 6px rgba(0,255,102,0.2)' : 'none' }} />
                </div>
                <span className="text-[12px] font-mono" style={{ color: s.val >= 90 ? '#00ff66' : '#e8e8e8', minWidth: '24px', textAlign: 'right' }}>{s.val}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Portfolio Trigger */}
      <button
        onClick={enterPortfolio}
        className="glass-button p-3 flex items-center gap-3 group"
        style={{
          fontSize: '12px',
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
          fontWeight: 500,
        }}
      >
        <div className="w-8 h-8 flex items-center justify-center group-hover:border-accent/30 transition-colors" style={{ border: '1px solid rgba(255, 255, 255, 0.03)', borderRadius: '4px' }}>
          <Map size={14} style={{ color: '#8a8f98' }} />
        </div>
        <div className="flex flex-col text-left">
          <span className="text-[12px]" style={{ fontWeight: 500, color: '#e8e8e8', letterSpacing: '0.05em' }}>Portfolio Intelligence</span>
          <span className="hud-meta">View all 27 buildings</span>
        </div>
        <ArrowRight size={12} style={{ color: '#8a8f98', marginLeft: 'auto' }} className="group-hover:translate-x-0.5 transition-transform" />
      </button>

      {/* User Profile */}
      <div className="flex justify-between items-center p-3"
        style={{
          background: 'rgba(11, 12, 14, 0.4)',
          border: '1px solid rgba(255, 255, 255, 0.03)',
          borderRadius: '4px',
          marginTop: 'auto',
        }}
      >
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 flex items-center justify-center text-[10px] text-[#e8e8e8]"
            style={{ background: 'rgba(255, 255, 255, 0.06)', borderRadius: '50%' }}>
            FM
          </div>
          <div className="flex flex-col">
            <span className="text-[12px] text-[#e8e8e8]" style={{ fontWeight: 500 }}>Facility Manager</span>
            <span className="text-[12px] telemetry-metadata">Commercial Buildings</span>
          </div>
        </div>
        <ChevronDown size={14} style={{ color: '#8a8f98' }} />
      </div>
    </div>
  );
}

function ExpandedReasoning() {
  const expandedRecommendation = useTelemetryStore(s => s.expandedRecommendation);
  const toggleRecommendation = useTelemetryStore(s => s.toggleRecommendation);
  const setHighlightFloor = useTelemetryStore(s => s.setHighlightFloor);
  const setDimBuilding = useTelemetryStore(s => s.setDimBuilding);
  const recommendations = useTelemetryStore(s => s.recommendations);

  if (!expandedRecommendation) return null;
  const rec = recommendations.find(r => r.id === expandedRecommendation);
  if (!rec) return null;

  return (
    <div className="animate-fade-in">
      <ReasoningGraph
        chain={rec.causalChain}
        confidence={rec.confidence}
        onClose={() => {
          toggleRecommendation(rec.id);
          setHighlightFloor(null);
          setDimBuilding(false);
        }}
      />

      {/* AI Memory section */}
      {rec.similarPastIssues.length > 0 && (
        <div className="mt-3 p-3"
          style={{
            background: 'rgba(11, 12, 14, 0.4)',
            border: '1px solid rgba(255, 255, 255, 0.03)',
            borderRadius: '4px',
          }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Clock size={10} style={{ color: '#00ff66' }} />
            <span className="hud-label">Building Memory</span>
          </div>
          {rec.similarPastIssues.slice(0, 2).map(mem => (
            <div key={mem.id} className="flex gap-2 mb-2 last:mb-0">
              <div className="w-1 h-full min-h-[40px]" style={{ background: 'rgba(0, 255, 102, 0.1)', borderRadius: '2px' }} />
              <div className="flex flex-col">
                <span className="text-[12px] text-[#e8e8e8]" style={{ fontWeight: 500 }}>
                  {mem.title}
                </span>
                <span className="text-[12px] telemetry-metadata">{mem.date}</span>
                <span className="text-[12px] mt-0.5" style={{ color: '#22c55e', fontWeight: 500 }}>
                  AI fixed: {mem.lessonLearned} · ₹{(mem.savingsAchieved / 1000).toFixed(1)}K saved
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function IconRenderer({ name, size, color }: { name: string; size: number; color: string }) {
  const p = { size, color };
  switch (name) {
    case 'alert-triangle': return <AlertTriangle {...p} />;
    case 'box': return <Box {...p} />;
    case 'flame': return <Flame {...p} />;
    case 'check-circle': return <CheckCircle {...p} />;
    case 'zap': return <Zap {...p} />;
    case 'thermometer': return <ThermometerSnowflake {...p} />;
    default: return <AlertTriangle {...p} />;
  }
}
