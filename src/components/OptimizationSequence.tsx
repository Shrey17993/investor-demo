'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTelemetryStore } from '@/store/useTelemetryStore';
import { OptimizationPhase } from '@/types';
import { Zap, ThermometerSnowflake, Lightbulb, CheckCircle, TrendingDown, Leaf, DollarSign } from 'lucide-react';

const PHASE_CONFIG: Record<OptimizationPhase['step'], {
  label: string;
  icon: React.ElementType;
  color: string;
  description: string;
}> = {
  detect: { label: 'Scanning Building', icon: Zap, color: '#8a8f98', description: 'AI analyzing all active issues...' },
  act_hvac: { label: 'Optimizing HVAC', icon: ThermometerSnowflake, color: '#8a8f98', description: 'Adjusting zone cooling schedules...' },
  act_lighting: { label: 'Adjusting Lighting', icon: Lightbulb, color: '#8a8f98', description: 'Switching off empty zone lights...' },
  act_cleaning: { label: 'Optimizing Cleaning', icon: CheckCircle, color: '#8a8f98', description: 'Skipping unnecessary cleaning routes...' },
  impact_energy: { label: 'Reducing Energy', icon: TrendingDown, color: '#8a8f98', description: 'Energy consumption dropping...' },
  impact_savings: { label: 'Calculating Savings', icon: DollarSign, color: '#8a8f98', description: 'Real-time savings accumulating...' },
  complete: { label: 'Optimization Complete', icon: Leaf, color: '#e8e8e8', description: 'Building operating at peak efficiency' },
};

export function OptimizationSequence() {
  const isOptimizing = useTelemetryStore(s => s.isOptimizing);
  const optimizationPhase = useTelemetryStore(s => s.optimizationPhase);
  const optimizedSavings = useTelemetryStore(s => s.optimizedSavings);
  const [savingsCount, setSavingsCount] = useState(0);
  const [energyDrop, setEnergyDrop] = useState(100);
  const prevSavings = useRef(0);

  useEffect(() => {
    if (!optimizationPhase) return;
    const step = optimizationPhase.step;
    const progress = optimizationPhase.progress;

    if (step === 'impact_savings') {
      const target = 171800;
      const current = Math.floor((progress / 100) * target);
      setSavingsCount(current);
    }

    if (step === 'impact_energy') {
      const current = 100 - (progress / 100) * 28;
      setEnergyDrop(current);
    }

    if (step === 'complete') {
      setSavingsCount(171800);
      setEnergyDrop(72);
    }
  }, [optimizationPhase]);

  if (!isOptimizing && !optimizationPhase) return null;

  const currentStep = optimizationPhase?.step || 'detect';
  const config = PHASE_CONFIG[currentStep];
  const Icon = config.icon as React.FC<{ size?: number; color?: string }>;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <div className="absolute inset-0" style={{ background: 'rgba(8, 9, 10, 0.85)' }} />

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center gap-6 max-w-lg w-full px-8">
          {/* Phase indicator */}
          <div className="flex items-center gap-2 mb-4">
            {Object.keys(PHASE_CONFIG).slice(0, -1).map((step, i) => {
              const stepKey = step as OptimizationPhase['step'];
              const isActive = stepKey === currentStep;
              const isDone = Object.keys(PHASE_CONFIG).indexOf(stepKey) < Object.keys(PHASE_CONFIG).indexOf(currentStep);
              const stepConfig = PHASE_CONFIG[stepKey];
              const StepIcon = stepConfig.icon as React.FC<{ size?: number; color?: string }>;
              return (
                <div key={stepKey} className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 flex items-center justify-center text-[10px] transition-all"
                    style={{
                      background: isDone ? 'rgba(255, 255, 255, 0.06)' : isActive ? 'rgba(255, 255, 255, 0.04)' : 'rgba(255, 255, 255, 0.02)',
                      border: `1px solid ${isDone ? 'rgba(255, 255, 255, 0.06)' : isActive ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.03)'}`,
                      borderRadius: '50%',
                    }}
                  >
                    <StepIcon size={12} color={stepConfig.color} />
                  </div>
                  {i < Object.keys(PHASE_CONFIG).length - 2 && (
                    <div className="w-6 h-px" style={{ background: isDone ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.03)' }} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Current action */}
          <motion.div
            key={currentStep}
            className="flex flex-col items-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center"
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              <Icon size={28} color={config.color} />
            </div>

            <div className="text-center">
              <div className="text-[16px] text-[#e8e8e8]" style={{ fontWeight: 500, letterSpacing: '0.05em' }}>
                {config.label}
              </div>
              <div className="text-[12px] telemetry-metadata mt-1">{config.description}</div>
            </div>
          </motion.div>

          {/* Progress bar */}
          {optimizationPhase && (
            <div className="w-full max-w-sm">
              <div className="h-px" style={{ background: 'rgba(255, 255, 255, 0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                <motion.div
                  className="h-full"
                  style={{ background: '#8a8f98' }}
                  animate={{ width: `${optimizationPhase.progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          )}

          {/* Live stats during optimization */}
          <div className="flex gap-8 mt-2">
            <div className="flex flex-col items-center">
              <span className="text-[12px] telemetry-metadata" style={{ fontWeight: 500 }}>Energy</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-[#e8e8e8] text-[20px] font-black font-mono">{energyDrop.toFixed(0)}</span>
                <span className="text-[12px] telemetry-metadata">%</span>
              </div>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[12px] telemetry-metadata" style={{ fontWeight: 500 }}>Saved</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-[#e8e8e8] text-[20px] font-black font-mono">₹{(savingsCount + optimizedSavings).toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[12px] telemetry-metadata" style={{ fontWeight: 500 }}>Carbon</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-[#e8e8e8] text-[20px] font-black font-mono">{(energyDrop * 0.042).toFixed(1)}</span>
                <span className="text-[12px] telemetry-metadata">tCO₂</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
