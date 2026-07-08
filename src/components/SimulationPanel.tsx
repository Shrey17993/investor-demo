'use client';

import { useCallback, useMemo, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTelemetryStore } from '@/store/useTelemetryStore';
import { SIMULATION_SCENARIOS } from '@/data/mockData';
import { TrendingUp, TrendingDown, BarChart3, Users, ThermometerSnowflake, Calendar, Building2, Zap, Radio, type LucideIcon } from 'lucide-react';

const SCENARIO_ICONS: Record<string, LucideIcon> = {
  'sim-1': Users,
  'sim-2': ThermometerSnowflake,
  'sim-3': ThermometerSnowflake,
  'sim-4': Building2,
  'sim-5': Calendar,
};

export function SimulationPanel() {
  const simulationScenario = useTelemetryStore(s => s.simulationScenario);
  const simulationRunning = useTelemetryStore(s => s.simulationRunning);
  const simulationResults = useTelemetryStore(s => s.simulationResults);
  const setSimulationScenario = useTelemetryStore(s => s.setSimulationScenario);
  const runSimulation = useTelemetryStore(s => s.runSimulation);
  const liveSimOccupancy = useTelemetryStore(s => s.liveSimOccupancy);
  const setLiveSimOccupancy = useTelemetryStore(s => s.setLiveSimOccupancy);

  const selectedScenario = SIMULATION_SCENARIOS.find(s => s.id === simulationScenario);
  const [showScenarios, setShowScenarios] = useState(false);

  const liveResults = useMemo(() => {
    const base = 68;
    const occ = liveSimOccupancy;
    const factor = occ / 51;
    return {
      hvacDemand: Math.round(base * factor),
      hvacDelta: factor >= 1 ? `+${Math.round((factor - 1) * 14)}%` : `-${Math.round((1 - factor) * 14)}%`,
      energyCost: Math.round(142000 * factor),
      costDelta: factor >= 1 ? `+₹${Math.round((factor - 1) * 45000)}` : `-₹${Math.round((1 - factor) * 34000)}`,
      carbonDelta: factor >= 1 ? `+${Math.round((factor - 1) * 18)}%` : `-${Math.round((1 - factor) * 14)}%`,
      comfortImpact: occ > 80 ? 'Reduced (overcrowding)' : occ < 30 ? 'Acceptable (under-utilized)' : 'Within ASHRAE limits',
      savings: Math.round((1 - factor) * 34000),
    };
  }, [liveSimOccupancy]);

  const setRoomGlow = useTelemetryStore(s => s.setRoomGlow);
  const clearRoomGlows = useTelemetryStore(s => s.clearRoomGlows);
  const glowIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [savingsAnimValue, setSavingsAnimValue] = useState(0);

  // Pulse building rooms when simulation is running
  useEffect(() => {
    if (!simulationRunning) {
      if (glowIntervalRef.current) {
        clearInterval(glowIntervalRef.current);
        glowIntervalRef.current = null;
      }
      clearRoomGlows();
      setSavingsAnimValue(liveResults.savings);
      return;
    }

    let glowRound = 0;
    const roomIds = ['conf-2-A', 'conf-2-B', 'conf-5-A', 'conf-5-B', 'conf-8-A', 'conf-11-A', 'conf-11-B', 'conf-14-A'];

    glowIntervalRef.current = setInterval(() => {
      clearRoomGlows();
      const idx = glowRound % roomIds.length;
      setRoomGlow(roomIds[idx], 'scanning');
      // Pulse a second room on the opposite side
      const oppositeIdx = (idx + 4) % roomIds.length;
      setRoomGlow(roomIds[oppositeIdx], 'scanning');
      glowRound++;
    }, 400);

    return () => {
      if (glowIntervalRef.current) {
        clearInterval(glowIntervalRef.current);
        glowIntervalRef.current = null;
      }
      clearRoomGlows();
    };
  }, [simulationRunning, clearRoomGlows, setRoomGlow, liveResults.savings]);

  // Animate savings counter
  useEffect(() => {
    if (!simulationRunning) {
      setSavingsAnimValue(liveResults.savings);
      return;
    }
    const start = savingsAnimValue;
    const end = liveResults.savings;
    const duration = 800;
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setSavingsAnimValue(Math.round(start + (end - start) * eased));
      if (progress < 1) requestAnimationFrame(animate);
    };
    const raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [liveResults.savings, simulationRunning]);

  const handleSliderChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setLiveSimOccupancy(Number(e.target.value));
  }, [setLiveSimOccupancy]);

  const selectScenario = useCallback((id: string) => {
    setSimulationScenario(id);
    setShowScenarios(false);
  }, [setSimulationScenario]);

  const currentResults = simulationResults || (selectedScenario?.results || null);
  const displayLabel = selectedScenario?.label || 'Custom (occupancy slider)';

  return (
    <div className="w-[360px] p-5 flex flex-col" style={{ borderRight: '1px solid rgba(255, 255, 255, 0.03)' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="hud-label">Live Simulation</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowScenarios(!showScenarios)}
            className="glass-button"
            style={{ fontSize: '10px', padding: '2px 8px', letterSpacing: '0.05em', fontWeight: 500 }}
          >
            Scenarios
          </button>
          <BarChart3 size={12} style={{ color: '#00ff66' }} />
        </div>
      </div>

      {/* Scenario selector */}
      <AnimatePresence>
        {showScenarios && (
          <motion.div
            className="mb-3 flex flex-col gap-1"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            {SIMULATION_SCENARIOS.map(scenario => {
              const Icon = SCENARIO_ICONS[scenario.id] || Zap;
              return (
                <motion.div
                  key={scenario.id}
                  className="flex items-center gap-2 p-2 transition-all duration-200"
                  style={{
                    background: simulationScenario === scenario.id ? 'rgba(0, 255, 102, 0.06)' : 'rgba(255, 255, 255, 0.02)',
                    border: `1px solid ${simulationScenario === scenario.id ? 'rgba(0, 255, 102, 0.15)' : 'rgba(255, 255, 255, 0.03)'}`,
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                  whileHover={{ borderColor: 'rgba(0, 255, 102, 0.1)' }}
                  onClick={() => selectScenario(scenario.id)}
                >
                  <Icon size={10} style={{ color: '#00ff66' }} />
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="text-[12px] text-[#e8e8e8]" style={{ fontWeight: 500 }}>{scenario.label}</span>
                    <span className="text-[12px] telemetry-metadata truncate">{scenario.description}</span>
                  </div>
                  {scenario.results.savings > 0 && (
                    <span className="text-[12px] font-mono" style={{ color: '#22c55e', fontWeight: 500, whiteSpace: 'nowrap' }}>
                      ₹{scenario.results.savings.toLocaleString('en-IN')}/d
                    </span>
                  )}
                </motion.div>
              );
            })}
            <div
              className="flex items-center gap-2 p-2 transition-all duration-200"
              style={{
                background: !simulationScenario ? 'rgba(0, 255, 102, 0.06)' : 'rgba(255, 255, 255, 0.02)',
                border: `1px solid ${!simulationScenario ? 'rgba(0, 255, 102, 0.15)' : 'rgba(255, 255, 255, 0.03)'}`,
                borderRadius: '4px',
                cursor: 'pointer',
              }}
              onClick={() => setSimulationScenario(null)}
            >
              <Users size={10} style={{ color: '#00ff66' }} />
              <span className="text-[12px] text-[#e8e8e8]" style={{ fontWeight: 500 }}>Custom (adjust below)</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active scenario label */}
      <div className="mb-3">
        <div className="flex items-center gap-1.5">
          <Zap size={10} style={{ color: '#00ff66' }} />
          <span className="text-[12px]" style={{ color: '#e8e8e8', fontWeight: 500, letterSpacing: '0.05em' }}>{displayLabel}</span>
        </div>
      </div>

      {/* Occupancy Slider */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Users size={10} style={{ color: '#00ff66' }} />
            <span className="text-[12px]" style={{ color: '#e8e8e8', fontWeight: 500, letterSpacing: '0.05em' }}>Occupancy</span>
          </div>
          <span className="text-[14px] font-bold font-mono" style={{ color: '#00ff66' }}>{liveSimOccupancy}%</span>
        </div>
        <input
          type="range"
          min="10"
          max="150"
          value={liveSimOccupancy}
          onChange={handleSliderChange}
          style={{
            width: '100%',
            height: '4px',
            appearance: 'none',
            background: 'rgba(255, 255, 255, 0.06)',
            borderRadius: '4px',
            outline: 'none',
            cursor: 'pointer',
          }}
          className="sim-slider"
        />
        <div className="flex justify-between text-[12px] telemetry-metadata mt-1">
          <span>10%</span>
          <span>150%</span>
        </div>
      </div>

      {/* Live Results */}
      <div className="flex-1 flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: 'HVAC Demand', value: `${liveResults.hvacDemand} TR`, delta: liveResults.hvacDelta, positive: !liveResults.hvacDelta.startsWith('+') },
            { label: 'Energy Cost', value: `₹${liveResults.energyCost.toLocaleString('en-IN')}`, delta: liveResults.costDelta, positive: liveResults.costDelta.startsWith('-') },
            { label: 'Carbon Impact', value: liveResults.carbonDelta, delta: '', positive: liveResults.carbonDelta.startsWith('-') },
            { label: 'Comfort', value: liveResults.comfortImpact.length > 18 ? liveResults.comfortImpact.slice(0, 18) + '...' : liveResults.comfortImpact, delta: '', positive: liveResults.comfortImpact.startsWith('Within') || liveResults.comfortImpact.startsWith('Acceptable') },
          ].map((item, i) => (
            <div key={i} className="p-2 transition-all duration-200"
              style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.03)',
                borderRadius: '4px',
              }}
            >
              <div className="hud-meta" style={{ fontWeight: 500 }}>{item.label}</div>
              <div className="text-[13px] font-bold mt-0.5 font-mono" style={{ color: item.positive ? '#00ff66' : '#e8e8e8' }}>{item.value}</div>
              {item.delta && (
                <div className="flex items-center gap-1 mt-0.5">
                  {item.positive
                    ? <TrendingDown size={8} style={{ color: '#22c55e' }} />
                    : <TrendingUp size={8} style={{ color: '#ef4444' }} />
                  }
                  <span className="text-[12px]" style={{ color: item.positive ? '#22c55e' : '#ef4444', fontWeight: 500 }}>
                    {item.delta}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Simulation active indicator */}
        {simulationRunning && (
          <motion.div
            className="flex items-center gap-2 p-2 mb-2"
            style={{
              background: 'rgba(0, 255, 102, 0.04)',
              border: '1px solid rgba(0, 255, 102, 0.1)',
              borderRadius: '4px',
            }}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Radio size={10} style={{ color: '#00ff66' }} />
            <span className="text-[12px]" style={{ color: '#00ff66', fontWeight: 500, letterSpacing: '0.05em' }}>
              Building reacting to changes...
            </span>
          </motion.div>
        )}

        {/* Savings Highlight */}
        <motion.div
          className="p-3 text-center"
          style={{
            background: liveResults.savings >= 0 ? 'rgba(0, 255, 102, 0.04)' : 'rgba(239, 68, 68, 0.04)',
            border: `1px solid ${liveResults.savings >= 0 ? 'rgba(0, 255, 102, 0.1)' : 'rgba(239, 68, 68, 0.1)'}`,
            borderRadius: '4px',
          }}
        >
          <div className="hud-label mb-1">Projected Daily Impact</div>
          <div className="flex items-center justify-center gap-1 mt-1">
            <span className="text-[12px] font-mono" style={{ color: liveResults.savings >= 0 ? '#00ff66' : '#ef4444' }}>₹</span>
            <span className="text-white text-[20px] font-black font-mono" style={{ color: liveResults.savings >= 0 ? '#00ff66' : '#ef4444' }}>
              {Math.abs(savingsAnimValue).toLocaleString('en-IN')}
            </span>
            <span className="text-[12px]" style={{ color: liveResults.savings >= 0 ? '#22c55e' : '#ef4444', fontWeight: 500 }}>
              {savingsAnimValue >= 0 ? 'savings' : 'cost'}
            </span>
          </div>
        </motion.div>
      </div>

      <style>{`
        .sim-slider::-webkit-slider-thumb {
          appearance: none;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: #00ff66;
          cursor: pointer;
          box-shadow: 0 0 8px rgba(0, 255, 102, 0.4);
        }
        .sim-slider::-moz-range-thumb {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: #00ff66;
          cursor: pointer;
          border: none;
        }
      `}</style>
    </div>
  );
}
