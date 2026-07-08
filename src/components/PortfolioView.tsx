'use client';

import { useMemo, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTelemetryStore } from '@/store/useTelemetryStore';
import { PortfolioBuilding } from '@/types';
import { Building2, AlertTriangle, TrendingDown, Map, ArrowLeft, Zap, Leaf, Users, Eye, TrendingUp } from 'lucide-react';

const ZOOM_LEVELS = [5, 27, 50, 200] as const;
const ZOOM_STAGES = [
  { level: 5, label: 'Neighborhood', icon: '●' },
  { level: 27, label: 'City', icon: '◉' },
  { level: 50, label: 'Region', icon: '◎' },
  { level: 200, label: 'Portfolio', icon: '◌' },
] as const;

function BuildingCard({ building, isSelected, onSelect, compact }: {
  building: PortfolioBuilding;
  isSelected: boolean;
  onSelect: (id: string) => void;
  compact?: boolean;
}) {
  const isWorst = building.id === 'bld-14';
  const style: React.CSSProperties = compact ? {
    padding: '8px',
  } : {};
  const [justSelected, setJustSelected] = useState(false);

  const handleClick = useCallback(() => {
    onSelect(building.id);
    if (isWorst) {
      setJustSelected(true);
      setTimeout(() => setJustSelected(false), 2000);
    }
  }, [building.id, isWorst, onSelect]);

  return (
    <motion.button
      className="p-3 transition-all text-left bg-transparent border-none font-sans"
      style={{
        background: isSelected ? 'rgba(255, 255, 255, 0.03)' : isWorst ? 'rgba(239, 68, 68, 0.04)' : 'rgba(255, 255, 255, 0.02)',
        border: `1px solid ${isWorst ? 'rgba(239, 68, 68, 0.15)' : 'rgba(255, 255, 255, 0.03)'}`,
        borderRadius: '4px',
        cursor: 'pointer',
        ...(justSelected ? { boxShadow: '0 0 12px rgba(239, 68, 68, 0.25)' } : {}),
        ...style,
      }}
      whileHover={{ borderColor: isWorst ? 'rgba(239, 68, 68, 0.3)' : 'rgba(255, 255, 255, 0.06)' }}
      onClick={handleClick}
      {...(justSelected ? { animate: { scale: [1, 1.01, 1] } } : {})}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2 min-w-0">
          {justSelected ? (
            <motion.div
              className="w-8 h-8 flex items-center justify-center shrink-0"
              style={{
                background: isWorst ? 'rgba(239, 68, 68, 0.08)' : 'rgba(255, 255, 255, 0.03)',
                border: `1px solid ${isWorst ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255, 255, 255, 0.03)'}`,
                borderRadius: '4px',
              }}
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 0.6 }}
            >
              <Building2 size={14} style={{ color: isWorst ? 'var(--color-danger)' : '#8a8f98' }} />
            </motion.div>
          ) : (
            <div
              className="w-8 h-8 flex items-center justify-center shrink-0"
              style={{
                background: isWorst ? 'rgba(239, 68, 68, 0.08)' : 'rgba(255, 255, 255, 0.03)',
                border: `1px solid ${isWorst ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255, 255, 255, 0.03)'}`,
                borderRadius: '4px',
              }}
            >
              <Building2 size={14} style={{ color: isWorst ? 'var(--color-danger)' : '#8a8f98' }} />
            </div>
          )}
          <div className="min-w-0">
            <div className="text-[12px] text-[#e8e8e8] truncate" style={{ fontWeight: 500 }}>{building.name}</div>
            {!compact && <div className="text-[12px] telemetry-metadata truncate">{building.location}</div>}
          </div>
        </div>

        <div className="flex flex-col items-end shrink-0">
          <div className="flex items-center gap-1">
            {justSelected ? (
              <motion.span
                className="text-[16px] font-black font-mono"
                style={{ color: isWorst ? 'var(--color-danger)' : '#e8e8e8' }}
                animate={{ scale: [1, 1.2, 1], color: ['var(--color-danger)', '#ff1744', 'var(--color-danger)'] }}
                transition={{ duration: 0.8 }}
              >{building.healthScore}</motion.span>
            ) : (
              <span className="text-[16px] font-black font-mono" style={{ color: isWorst ? 'var(--color-danger)' : '#e8e8e8' }}>{building.healthScore}</span>
            )}
            <span className="text-[12px] telemetry-metadata">/100</span>
          </div>
        </div>
      </div>

      {!compact && (
        <>
          <div className="flex justify-between mt-3 pt-3" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.03)' }}>
            <div className="flex items-center gap-1.5">
              <Zap size={10} style={{ color: building.underperforming ? 'var(--color-danger)' : '#8a8f98' }} />
              <span className="text-[12px] telemetry-metadata">{building.energyPerSqft} kWh/sqft</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users size={10} style={{ color: '#8a8f98' }} />
              <span className="text-[12px] telemetry-metadata">{building.occupancyRate}%</span>
            </div>
            <div className="flex items-center gap-1.5">
              <AlertTriangle size={10} style={{ color: building.criticalAlerts > 5 ? 'var(--color-danger)' : '#8a8f98' }} />
              <span className="text-[12px] telemetry-metadata">{building.activeAlerts} alerts</span>
            </div>
          </div>

          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-1">
              <Leaf size={10} style={{ color: '#8a8f98' }} />
              <span className="text-[12px] font-mono" style={{ color: isWorst ? 'var(--color-danger)' : '#e8e8e8' }}>₹{building.monthlySavings.toLocaleString('en-IN')}/mo</span>
            </div>
            {isWorst && (
              <motion.div
                className="flex items-center gap-1 px-1.5 py-0.5"
                style={{ background: 'rgba(239, 68, 68, 0.08)', borderRadius: '4px' }}
                animate={justSelected ? { background: ['rgba(239, 68, 68, 0.08)', 'rgba(239, 68, 68, 0.2)', 'rgba(239, 68, 68, 0.08)'] } : {}}
                transition={{ duration: 1.5, repeat: justSelected ? Infinity : 0 }}
              >
                <TrendingDown size={8} style={{ color: 'var(--color-danger)' }} />
                <span className="text-[12px]" style={{ color: 'var(--color-danger)', fontWeight: 500, letterSpacing: '0.05em' }}>22% LESS EFFICIENT</span>
              </motion.div>
            )}
          </div>
        </>
      )}
    </motion.button>
  );
}

export function PortfolioView() {
  const portfolioMode = useTelemetryStore(s => s.portfolioMode);
  const portfolioBuildings = useTelemetryStore(s => s.portfolioBuildings);
  const selectedPortfolioBuilding = useTelemetryStore(s => s.selectedPortfolioBuilding);
  const exitPortfolio = useTelemetryStore(s => s.exitPortfolio);
  const selectPortfolioBuilding = useTelemetryStore(s => s.selectPortfolioBuilding);

  const [zoomLevel, setZoomLevel] = useState<number>(27);
  const flyTo = useTelemetryStore(s => s.flyTo);

  const sortedBuildings = useMemo(() =>
    [...portfolioBuildings].sort((a, b) => {
      if (a.underperforming && !b.underperforming) return -1;
      if (!a.underperforming && b.underperforming) return 1;
      return a.healthScore - b.healthScore;
    }), [portfolioBuildings]);

  const displayedBuildings = useMemo(() =>
    sortedBuildings.slice(0, zoomLevel),
    [sortedBuildings, zoomLevel]);

  const totalYTD = useMemo(() =>
    portfolioBuildings.reduce((s, b) => s + b.totalSavingsYTD, 0),
    [portfolioBuildings]);

  const selectedBuilding = selectedPortfolioBuilding
    ? portfolioBuildings.find(b => b.id === selectedPortfolioBuilding)
    : null;

  // Cross-building comparison insight
  const comparisonInsight = useMemo(() => {
    const comparable = portfolioBuildings.filter(b => b.type === 'Commercial Office');
    if (comparable.length < 2) return null;
    const avgEfficiency = comparable.reduce((s, b) => s + b.energyPerSqft, 0) / comparable.length;
    const worst = comparable.reduce((min, b) => b.energyPerSqft > min.energyPerSqft ? b : min, comparable[0]);
    const best = comparable.reduce((min, b) => b.energyPerSqft < min.energyPerSqft ? b : min, comparable[0]);
    const worstDelta = Math.round((worst.energyPerSqft - avgEfficiency) / avgEfficiency * 100);
    const bestDelta = Math.round((avgEfficiency - best.energyPerSqft) / avgEfficiency * 100);
    return { worst, best, avgEfficiency, worstDelta, bestDelta };
  }, [portfolioBuildings]);

  const handleZoomChange = useCallback((level: number) => {
    setZoomLevel(level);
    // Zoom camera out further for larger portfolios
    const camDist = level <= 27 ? 80 : level <= 50 ? 120 : 200;
    flyTo([0, camDist * 0.5, camDist], [0, 0, 0]);
  }, [flyTo]);

  return (
    <AnimatePresence>
      {portfolioMode && (
        <motion.div
          className="absolute inset-0 z-[60] flex pointer-events-auto"
          style={{ background: 'rgba(8, 9, 10, 0.95)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          <button
            onClick={exitPortfolio}
            className="absolute top-6 left-6 flex items-center gap-2 text-[#8a8f98] text-[12px] z-10"
            style={{ fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            <ArrowLeft size={14} /> Back to Building
          </button>

          <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-3 z-10">
            <Map size={14} style={{ color: '#8a8f98' }} />
            <span className="text-[12px] text-[#e8e8e8]" style={{ fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Mumbai — {zoomLevel} Buildings
            </span>
          </div>

          {/* Zoom level controls with stage indicators */}
          <div className="absolute top-6 right-6 flex items-center gap-3 z-10">
            <Eye size={12} style={{ color: '#8a8f98' }} />
            {ZOOM_STAGES.map(stage => {
              const isActive = zoomLevel === stage.level;
              return (
                <button
                  key={stage.level}
                  onClick={() => handleZoomChange(stage.level)}
                  className="flex items-center gap-1.5 px-3 py-1 text-[12px] transition-all"
                  style={{
                    background: isActive ? 'rgba(0, 255, 102, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                    border: `1px solid ${isActive ? 'rgba(0, 255, 102, 0.15)' : 'rgba(255, 255, 255, 0.03)'}`,
                    borderRadius: '4px',
                    color: isActive ? '#00ff66' : '#8a8f98',
                    fontWeight: isActive ? 500 : 400,
                    cursor: 'pointer',
                  }}
                >
                  <span
                    style={{ fontSize: '8px' }}
                  >{stage.icon}</span>
                  <span>{stage.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex w-full pt-20">
            <div className="w-[420px] p-5 overflow-y-auto hide-scrollbar flex flex-col gap-3"
              style={{ borderRight: '1px solid rgba(255, 255, 255, 0.03)' }}
            >
              <div className="flex items-center justify-between mb-2 px-1">
                <div className="flex flex-col">
                  <span className="text-[12px] telemetry-metadata" style={{ fontWeight: 500 }}>{zoomLevel} Buildings · Mumbai</span>
                  <span className="text-[12px] font-mono" style={{ color: '#e8e8e8' }}>
                    Total YTD: ₹{totalYTD.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Cross-building comparison insight */}
              {comparisonInsight && (
                <div className="p-3 mb-1"
                  style={{
                    background: 'rgba(245, 158, 11, 0.04)',
                    border: '1px solid rgba(245, 158, 11, 0.1)',
                    borderRadius: '4px',
                  }}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <TrendingUp size={10} style={{ color: '#f59e0b' }} />
                    <span className="text-[12px]" style={{ color: '#f59e0b', fontWeight: 500, letterSpacing: '0.05em' }}>Portfolio Insight</span>
                  </div>
                  <span className="text-[12px]" style={{ color: '#e8e8e8', lineHeight: '1.4' }}>
                    {comparisonInsight.worst.name} is <span style={{ color: 'var(--color-danger)', fontWeight: 600 }}>{comparisonInsight.worstDelta}% less efficient</span> than similar buildings.
                    {comparisonInsight.best.name} leads at {comparisonInsight.bestDelta}% above average.
                  </span>
                </div>
              )}

              {/* Underperformance alert */}
              {displayedBuildings.filter(b => b.underperforming).length > 0 && (
                <div className="p-3 mb-1"
                  style={{
                    background: 'rgba(239, 68, 68, 0.04)',
                    border: '1px solid rgba(239, 68, 68, 0.1)',
                    borderRadius: '4px',
                  }}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <AlertTriangle size={10} style={{ color: 'var(--color-danger)' }} />
                    <span className="text-[12px]" style={{ color: 'var(--color-danger)', fontWeight: 500, letterSpacing: '0.05em' }}>
                      {displayedBuildings.filter(b => b.underperforming).length} Building{displayedBuildings.filter(b => b.underperforming).length > 1 ? 's' : ''} Underperforming
                    </span>
                  </div>
                  <span className="text-[12px]" style={{ color: '#e8e8e8' }}>
                    {displayedBuildings.filter(b => b.underperforming).map((b, i) => (
                      <span key={b.id}>
                        {i > 0 && ', '}{b.name} ({b.healthScore}/100)
                      </span>
                    ))}
                  </span>
                </div>
              )}

              {displayedBuildings.map((b) => (
                <BuildingCard
                  key={b.id}
                  building={b}
                  isSelected={selectedPortfolioBuilding === b.id}
                  onSelect={selectPortfolioBuilding}
                  compact={zoomLevel > 27}
                />
              ))}
              {zoomLevel > sortedBuildings.length && (
                <div className="text-[12px] text-center telemetry-metadata py-2" style={{ letterSpacing: '0.05em' }}>
                  Scaling portfolio — {sortedBuildings.length} of {zoomLevel} deployed
                </div>
              )}
            </div>

            <div className="flex-1 p-6 flex flex-col gap-4 overflow-y-auto">
              {selectedBuilding ? (
                <motion.div
                  key={selectedBuilding.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col gap-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-[20px] font-black text-[#e8e8e8]">{selectedBuilding.name}</div>
                      <div className="text-[12px] telemetry-metadata">{selectedBuilding.location} · {selectedBuilding.type}</div>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[32px] font-black font-mono" style={{ color: selectedBuilding.id === 'bld-14' ? 'var(--color-danger)' : '#e8e8e8' }}>{selectedBuilding.healthScore}</span>
                      <span className="text-[12px] telemetry-metadata" style={{ fontWeight: 500 }}>Health Score</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-3 mt-4">
                    {[
                      { label: 'Total Sq. Ft', value: `${(selectedBuilding.sqft / 1000).toFixed(0)}K` },
                      { label: 'Floors', value: `${selectedBuilding.floors}` },
                      { label: 'Occupancy', value: `${selectedBuilding.occupancyRate}%` },
                      { label: 'Energy/Sqft', value: `${selectedBuilding.energyPerSqft} kWh` },
                      { label: 'Active Alerts', value: `${selectedBuilding.activeAlerts}` },
                      { label: 'Critical', value: `${selectedBuilding.criticalAlerts}` },
                      { label: 'Monthly Savings', value: `₹${selectedBuilding.monthlySavings.toLocaleString('en-IN')}` },
                      { label: 'YTD Savings', value: `₹${selectedBuilding.totalSavingsYTD.toLocaleString('en-IN')}` },
                    ].map((stat, i) => (
                      <div key={i} className="p-3"
                        style={{
                          background: 'rgba(255, 255, 255, 0.02)',
                          border: '1px solid rgba(255, 255, 255, 0.03)',
                          borderRadius: '4px',
                        }}
                      >
                        <div className="text-[12px] telemetry-metadata" style={{ fontWeight: 500 }}>{stat.label}</div>
                        <div className="text-[16px] font-bold text-[#e8e8e8] mt-1 font-mono">{stat.value}</div>
                      </div>
                    ))}
                  </div>

                  {selectedBuilding.id === 'bld-14' && (
                    <div className="p-4 mt-2"
                      style={{
                        background: 'rgba(239, 68, 68, 0.04)',
                        border: '1px solid rgba(239, 68, 68, 0.15)',
                        borderRadius: '4px',
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <AlertTriangle size={14} style={{ color: 'var(--color-danger)' }} />
                        <span className="text-[12px] text-[var(--color-danger)]" style={{ fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Critical: 22% Less Efficient</span>
                      </div>
                      <div className="text-[12px] mt-2" style={{ color: '#e8e8e8', lineHeight: '1.5' }}>
                        This building underperforms the portfolio average by 22%. 
                        Annual energy waste: <span className="font-bold font-mono" style={{ color: '#f59e0b' }}>₹2.8 Cr</span>.
                        AI recommends immediate deployment of Spatial OS — estimated recovery: <span className="font-bold font-mono" style={{ color: '#22c55e' }}>₹1.6 Cr/year</span>.
                      </div>
                    </div>
                  )}

                  {selectedBuilding.underperforming && selectedBuilding.id !== 'bld-14' && (
                    <div className="p-4 mt-2"
                      style={{
                        background: 'rgba(255, 255, 255, 0.02)',
                        border: '1px solid rgba(255, 255, 255, 0.03)',
                        borderRadius: '4px',
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <AlertTriangle size={14} style={{ color: '#8a8f98' }} />
                        <span className="text-[12px] text-[#e8e8e8]" style={{ fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Focus Priority</span>
                      </div>
                      <div className="text-[12px] mt-2" style={{ color: '#e8e8e8', lineHeight: '1.5' }}>
                        This building is underperforming. Estimated annual loss: <span className="font-bold font-mono" style={{ color: '#f59e0b' }}>₹{((selectedBuilding.energyPerSqft - 12) * selectedBuilding.sqft * 0.85 * 12 / 100000).toFixed(1)}L</span>.
                        Recommend AI audit.
                      </div>
                    </div>
                  )}
                </motion.div>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-[48px] font-black font-mono" style={{ color: '#00ff66', textShadow: '0 0 24px rgba(0,255,102,0.3)' }}>
                      {zoomLevel}
                    </div>
                    <div className="text-[12px] telemetry-metadata mt-2" style={{ fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Buildings in Portfolio</div>
                    <div className="text-[12px] mt-1" style={{ color: '#e8e8e8' }}>Select a building to view details</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
