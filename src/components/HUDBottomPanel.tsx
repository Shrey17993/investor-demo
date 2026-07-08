"use client";

import { SimulationPanel } from "./SimulationPanel";
import { AnimatedNumber } from "./AnimatedNumber";
import { useTelemetryStore } from "../store/useTelemetryStore";
import { TrendingUp, Settings, ThermometerSnowflake, Zap, Lock, Video, Flame, AlertTriangle, AlertCircle } from 'lucide-react';

export function HUDBottomPanel() {
  const predictions = useTelemetryStore(s => s.predictions);
  const predictionRisks = useTelemetryStore(s => s.predictionRisks);
  const activeTimeMode = useTelemetryStore(s => s.activeTimeMode);
  const massExitActive = useTelemetryStore(s => s.massExitActive);

  const modeLabels: Record<string, string> = {
    LIVE: 'Live Metrics',
    TODAY: 'Today Projection',
    TOMORROW: 'Predicted Tomorrow',
    NEXT_WEEK: 'Next Week Forecast',
  };

  const topPredictions = predictions.slice(0, 3);

  return (
    <div className="h-[100px] glass-panel-floating shrink-0 flex pointer-events-auto w-[calc(100%-40px)] mx-5 mb-3 animate-glass-in"
    >
      <SimulationPanel />

      {/* Dynamic Predictions */}
      <div className="w-[320px] p-5 flex flex-col"
        style={{ borderRight: '1px solid rgba(255, 255, 255, 0.03)' }}
      >
        <span className="hud-label mb-3">
          <TrendingUp size={10} className="inline mr-1.5" style={{ color: '#00ff66' }} />
          {modeLabels[activeTimeMode] || 'Predictions'}
        </span>
        <div className="flex items-end justify-between flex-1 gap-4">
          {topPredictions.map(p => {
            const trendColor = p.trend === 'up' ? 'var(--color-danger)' : p.trend === 'down' ? '#22c55e' : '#8a8f98';
            const trendArrow = p.trend === 'up' ? '▲' : p.trend === 'down' ? '▼' : '◆';
            return (
              <div key={p.metric} className="flex flex-col flex-1">
                <span className="hud-meta mb-1">{p.metric}</span>
                <span className="text-[14px] font-bold font-mono" style={{ color: '#e8e8e8' }}>
                  {p.value} <span className="text-[12px] telemetry-metadata">{p.unit}</span>
                </span>
                <span className="text-[12px] mt-0.5 flex items-center gap-1" style={{ color: trendColor, fontWeight: 500 }}>
                  {p.delta && <>{trendArrow} {p.delta}</>}
                  <span className="telemetry-metadata ml-1" style={{ fontWeight: 400, color: '#8a8f98' }}>{p.confidence}%</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Risks Section */}
      <div className="w-[200px] p-5 flex flex-col"
        style={{ borderRight: '1px solid rgba(255, 255, 255, 0.03)' }}
      >
        <span className="hud-label mb-3">Risks</span>
        <div className="flex flex-col gap-1.5 flex-1 justify-center">
          {predictionRisks.slice(0, 2).map((risk, i) => (
            <div key={i} className="flex items-start gap-2">
              {risk.severity === 'high' ? (
                <AlertTriangle size={10} style={{ color: 'var(--color-danger)', marginTop: '2px', flexShrink: 0 }} />
              ) : (
                <AlertCircle size={10} style={{ color: '#f59e0b', marginTop: '2px', flexShrink: 0 }} />
              )}
              <div className="flex flex-col">
                <span className="text-[12px]" style={{ color: risk.severity === 'high' ? 'var(--color-danger)' : '#e8e8e8', fontWeight: 500 }}>{risk.label}</span>
                <span className="text-[12px] telemetry-metadata">{risk.detail}</span>
              </div>
            </div>
          ))}
          {predictionRisks.length === 0 && (
            <span className="text-[12px] telemetry-metadata">No risks identified</span>
          )}
        </div>
      </div>

      {/* Top Systems By Impact */}
      <div className="flex-1 p-5 flex flex-col"
        style={{ borderRight: '1px solid rgba(255, 255, 255, 0.03)' }}
      >
        <span className="hud-label mb-2">Top Systems By Impact</span>
        <div className="flex flex-col gap-1.5 w-full">
          {(massExitActive
            ? [
                { label: 'HVAC System', value: '₹0', pct: 0 },
                { label: 'Lighting System', value: '₹0', pct: 0 },
                { label: 'Plug Loads', value: '₹0', pct: 0 },
                { label: 'Others', value: '₹0', pct: 0 },
              ]
            : [
                { label: 'HVAC System', value: '₹1,26,000', pct: 68 },
                { label: 'Lighting System', value: '₹38,500', pct: 21 },
                { label: 'Plug Loads', value: '₹18,200', pct: 10 },
                { label: 'Others', value: '₹2,650', pct: 1 },
              ]
          ).map(sys => {
            const barClass = sys.pct >= 50 ? 'progress-warning' : sys.pct >= 20 ? 'progress-good' : '';
            return (
              <div key={sys.label} className="flex justify-between items-center text-[12px]">
                <span style={{ color: '#8a8f98', width: '96px' }}>{sys.label}</span>
                <div className="flex-1 h-[3px] mx-4" style={{ background: 'rgba(255, 255, 255, 0.06)', borderRadius: '4px' }}>
                  <div className={`h-full ${barClass}`} style={{ width: `${sys.pct}%`, borderRadius: '4px', boxShadow: sys.pct >= 50 ? '0 0 4px rgba(245,158,11,0.2)' : 'none' }} />
                </div>
                <span className="font-mono text-[#e8e8e8] w-16 text-right" style={{ fontWeight: 500 }}>{sys.value}</span>
                <span className="telemetry-metadata w-8 text-right">{sys.pct}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Integrations */}
      <div className="w-[220px] p-5 flex flex-col">
        <span className="hud-label mb-3">Integrations</span>
        <div className="flex justify-between items-center flex-1">
           {[
             { i: Settings, n: 'BMS' },
             { i: ThermometerSnowflake, n: 'HVAC' },
             { i: Zap, n: 'Lighting' },
             { i: Lock, n: 'Access' },
             { i: Video, n: 'CCTV' },
             { i: Flame, n: 'Fire' },
           ].map((sys, idx) => (
             <div key={idx} className="flex flex-col items-center gap-1.5 group">
               <div className="w-8 h-8 flex items-center justify-center transition-all duration-200 group-hover:border-[#00ff66]/30"
                 style={{ border: '1px solid rgba(255, 255, 255, 0.03)', borderRadius: '4px' }}>
                 <sys.i size={12} style={{ color: '#8a8f98' }} className="group-hover:text-[#00ff66] transition-colors" />
               </div>
               <span className="text-[12px]" style={{ color: '#8a8f98' }}>{sys.n}</span>
               <span className="flex items-center gap-1 text-[12px]" style={{ color: '#22c55e', fontWeight: 500 }}>
                 <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#22c55e' }} />
                 Connected
               </span>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
}
