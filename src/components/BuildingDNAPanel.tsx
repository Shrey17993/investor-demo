"use client";

import { useTelemetryStore } from "../store/useTelemetryStore";
import { BrainCircuit } from 'lucide-react';

export function BuildingDNAPanel() {
  const dna = useTelemetryStore(s => s.buildingDNA);

  return (
    <div className="glass-panel p-5 flex flex-col">
      <div className="flex items-center gap-2 mb-4">
        <BrainCircuit size={12} style={{ color: '#00ff66' }} />
        <span className="hud-label">Building DNA</span>
      </div>

      <div className="flex items-baseline gap-1 mb-3">
        <span className="text-[28px] font-black font-mono accent-glow">{dna.daysLearned}</span>
        <span className="text-[12px] telemetry-metadata">days of learning</span>
      </div>

      <div className="flex flex-col gap-2 text-[12px]">
        <div className="flex justify-between">
          <span className="telemetry-metadata">Weekday Peak</span>
          <span style={{ color: '#e8e8e8', fontWeight: 500 }}>{dna.weekdayPeak}</span>
        </div>
        <div className="flex justify-between">
          <span className="telemetry-metadata">Weekend Occupancy</span>
          <span style={{ color: '#e8e8e8', fontWeight: 500 }}>{dna.weekendOccupancyPct}%</span>
        </div>
      </div>

      <div className="mt-3 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.03)' }}>
        <span className="hud-label mb-2 block">Unique Behaviors</span>
        <div className="flex flex-col gap-1.5">
          {dna.uniqueBehaviors.map((b, i) => (
            <div key={i} className="flex gap-2 text-[12px] leading-tight">
              <span style={{ color: '#00ff66' }}>→</span>
              <span style={{ color: '#8a8f98' }}>{b}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
