"use client";

import { useEffect, useRef, useState } from 'react';
import { useTelemetryStore } from "../store/useTelemetryStore";
import { AnimatedNumber } from "./AnimatedNumber";
import { Zap, Leaf, Users, TrendingUp } from 'lucide-react';

export function HUDHeader() {
  const recommendations = useTelemetryStore(s => s.recommendations);
  const activeRecs = recommendations.filter(r => r.status.type === 'active');
  const energySavings = useTelemetryStore(s => s.energySavings);
  const activeSavings = useTelemetryStore(s => s.activeSavings);
  const optimizedSavings = useTelemetryStore(s => s.optimizedSavings);
  const heroSequenceActive = useTelemetryStore(s => s.heroSequenceActive);
  const wasteRef = useRef<HTMLDivElement>(null);
  const [clock, setClock] = useState('');

  const totalSavingsToday = activeSavings + optimizedSavings + energySavings;

  useEffect(() => {
    const update = () => {
      const d = new Date();
      const h = d.getHours().toString().padStart(2, '0');
      const m = d.getMinutes().toString().padStart(2, '0');
      const ampm = +h >= 12 ? 'PM' : 'AM';
      const h12 = ((+h % 12) || 12).toString().padStart(2, '0');
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      setClock(`${h12}:${m} ${ampm} · ${days[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`);
    };
    update();
    const interval = setInterval(update, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (heroSequenceActive && wasteRef.current) {
      wasteRef.current.style.color = '#22c55e';
      wasteRef.current.style.textShadow = '0 0 20px rgba(34, 197, 94, 0.5)';
    }
  }, [heroSequenceActive]);

  return (
    <div className="h-20 glass-panel-floating flex items-center justify-between px-5 shrink-0 w-full pointer-events-auto mx-5 mt-3 animate-glass-in"
      style={{
        width: 'calc(100% - 40px)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 shrink-0 mr-4">
        <div className="flex items-center justify-center px-2 py-1" style={{ border: '1px solid rgba(0,255,102,0.2)', borderRadius: '4px' }}>
          <span className="text-[13px] font-bold" style={{ color: '#00ff66', letterSpacing: '0.15em' }}>PHASOR</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[14px] font-bold" style={{ letterSpacing: '0.1em' }}>SPATIAL</span>
          <span className="text-[12px]" style={{ letterSpacing: '0.1em', color: '#8a8f98', fontWeight: 400 }}>INTELLIGENCE</span>
        </div>
      </div>

      {/* Giant AI FOUND KPI */}
      <div className="flex-1 flex items-center justify-center gap-6">
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-center">
            <span className="hud-label mb-0.5" style={{ fontSize: '9px' }}>AI FOUND TODAY</span>
            <div
              ref={wasteRef}
              className="text-[40px] font-black leading-none font-mono"
              style={{
                color: '#00ff66',
                textShadow: '0 0 24px rgba(0, 255, 102, 0.3)',
                transition: 'all 1s ease',
              }}
            >
              ₹<AnimatedNumber value={totalSavingsToday} locale="en-IN" />
            </div>
            <div className="hud-meta mt-1">Across {activeRecs.length} active issues</div>
          </div>
        </div>

        {/* Secondary mini KPIs */}
        <div className="flex items-center gap-3 pl-6" style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.03)' }}>
          <MiniKPI icon={Zap} iconColor="#00ff66" label="Energy Saved" value={`${(energySavings / 1000).toFixed(1)}K`} unit="kWh" />
          <MiniKPI icon={Leaf} iconColor="#22c55e" label="Carbon" value="2.4" unit="tCO₂" />
          <MiniKPI icon={Users} iconColor="#8a8f98" label="Occupancy" value="1,248" unit="/ 2,450" />
          <MiniKPI icon={TrendingUp} iconColor="#00ff66" label="Health" value="96" unit="/100" />
        </div>
      </div>

      {/* Clock & Weather */}
      <div className="flex items-center gap-4 shrink-0 ml-4 text-right">
        <div className="flex flex-col">
          <span className="text-[18px] font-bold text-[#e8e8e8]" style={{ letterSpacing: '0.05em' }}>{clock.split(' · ')[0]}</span>
          <span className="text-[12px] telemetry-metadata">{clock.split(' · ')[1] || ''}</span>
        </div>
        <div className="flex items-center gap-2">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="none" style={{ color: '#8a8f98' }}>
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
          <div className="flex flex-col text-left">
            <span className="text-[14px] font-bold text-[#e8e8e8]">29°C</span>
            <span className="text-[12px] telemetry-metadata">Mumbai</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniKPI({ icon: Icon, iconColor, label, value, unit }: {
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  iconColor: string; label: string; value: string; unit: string;
}) {
  return (
    <div className="flex items-center gap-2" style={{ minWidth: '70px' }}>
      <div className="w-6 h-6 flex items-center justify-center" style={{ border: '1px solid rgba(255, 255, 255, 0.03)', borderRadius: '4px' }}>
        <Icon size={10} color={iconColor} strokeWidth={1.5} />
      </div>
      <div className="flex flex-col">
        <span className="hud-label" style={{ fontSize: '9px' }}>{label}</span>
        <div className="flex items-baseline gap-1">
          <span className="text-[13px] font-bold font-mono text-[#e8e8e8]">{value}</span>
          <span className="text-[12px] telemetry-metadata">{unit}</span>
        </div>
      </div>
    </div>
  );
}
