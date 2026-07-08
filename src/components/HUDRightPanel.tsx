"use client";

import { useState, useCallback } from "react";
import { useTelemetryStore } from "../store/useTelemetryStore";
import { CopilotResponse } from "./CopilotResponse";
import { AIThoughtStream } from "./AIThoughtStream";
import { BuildingDNAPanel } from "./BuildingDNAPanel";
import { BUILDING_MEMORY } from "@/data/mockData";
import { getRelativeDate } from "@/types";
import {
  Box, AlertTriangle, Flame, CheckCircle, Zap, ThermometerSnowflake,
  ArrowRight, Clock, Settings, Database,
} from 'lucide-react';

export function HUDRightPanel() {
  const flyTo = useTelemetryStore(s => s.flyTo);
  const setHighlightFloor = useTelemetryStore(s => s.setHighlightFloor);
  const setDimBuilding = useTelemetryStore(s => s.setDimBuilding);
  const recommendations = useTelemetryStore(s => s.recommendations);
  const expandedRecommendation = useTelemetryStore(s => s.expandedRecommendation);
  const toggleRecommendation = useTelemetryStore(s => s.toggleRecommendation);
  const copilotResponse = useTelemetryStore(s => s.copilotResponse);
  const copilotThinking = useTelemetryStore(s => s.copilotThinking);
  const submitCopilotQuery = useTelemetryStore(s => s.submitCopilotQuery);

  const activeRecs = recommendations.filter(r => r.status.type === 'active');

  const [query, setQuery] = useState("");

  const handleSubmitQuery = useCallback(() => {
    if (!query.trim()) return;
    submitCopilotQuery(query.trim());
  }, [query, submitCopilotQuery]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmitQuery();
  }, [handleSubmitQuery]);

  return (
    <div className="w-[320px] glass-panel-floating shrink-0 p-5 flex flex-col gap-5 overflow-y-auto hide-scrollbar pointer-events-auto mr-5 mb-2 mt-2 animate-glass-in"
    >
      {/* AI COPILOT */}
      <div className="glass-panel p-5 flex flex-col">
        <span className="hud-label mb-5">AI Copilot</span>
        <div className="flex items-center gap-2 mb-4 p-1.5 transition-all duration-200" style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.03)', borderRadius: '4px' }}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about your building..."
            className="bg-transparent border-none outline-none w-full"
            style={{ fontSize: '12px', color: '#e8e8e8', padding: '4px 8px', letterSpacing: '0.05em' }}
          />
          <button
            onClick={handleSubmitQuery}
            className="w-7 h-7 flex items-center justify-center shrink-0 glass-button"
          >
            <ArrowRight size={12} style={{ color: '#00ff66' }} />
          </button>
        </div>

        <CopilotResponse />

        {copilotThinking && (
          <div className="mb-2 px-0.5">
            <AIThoughtStream />
          </div>
        )}

        {!copilotResponse && !copilotThinking && (
          <>
            <span className="hud-label mb-3">Suggested Questions</span>
            <div className="flex flex-col gap-2">
              {[
                'Why is energy usage high?',
                'Show unused meeting rooms',
                'Which HVAC needs maintenance?',
                'Predict tomorrow\'s occupancy',
                'Compare building to last month',
                'Best way to save energy?',
              ].map((q, i) => (
                <button key={i}
                  onClick={() => {
                    setQuery(q);
                    submitCopilotQuery(q);
                  }}
                  className="flex items-center gap-2 text-[12px] telemetry-metadata transition-colors duration-200 bg-transparent border-none p-0 w-full text-left font-sans"
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = '#e8e8e8'}
                  onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = '#8a8f98'}
                >
                  <div className="w-3 h-3 flex items-center justify-center" style={{ border: '1px solid rgba(0, 255, 102, 0.2)', borderRadius: '50%' }}>
                    <div className="w-1 h-1" style={{ background: '#00ff66', borderRadius: '50%' }} />
                  </div>
                  {q}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Actionable Insights */}
      <div className="glass-panel p-5 flex flex-col">
        <div className="flex justify-between items-center mb-5">
          <span className="hud-label">Actionable Insights</span>
          <button className="text-[12px] bg-transparent border-none p-0 font-sans" style={{ color: '#00ff66', cursor: 'pointer', fontWeight: 500 }}>View all</button>
        </div>

        <div className="flex flex-col gap-3">
          {activeRecs.slice(0, 4).map((item) => (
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
              className="flex justify-between items-start transition-all duration-200 bg-transparent border-none p-0 w-full text-left font-sans"
              style={{
                borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
                paddingBottom: '12px',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.borderBottomColor = 'rgba(0, 255, 102, 0.1)'}
              onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.borderBottomColor = 'rgba(255, 255, 255, 0.03)'}
            >
              <div className="flex gap-3">
                <InsightIcon name={item.icon} size={14} color="#00ff66" />
                <div className="flex flex-col">
                  <span className="text-[12px] text-[#e8e8e8]" style={{ fontWeight: 500 }}>{item.title}</span>
                  <span className="text-[12px] telemetry-metadata mt-0.5 mb-1">{item.description}</span>
                  <span className="text-[12px] font-mono" style={{ color: '#f59e0b' }}>₹{item.savings.toLocaleString('en-IN')}</span>
                  {item.confidenceDetail && (
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[12px] font-mono" style={{ fontWeight: 500, color: item.confidence >= 90 ? '#22c55e' : item.confidence >= 70 ? '#00ff66' : '#f59e0b' }}>{item.confidence}%</span>
                      <span className="text-[12px] telemetry-metadata">· {item.confidenceDetail.daysOfData} days</span>
                      <Database size={8} style={{ color: '#4a4c50' }} />
                      <span className="text-[12px] telemetry-metadata truncate max-w-[100px]">{item.confidenceDetail.sources.slice(0, 2).join(' · ')}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[12px] telemetry-metadata">CONF</span>
                  <span className="text-[12px] font-mono mt-1" style={{ fontWeight: 500, color: item.confidence >= 90 ? '#22c55e' : item.confidence >= 70 ? '#00ff66' : '#f59e0b' }}>{item.confidence}%</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <BuildingDNAPanel />

      {/* Building Memory */}
      <div className="glass-panel p-5 flex flex-col flex-1">
        <div className="flex justify-between items-center mb-5">
          <span className="hud-label">Building Memory</span>
          <button className="text-[12px] bg-transparent border-none p-0 font-sans" style={{ color: '#00ff66', cursor: 'pointer', fontWeight: 500 }}>View trends</button>
        </div>

        <div className="flex flex-col gap-4">
          {BUILDING_MEMORY.slice(0, 3).map((mem, idx) => (
            <div key={mem.id} className="flex gap-3 relative group">
              {idx < BUILDING_MEMORY.slice(0, 3).length - 1 && (
                <div className="absolute left-2 top-6 bottom-[-20px] w-px" style={{ background: 'rgba(255, 255, 255, 0.03)' }} />
              )}
              <div className="w-4 h-4 flex items-center justify-center shrink-0 z-10 transition-all duration-200 group-hover:border-[#00ff66]/30"
                style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.03)', borderRadius: '50%' }}>
                <Clock size={8} style={{ color: '#8a8f98' }} />
              </div>
              <div className="flex flex-col flex-1">
                <div className="flex justify-between items-center w-full">
                  <span className="text-[12px] text-[#e8e8e8]" style={{ fontWeight: 500 }}>{mem.title}</span>
                  <span className="text-[12px] font-mono" style={{ color: '#8a8f98' }}>{getRelativeDate(mem.date)}</span>
                </div>
                <span className="text-[12px] text-[#e8e8e8] mt-1">{mem.description}</span>
                <span className="text-[12px] telemetry-metadata mt-0.5">{mem.lessonLearned}</span>
                <span className="text-[12px] font-mono mt-0.5" style={{ color: '#22c55e' }}>₹{mem.savingsAchieved.toLocaleString('en-IN')} saved</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function InsightIcon({ name, size, color }: { name: string; size: number; color: string }) {
  const p = { size, color, className: 'mt-0.5' };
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
