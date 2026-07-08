"use client";

import { useState } from "react";
import { useTelemetryStore } from "../store/useTelemetryStore";
import { Cpu, Box, Maximize, ChevronDown, Calendar, Zap, AlertTriangle } from 'lucide-react';

export function HUDCenter() {
  const [viewTab, setViewTab] = useState('3D TWIN');
  const setHighlightFloor = useTelemetryStore(s => s.setHighlightFloor);
  const flyTo = useTelemetryStore(s => s.flyTo);
  const activeTimeMode = useTelemetryStore(s => s.activeTimeMode);
  const setActiveTimeMode = useTelemetryStore(s => s.setActiveTimeMode);
  const predictionRisks = useTelemetryStore(s => s.predictionRisks);
  const setShowHeatmap = useTelemetryStore(s => s.setShowHeatmap);

  return (
    <div className="flex-1 relative pointer-events-none">
      {/* Top Toggles */}
      <div className="absolute top-5 left-1/2 -translate-x-1/2 glass-panel-floating flex items-center p-1 pointer-events-auto animate-glass-in"
      >
        {(['LIVE', 'TODAY', 'TOMORROW', 'NEXT WEEK'] as const).map(m => {
          const modeKey = m === 'NEXT WEEK' ? 'NEXT_WEEK' : m;
          const isActive = activeTimeMode === modeKey;
          const riskCount = modeKey === activeTimeMode ? predictionRisks.filter(r => r.severity === 'high').length : 0;
          return (
           <button
             key={m}
             onClick={() => setActiveTimeMode(modeKey)}
             className={`px-6 py-1.5 text-[12px] transition-all duration-200 flex items-center gap-1 ${
               isActive ? 'text-[#e8e8e8]' : 'telemetry-metadata'
             }`}
             style={{
               background: isActive ? 'rgba(0, 255, 102, 0.06)' : 'transparent',
               border: 'none',
               borderRadius: '4px',
               letterSpacing: '0.05em',
               textTransform: 'uppercase',
               fontWeight: isActive ? 500 : 400,
             }}
           >
             {m === 'LIVE' && <span style={{ width: '6px', height: '6px', background: isActive ? '#00ff66' : '#8a8f98', borderRadius: '50%', display: 'inline-block', marginRight: '4px', boxShadow: isActive ? '0 0 6px rgba(0,255,102,0.6)' : 'none' }}/>} {m}
             {riskCount > 0 && (
               <span style={{ color: 'var(--color-danger)', fontSize: '10px', fontWeight: 600, marginLeft: '2px' }}>
                 ({riskCount})
               </span>
             )}
           </button>
          );
        })}
        <div style={{ width: '1px', height: '16px', background: 'rgba(255, 255, 255, 0.03)', margin: '0 8px' }} />
        <button className="px-4 py-1.5 text-[12px] telemetry-metadata flex items-center gap-2"
          style={{
            background: 'transparent',
            border: 'none',
            borderRadius: '4px',
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
          }}
        >
          <Cpu size={12} /> PREDICT <span className="text-[12px]">+</span>
        </button>
      </div>

      {/* View Tabs */}
      <div className="absolute top-[72px] left-8 flex items-center gap-6 text-[12px] telemetry-metadata pointer-events-auto animate-glass-in" style={{ letterSpacing: '0.05em', textTransform: 'uppercase' }}>
         <span className="mr-2 hud-label" style={{ fontWeight: 500 }}>VIEW</span>
          {(['3D TWIN', 'HEAT MAP', 'SYSTEMS', 'FLOORS'] as const).map(v => (
            <button key={v} onClick={() => { setViewTab(v); setShowHeatmap(v === 'HEAT MAP'); }}
              className="flex items-center gap-1.5 transition-all duration-200 bg-transparent border-none p-0 text-[12px] font-sans"
              style={{
                cursor: 'pointer',
                color: viewTab === v ? '#00ff66' : '#8a8f98',
                fontWeight: viewTab === v ? 500 : 400,
                textShadow: viewTab === v ? '0 0 8px rgba(0,255,102,0.2)' : 'none',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}>
              <Box size={10} /> {v}
            </button>
          ))}
      </div>

      {/* Zone Selector */}
      <div className="absolute top-[72px] right-8 flex items-center gap-2 pointer-events-auto animate-glass-in">
        <span className="text-[12px] telemetry-metadata" style={{ letterSpacing: '0.05em', textTransform: 'uppercase', fontWeight: 500 }}>ZONE</span>
        <div className="flex items-center gap-4 px-3 py-1.5"
            style={{
              background: 'rgba(11, 12, 14, 0.45)',
              border: '1px solid rgba(255, 255, 255, 0.04)',
              borderRadius: '8px',
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)',
            }}
        >
          <span className="text-[12px] text-[#e8e8e8]" style={{ fontWeight: 500 }}>All Zones</span>
          <ChevronDown size={12} style={{ color: '#8a8f98' }} />
        </div>
        <div className="w-7 h-7 flex items-center justify-center"
            style={{
              background: 'rgba(11, 12, 14, 0.45)',
              border: '1px solid rgba(255, 255, 255, 0.04)',
              borderRadius: '8px',
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)',
            }}
        >
          <Maximize size={12} style={{ color: '#8a8f98' }} />
        </div>
      </div>

       {/* Floor Indicators */}
       <div className="absolute right-8 top-1/2 -translate-y-1/2 glass-panel-floating flex flex-col gap-1 pointer-events-auto animate-glass-in p-2"
      >
         <div className="text-[12px] telemetry-metadata mb-1 text-center" style={{ fontWeight: 500, letterSpacing: '0.05em' }}>RF</div>
         {['12','11','10','9','8','7','6','5','4','3','2','1','G','B1'].map((label, i) => {
           const floorNum = i === 13 ? -1 : i === 12 ? 0 : 12 - i;
           const isHighlighted = floorNum === 11;
           return (
               <button key={i}
                 className="w-8 h-6 flex items-center justify-center text-[12px] transition-all duration-200 font-sans bg-transparent"
                 style={{
                   background: isHighlighted ? 'rgba(0, 255, 102, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                   border: `1px solid ${isHighlighted ? 'rgba(0, 255, 102, 0.15)' : 'rgba(255, 255, 255, 0.03)'}`,
                   borderLeft: isHighlighted ? '2px solid #00ff66' : '1px solid rgba(255, 255, 255, 0.03)',
                   borderRadius: '4px',
                   color: isHighlighted ? '#00ff66' : '#8a8f98',
                   cursor: 'pointer',
                   fontWeight: 500,
                   padding: 0,
                 }}
                 onMouseEnter={() => setHighlightFloor(floorNum)}
                 onMouseLeave={() => setHighlightFloor(null)}
                 onClick={() => flyTo([0, floorNum * 3.5 + 8, 16], [0, floorNum * 3.5, 0])}>
                 {label}
               </button>
           );
         })}
      </div>

      {/* Timeline */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[80%] max-w-[800px] pointer-events-auto animate-glass-in">
         <div className="flex items-center gap-6 glass-panel-floating p-2 px-6"
         >
           <span className="flex items-center gap-2 text-[12px] shrink-0" style={{ letterSpacing: '0.05em', textTransform: 'uppercase', fontWeight: 500, color: '#00ff66' }}>
              <Zap size={12} strokeWidth={1.5} style={{ color: '#00ff66' }} /> LIVE
           </span>

           <div className="flex-1 relative h-1" style={{ background: 'rgba(255, 255, 255, 0.06)', borderRadius: '4px', display: 'flex', alignItems: 'center' }}>
             <div className="absolute left-0 h-full" style={{ width: '45%', background: 'linear-gradient(90deg, #00ff66, #00bcd4)', borderRadius: '4px' }} />
             <div className="absolute" style={{ left: '45%', width: '3px', height: '14px', background: '#00ff66', borderRadius: '2px', transform: 'translateX(-50%)', cursor: 'pointer', boxShadow: '0 0 6px rgba(0,255,102,0.5)' }} />
             <div className="absolute" style={{ left: '20%', width: '5px', height: '5px', background: '#8a8f98', borderRadius: '50%' }} />
             <div className="absolute" style={{ left: '40%', width: '5px', height: '5px', background: '#8a8f98', borderRadius: '50%' }} />
           </div>

           <div className="flex items-center gap-2 shrink-0 ml-4">
             <button className="px-3 py-1 text-[12px] transition-all duration-200" style={{
               background: 'rgba(0, 255, 102, 0.08)',
               color: '#00ff66',
               border: '1px solid rgba(0, 255, 102, 0.15)',
               borderRadius: '4px',
               letterSpacing: '0.05em',
               fontWeight: 500,
             }}>24H</button>
             <button className="px-3 py-1 text-[12px] telemetry-metadata transition-all duration-200 hover:text-[#e8e8e8]" style={{
               background: 'transparent',
               border: 'none',
               borderRadius: '4px',
               letterSpacing: '0.05em',
               cursor: 'pointer',
             }}>7D</button>
             <button className="px-3 py-1 text-[12px] telemetry-metadata transition-all duration-200 hover:text-[#e8e8e8]" style={{
               background: 'transparent',
               border: 'none',
               borderRadius: '4px',
               letterSpacing: '0.05em',
               cursor: 'pointer',
             }}>30D</button>
             <div style={{ width: '1px', height: '16px', background: 'rgba(255, 255, 255, 0.03)', margin: '0 4px' }} />
             <Calendar size={14} style={{ color: '#8a8f98', cursor: 'pointer' }} className="hover:text-[#00ff66] transition-colors" />
           </div>
         </div>
      </div>
    </div>
  );
}
