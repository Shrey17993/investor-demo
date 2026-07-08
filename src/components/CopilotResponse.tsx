'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useTelemetryStore } from '@/store/useTelemetryStore';
import { ReasoningGraph } from './ReasoningGraph';
import { ArrowRight, Navigation, Lightbulb, AlertTriangle, Sparkles, Zap, Eye, Radio } from 'lucide-react';

export function CopilotResponse() {
  const copilotQuery = useTelemetryStore(s => s.copilotQuery);
  const copilotResponse = useTelemetryStore(s => s.copilotResponse);
  const copilotThinking = useTelemetryStore(s => s.copilotThinking);
  const clearCopilot = useTelemetryStore(s => s.clearCopilot);
  const submitCopilotQuery = useTelemetryStore(s => s.submitCopilotQuery);
  const recommendations = useTelemetryStore(s => s.recommendations);
  const heroSequenceActive = useTelemetryStore(s => s.heroSequenceActive);
  const heroSequenceStep = useTelemetryStore(s => s.heroSequenceStep);

  const relatedRecs = copilotResponse?.relatedRecommendations
    ? recommendations.filter(r => copilotResponse.relatedRecommendations?.includes(r.id))
    : [];

  return (
    <AnimatePresence>
      {(copilotThinking || copilotResponse) && (
        <motion.div
          className="mt-3 overflow-hidden"
          style={{
            background: 'rgba(11, 12, 14, 0.4)',
            border: '1px solid rgba(255, 255, 255, 0.03)',
            borderRadius: '4px',
          }}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Thinking */}
          {copilotThinking && (
            <div className="flex items-center gap-3 p-4">
              <div className="flex gap-1">
                <motion.div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: '#00ff66', boxShadow: '0 0 4px rgba(0,255,102,0.4)' }}
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: 0 }}
                />
                <motion.div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: '#00ff66', boxShadow: '0 0 4px rgba(0,255,102,0.4)' }}
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: 0.2 }}
                />
                <motion.div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: '#00ff66', boxShadow: '0 0 4px rgba(0,255,102,0.4)' }}
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: 0.4 }}
                />
              </div>
              <span className="text-[12px]" style={{ color: '#00ff66', fontWeight: 500 }}>AI analyzing your question...</span>
            </div>
          )}

          {/* Response */}
          {copilotResponse && (
            <div className="p-4">
              {/* Query */}
              <div className="flex items-start gap-2 mb-3 pb-3" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)' }}>
                <Sparkles size={12} style={{ color: '#f59e0b', marginTop: '2px', flexShrink: 0 }} />
                <div>
                  <span className="hud-label">Your Question</span>
                  <div className="text-[12px] text-[#e8e8e8] mt-0.5">{copilotResponse.query}</div>
                </div>
                <button onClick={clearCopilot} className="ml-auto text-[#8a8f98] text-[12px] shrink-0" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>✕</button>
              </div>

              {/* Answer */}
              <div className="mb-3">
                <div className="flex items-center gap-1.5 mb-2">
                  <Lightbulb size={10} style={{ color: '#00ff66' }} />
                  <span className="hud-label">AI Analysis</span>
                  <span className="text-[12px] font-mono" style={{ marginLeft: 'auto', color: (copilotResponse.confidence ?? 85) >= 90 ? '#22c55e' : (copilotResponse.confidence ?? 85) >= 70 ? '#00ff66' : '#f59e0b', fontWeight: 500 }}>
                    {copilotResponse.confidence ?? 85}% confident
                  </span>
                </div>
                <p className="text-[12px]" style={{ color: '#e8e8e8', lineHeight: '1.5' }}>{copilotResponse.answer}</p>
              </div>

              {/* Reasoning */}
              <div className="mb-3 p-2" style={{ background: 'rgba(0, 255, 102, 0.03)', border: '1px solid rgba(0, 255, 102, 0.06)', borderRadius: '4px' }}>
                <div className="hud-label mb-1">Reasoning</div>
                <p className="text-[12px]" style={{ color: '#8a8f98', lineHeight: '1.5' }}>{copilotResponse.reasoning}</p>
              </div>

              {/* Hero Sequence Indicator — magic moment */}
              {heroSequenceActive && (
                <div className="mb-3 p-3"
                  style={{
                    background: heroSequenceStep >= 3 ? 'rgba(34, 197, 94, 0.04)' : 'rgba(0, 255, 102, 0.04)',
                    border: `1px solid ${heroSequenceStep >= 3 ? 'rgba(34, 197, 94, 0.15)' : 'rgba(0, 255, 102, 0.1)'}`,
                    borderRadius: '4px',
                  }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    {heroSequenceStep < 3 ? (
                      <Eye size={10} style={{ color: '#00ff66' }} />
                    ) : (
                      <Zap size={10} style={{ color: '#22c55e' }} />
                    )}
                    <span className="text-[12px]" style={{ color: heroSequenceStep >= 3 ? '#22c55e' : '#00ff66', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                      {heroSequenceStep === 0 && 'AI Investigating...'}
                      {heroSequenceStep === 1 && 'Tracing Reason Chain...'}
                      {heroSequenceStep === 2 && 'Calculating Waste Amount...'}
                      {heroSequenceStep >= 3 && 'Optimization Complete ✓'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {heroSequenceStep < 3 && (
                      <div className="flex gap-1">
                        {[0, 1, 2].map(i => (
                          <motion.div
                            key={i}
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ background: '#00ff66' }}
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                          />
                        ))}
                      </div>
                    )}
                    {/* Building reaction status */}
                    <div className="flex items-center gap-1.5 ml-auto">
                      <Radio size={8} style={{ color: heroSequenceStep >= 2 ? '#22c55e' : 'var(--color-danger)' }} />
                      <span className="text-[12px]" style={{ color: '#8a8f98', fontWeight: 400 }}>
                        Room{' '}
                        <span style={{ color: heroSequenceStep >= 3 ? '#22c55e' : 'var(--color-danger)', fontWeight: 600 }}>
                          {heroSequenceStep >= 3 ? 'optimized' : 'alert'}
                        </span>
                      </span>
                    </div>
                  </div>
                  {heroSequenceStep >= 3 && (
                    <motion.div
                      className="text-[12px] mt-2 pt-2"
                      style={{ color: '#22c55e', fontWeight: 500, borderTop: '1px solid rgba(34, 197, 94, 0.15)' }}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                    >
                      ₹58,900 waste eliminated · Room Zone B optimized · HVAC stopped
                    </motion.div>
                  )}
                </div>
              )}

              {/* Action */}
              {copilotResponse.action === 'navigate' && (
                <div className="flex items-center gap-2 p-2 mb-3"
                  style={{ background: 'rgba(0, 255, 102, 0.04)', border: '1px solid rgba(0, 255, 102, 0.1)', borderRadius: '4px' }}
                >
                  <Navigation size={10} style={{ color: '#00ff66' }} />
                  <span className="text-[12px]" style={{ color: '#00ff66', fontWeight: 500 }}>Navigating to affected area...</span>
                </div>
              )}

              {/* Related recommendations */}
              {relatedRecs.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 mb-2 mt-3 pt-3" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.03)' }}>
                    <AlertTriangle size={10} style={{ color: '#f59e0b' }} />
                    <span className="hud-label">Related Issues</span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {relatedRecs.slice(0, 2).map(rec => (
                      <div key={rec.id}
                        className="flex items-center justify-between p-2 transition-all duration-200"
                        style={{
                          background: 'rgba(255, 255, 255, 0.02)',
                          border: '1px solid rgba(255, 255, 255, 0.03)',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(0, 255, 102, 0.15)'}
                        onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.03)'}
                        onClick={() => submitCopilotQuery(`Tell me more about ${rec.title}`)}
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#00ff66' }} />
                          <span className="text-[12px] text-[#e8e8e8]">{rec.title}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-[12px]" style={{ color: '#f59e0b', fontWeight: 500 }}>₹{rec.savings.toLocaleString('en-IN')}</span>
                          <ArrowRight size={8} style={{ color: '#00ff66' }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
