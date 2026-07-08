import { create } from 'zustand';
import type { AIPhase, AIStatusPhase, Recommendation, Prediction, SimulationScenario, PortfolioBuilding, CopilotResponse, OptimizationPhase, OnboardingPhase, DemoAct, RoomGlow, AIThought, AICuriosity, BuildingDNA } from '@/types';
import { RECOMMENDATIONS, ADDITIONAL_RECOMMENDATIONS, PREDICTIONS_LIVE, PREDICTIONS_BY_MODE, RISKS_BY_MODE, PORTFOLIO_BUILDINGS, SIMULATION_SCENARIOS, COPILOT_RULES } from '@/data/mockData';

export type OccupantState = 'walking' | 'sitting' | 'standing' | 'gathering';

export interface Occupant {
  id: string;
  floor: number;
  currentPosition: [number, number, number];
  targetPosition: [number, number, number];
  state: OccupantState;
  phaseOffset: number;
  speed: number;
}

export interface SelectedRoom {
  floor: number;
  name: string;
  position: [number, number, number];
  occupancy: string;
  utilization: string;
  co2: string;
  temp: string;
  energyCost: string;
  issue?: string;
  waste?: string;
}

interface CameraState {
  position: [number, number, number];
  target: [number, number, number];
}

interface TelemetryState {
  // ── Existing state (backward compatible) ──
  occupants: Occupant[];
  updateOccupantTargets: () => void;
  activeCameraTarget: CameraState | null;
  flyTo: (position: [number, number, number], target: [number, number, number]) => void;
  resetCamera: () => void;
  clearCamera: () => void;
  energySavings: number;
  isOverdrive: boolean;
  simulateAnomaly: () => void;
  highlightFloor: number | null;
  dimBuilding: boolean;
  setHighlightFloor: (floor: number | null) => void;
  setDimBuilding: (dim: boolean) => void;
  selectedRoom: SelectedRoom | null;
  setSelectedRoom: (room: SelectedRoom | null) => void;

  // ── AI Scan ──
  aiScanPhase: AIPhase;
  scanningProgress: number;
  startAIScan: () => void;

  // ── AI Status (Cycling Indicator) ──
  aiStatus: AIStatusPhase;
  startAIStatusCycle: () => () => void;

  // ── Recommendations ──
  recommendations: Recommendation[];
  expandedRecommendation: string | null;
  toggleRecommendation: (id: string) => void;
  dismissRecommendation: (id: string) => void;
  activeSavings: number;
  totalSavingsFound: number;

  // ── Optimization ──
  isOptimizing: boolean;
  optimizationPhase: OptimizationPhase | null;
  startOptimization: () => void;
  optimizedSavings: number;

  // ── Simulation ──
  simulationScenario: string | null;
  simulationRunning: boolean;
  simulationResults: SimulationScenario['results'] | null;
  setSimulationScenario: (id: string | null) => void;
  runSimulation: () => void;
  liveSimOccupancy: number;
  setLiveSimOccupancy: (val: number) => void;

  // ── Portfolio ──
  portfolioMode: boolean;
  portfolioBuildings: PortfolioBuilding[];
  selectedPortfolioBuilding: string | null;
  enterPortfolio: () => void;
  exitPortfolio: () => void;
  selectPortfolioBuilding: (id: string | null) => void;

  // ── Predictions ──
  activeTimeMode: 'LIVE' | 'TODAY' | 'TOMORROW' | 'NEXT_WEEK';
  setActiveTimeMode: (mode: 'LIVE' | 'TODAY' | 'TOMORROW' | 'NEXT_WEEK') => void;
  predictions: Prediction[];
  predictionRisks: { label: string; severity: 'high' | 'medium' | 'low'; detail: string }[];

  // ── Copilot ──
  copilotQuery: string;
  copilotResponse: CopilotResponse | null;
  copilotThinking: boolean;
  submitCopilotQuery: (query: string) => void;
  clearCopilot: () => void;

  // ── Onboarding ──
  onboardingPhase: OnboardingPhase;
  illuminatedFloors: number[];
  illuminatedFloorIndex: number;
  startOnboarding: () => void;
  illuminateNextFloor: () => void;
  completeOnboarding: () => void;

  // ── Auto Anomaly ──
  autoAnomalyActive: boolean;
  autoAnomalyTarget: string | null;
  triggerAutoAnomaly: () => void;
  startAutoAnomaly: () => () => void;
  stopAutoAnomaly: () => void;

  // ── Hero Sequence ──
  heroSequenceActive: boolean;
  heroSequenceStep: number;
  startHeroSequence: () => void;
  advanceHeroSequence: () => void;
  resetHeroSequence: () => void;

  // ── Demo ──
  demoActive: boolean;
  demoStep: number;
  setDemoActive: (active: boolean) => void;
  setDemoStep: (step: number) => void;

  // ── Demo Acts ──
  demoAct: DemoAct;
  demoPhase: 'intro' | 'playing' | 'transitioning' | 'complete';
  setDemoAct: (act: DemoAct) => void;
  setDemoPhase: (phase: 'intro' | 'playing' | 'transitioning' | 'complete') => void;

  // ── Room Glow States ──
  roomGlowMap: Record<string, RoomGlow>;
  setRoomGlow: (roomId: string, state: RoomGlow) => void;
  clearRoomGlows: () => void;

  // ── AI Thoughts ──
  aiThought: AIThought | null;
  setAIThought: (thought: AIThought | null) => void;
  startAIThoughtCycle: () => () => void;

  // ── AI Curiosity ──
  aiCuriosity: AICuriosity | null;
  setAICuriosity: (curiosity: AICuriosity | null) => void;

  // ── Building DNA ──
  buildingDNA: BuildingDNA;
  setBuildingDNA: (dna: BuildingDNA) => void;

  // ── Vision Ending ──
  showVisionEnding: boolean;
  setShowVisionEnding: (show: boolean) => void;

  // ── Heatmap ──
  showHeatmap: boolean;
  setShowHeatmap: (show: boolean) => void;

  // ── Data Failover ──
  dataStreamConnected: boolean;
  simulationMode: boolean;
  checkDataConnection: () => void;
  setSimulationMode: (on: boolean) => void;

  // ── Live Savings Ticker ──
  liveSavingsTotal: number;
  startLiveTicker: () => void;

  // ── Privacy Shield ──
  privacyShieldActive: boolean;
  togglePrivacyShield: () => void;

  // ── Stress Test ──
  massExitActive: boolean;
  co2SpikeActive: boolean;
  stressMode: 'mass-exit' | 'co2' | null;
  toggleStressTest: () => void;
  fireMassExit: () => void;
  fireHighCO2: () => void;
  triggerMassExit: () => void;
  triggerCO2Spike: () => void;
  resetStressTest: () => void;

  // ── PHY Layer ──
  phyLayerVisible: boolean;
  togglePhyLayer: () => void;

  // ── Performance ──
  lowPowerMode: boolean;
  toggleLowPowerMode: () => void;
}

const FLOORS = 15;
const FLOOR_HEIGHT = 3.5;

const FLOOR_WAYPOINTS: [number, number, number][][] = Array.from({ length: FLOORS }, (_, floor) => {
  const y = floor * FLOOR_HEIGHT + 0.1;
  return [
    [-8, y, -6], [-5, y, -6], [-2, y, -6], [1, y, -6], [4, y, -6], [7, y, -6],
    [-8, y, -2], [-5, y, -2], [-2, y, -2], [1, y, -2], [4, y, -2], [7, y, -2],
    [-8, y, 2],  [-5, y, 2],  [-2, y, 2],  [1, y, 2],  [4, y, 2],  [7, y, 2],
    [-8, y, 6],  [-5, y, 6],  [-2, y, 6],  [1, y, 6],  [4, y, 6],  [7, y, 6],
    [0, y, 0], [0, y, -4], [0, y, 4],
    [-9, y, -8], [9, y, -8], [-9, y, 8], [9, y, 8],
  ];
});

function randomFloor() { return Math.floor(Math.random() * FLOORS); }

function randomWaypoint(floor: number): [number, number, number] {
  const pts = FLOOR_WAYPOINTS[floor];
  const base = pts[Math.floor(Math.random() * pts.length)];
  return [base[0] + (Math.random() - 0.5) * 1.5, base[1], base[2] + (Math.random() - 0.5) * 1.5];
}

function randomState(): OccupantState {
  const r = Math.random();
  if (r < 0.35) return 'walking';
  if (r < 0.60) return 'sitting';
  if (r < 0.80) return 'standing';
  return 'gathering';
}

function makeOccupants(count: number): Occupant[] {
  return Array.from({ length: count }, (_, i) => {
    const floor = randomFloor();
    const pos = randomWaypoint(floor);
    return {
      id: `occ-${i}`,
      floor,
      currentPosition: [...pos] as [number, number, number],
      targetPosition: randomWaypoint(floor),
      state: randomState(),
      phaseOffset: Math.random() * Math.PI * 2,
      speed: 0.8 + Math.random() * 0.6,
    };
  });
}

const initialOccupants = makeOccupants(50);
const allRecommendations = [...RECOMMENDATIONS, ...ADDITIONAL_RECOMMENDATIONS];
const initialSavings = allRecommendations
  .filter(r => r.status.type === 'active')
  .reduce((sum, r) => sum + r.savings, 0);

export const useTelemetryStore = create<TelemetryState>((set, get) => ({
  // ── Existing ──
  occupants: initialOccupants,
  activeCameraTarget: null,
  energySavings: 142850,
  isOverdrive: false,
  highlightFloor: null,
  dimBuilding: true,
  selectedRoom: null,

  updateOccupantTargets: () => set((state) => ({
    occupants: state.occupants.map(occ => ({
      ...occ,
      targetPosition: randomWaypoint(occ.floor),
      state: randomState(),
      floor: Math.random() < 0.05 ? randomFloor() : occ.floor,
    })),
    energySavings: state.energySavings + Math.floor(Math.random() * 80),
  })),

  flyTo: (position, target) => set({ activeCameraTarget: { position, target } }),
  resetCamera: () => set({ activeCameraTarget: { position: [22, 28, 32], target: [0, 0, 0] } }),
  clearCamera: () => set({ activeCameraTarget: null }),
  simulateAnomaly: () => set((state) => ({ isOverdrive: !state.isOverdrive })),
  setHighlightFloor: (floor) => set({ highlightFloor: floor }),
  setDimBuilding: (dim) => set({ dimBuilding: dim }),
  setSelectedRoom: (room) => set({ selectedRoom: room }),

  // ── Onboarding ──
  onboardingPhase: 'idle' as OnboardingPhase,
  illuminatedFloors: [],
  illuminatedFloorIndex: 0,

  // ── AI Scan ──
  aiScanPhase: 'idle' as AIPhase,
  scanningProgress: 0,

  startAIScan: () => {
    set({ onboardingPhase: 'scanning', aiScanPhase: 'scanning', scanningProgress: 0 });
    const interval = setInterval(() => {
      const current = get().scanningProgress;
      if (current >= 100) {
        clearInterval(interval);
        set({ aiScanPhase: 'analyzing' });
        setTimeout(() => {
          set({ aiScanPhase: 'complete' });
          set({ onboardingPhase: 'illuminating' });
          // Start illumination sequence
          const illInterval = setInterval(() => {
            get().illuminateNextFloor();
          }, 180);
          // Stop after all floors illuminated
          setTimeout(() => {
            clearInterval(illInterval);
            set({ onboardingPhase: 'activating' });
            setTimeout(() => {
              set({ onboardingPhase: 'complete', dimBuilding: false, highlightFloor: null });
            }, 600);
          }, (15 * 180) + 200);
        }, 1500);
        // Start live savings ticker
        get().startLiveTicker();
      } else {
        set({ scanningProgress: current + 2 });
      }
    }, 60);
  },

  startOnboarding: () => {
    set({ onboardingPhase: 'scanning', illuminatedFloors: [], illuminatedFloorIndex: 0 });
    get().startAIScan();
  },

  illuminateNextFloor: () => {
    const { illuminatedFloors, illuminatedFloorIndex } = get();
    const nextIdx = illuminatedFloorIndex;
    if (nextIdx >= 15) return;
    set({
      illuminatedFloors: [...illuminatedFloors, nextIdx],
      illuminatedFloorIndex: nextIdx + 1,
      highlightFloor: nextIdx,
    });
  },

  completeOnboarding: () => {
    set({
      onboardingPhase: 'complete',
      dimBuilding: false,
      highlightFloor: null,
      illuminatedFloors: Array.from({ length: 15 }, (_, i) => i),
      illuminatedFloorIndex: 15,
    });
  },

  // ── AI Status Cycle ──
  aiStatus: 'OBSERVING' as AIStatusPhase,

  startAIStatusCycle: () => {
    const phases: AIStatusPhase[] = ['OBSERVING', 'LEARNING', 'REASONING', 'PREDICTING', 'OPTIMIZING'];
    let idx = 0;
    const interval = setInterval(() => {
      idx = (idx + 1) % phases.length;
      set({ aiStatus: phases[idx] });
    }, 3000);
    return () => clearInterval(interval);
  },

  // ── Recommendations ──
  recommendations: allRecommendations,
  expandedRecommendation: null,
  activeSavings: initialSavings,
  totalSavingsFound: initialSavings,

  toggleRecommendation: (id) => set((state) => ({
    expandedRecommendation: state.expandedRecommendation === id ? null : id,
  })),

  dismissRecommendation: (id) => set((state) => {
    const updated = state.recommendations.map(r =>
      r.id === id ? { ...r, status: { type: 'optimized' as const, timestamp: Date.now() } } : r
    );
    const activeSavings = updated
      .filter(r => r.status.type === 'active')
      .reduce((sum, r) => sum + r.savings, 0);
    return { recommendations: updated, activeSavings };
  }),

  // ── Optimization ──
  isOptimizing: false,
  optimizationPhase: null,
  optimizedSavings: 0,

  startOptimization: () => {
    const state = get();
    if (state.isOptimizing) return;

    set({ isOptimizing: true, optimizationPhase: { step: 'detect', progress: 0 } });

    const steps: OptimizationPhase['step'][] = [
      'detect', 'act_hvac', 'act_lighting', 'act_cleaning',
      'impact_energy', 'impact_savings', 'complete'
    ];

    let stepIndex = 0;
    const advanceStep = () => {
      if (stepIndex >= steps.length) {
        const activeRecs = get().recommendations.filter(r => r.status.type === 'active');
        const totalSavings = activeRecs.reduce((sum, r) => sum + r.savings, 0);
        set((s) => ({
          isOptimizing: false,
          optimizationPhase: null,
          optimizedSavings: s.optimizedSavings + totalSavings,
          recommendations: s.recommendations.map(r =>
            r.status.type === 'active' ? { ...r, status: { type: 'optimized' as const, timestamp: Date.now() } } : r
          ),
          activeSavings: 0,
          energySavings: s.energySavings + Math.floor(totalSavings / 100),
        }));
        return;
      }

      set({
        optimizationPhase: { step: steps[stepIndex], progress: 0 },
      });

      let progress = 0;
      const progressInterval = setInterval(() => {
        progress += 5;
        if (progress >= 100) {
          clearInterval(progressInterval);
          stepIndex++;
          setTimeout(advanceStep, 200);
        } else {
          set({ optimizationPhase: { step: steps[stepIndex], progress } });
        }
      }, 50);
    };

    setTimeout(advanceStep, 500);
  },

  // ── Simulation ──
  simulationScenario: null,
  simulationRunning: false,
  simulationResults: null,

  setSimulationScenario: (id) => {
    if (!id) {
      set({ simulationScenario: null, simulationResults: null });
      return;
    }
    set({ simulationScenario: id });
  },

  runSimulation: () => {
    const { simulationScenario } = get();
    if (!simulationScenario) return;

    const scenario = SIMULATION_SCENARIOS.find(s => s.id === simulationScenario);
    if (!scenario) return;

    set({ simulationRunning: true });

    setTimeout(() => {
      set({
        simulationRunning: false,
        simulationResults: scenario.results,
      });
    }, 2000);
  },

  liveSimOccupancy: 51,
  setLiveSimOccupancy: (val) => set({ liveSimOccupancy: val }),

  // ── Portfolio ──
  portfolioMode: false,
  portfolioBuildings: PORTFOLIO_BUILDINGS,
  selectedPortfolioBuilding: null,

  enterPortfolio: () => set({ portfolioMode: true, activeCameraTarget: { position: [0, 60, 80], target: [0, 0, 0] } }),
  exitPortfolio: () => set({ portfolioMode: false, selectedPortfolioBuilding: null }),
  selectPortfolioBuilding: (id) => {
    set({ selectedPortfolioBuilding: id });
    if (id) {
      const building = PORTFOLIO_BUILDINGS.find(b => b.id === id);
      if (building) {
        set({ activeCameraTarget: {
          position: [building.position[0] + 15, 20, building.position[2] + 20],
          target: [building.position[0], 8, building.position[2]],
        }});
      }
    }
  },

  // ── Predictions ──
  activeTimeMode: 'LIVE' as 'LIVE' | 'TODAY' | 'TOMORROW' | 'NEXT_WEEK',
  setActiveTimeMode: (mode) => set({
    activeTimeMode: mode,
    predictions: PREDICTIONS_BY_MODE[mode],
    predictionRisks: RISKS_BY_MODE[mode],
  }),
  predictions: PREDICTIONS_LIVE,
  predictionRisks: RISKS_BY_MODE['LIVE'],

  // ── Copilot ──
  copilotQuery: '',
  copilotResponse: null,
  copilotThinking: false,

  submitCopilotQuery: (query) => {
    set({ copilotQuery: query, copilotThinking: true, copilotResponse: null });

    // Check for hero moment trigger
    const q = query.toLowerCase();
    const isHeroTrigger = /why.*energy.*high/.test(q) || /why.*electricity.*high/.test(q);

    setTimeout(() => {
      let matched = false;

      for (const rule of COPILOT_RULES) {
        for (const pattern of rule.patterns) {
          if (pattern.test(q)) {
            const response: CopilotResponse = {
              query,
              ...rule.response,
              relatedRecommendations: get().recommendations
                .filter(r => r.status.type === 'active')
                .slice(0, 3)
                .map(r => r.id),
            };

            set({ copilotResponse: response, copilotThinking: false });

            if (response.action === 'navigate' && response.targetPosition) {
              set({ activeCameraTarget: {
                position: [
                  response.targetPosition[0] + 10,
                  response.targetPosition[1] + 5,
                  response.targetPosition[2] + 10,
                ],
                target: response.targetPosition,
              }});
              if (response.targetFloor !== undefined) {
                set({ highlightFloor: response.targetFloor, dimBuilding: true });
              }
            }

            // If hero trigger, start hero sequence after copilot responds
            if (isHeroTrigger) {
              setTimeout(() => get().startHeroSequence(), 500);
            }

            matched = true;
            break;
          }
        }
        if (matched) break;
      }

      if (!matched) {
        set({
          copilotResponse: {
            query,
            answer: 'I scanned the building but couldn\'t find a specific answer to that question. I can help with: energy analysis, room utilization, predictions, maintenance alerts, waste detection, building comparisons, and optimization recommendations. Try asking about "energy", "unused rooms", "tomorrow\'s occupancy", or "maintenance priorities".',
            reasoning: 'Query did not match any known intent pattern in the AI knowledge base.',
            action: 'text_only',
          },
          copilotThinking: false,
        });
      }
    }, 1500);
  },

  clearCopilot: () => set({ copilotQuery: '', copilotResponse: null }),

  // ── Auto Anomaly ──
  autoAnomalyActive: false,
  autoAnomalyTarget: null,

  triggerAutoAnomaly: () => {
    const recommendations = get().recommendations.filter(r => r.status.type === 'active');
    if (recommendations.length === 0) return;
    const target = recommendations[Math.floor(Math.random() * recommendations.length)];
    set({
      autoAnomalyActive: true,
      autoAnomalyTarget: target.id,
      activeCameraTarget: {
        position: [target.position[0] + 8, target.position[1] + 5, target.position[2] + 8],
        target: target.position,
      },
      highlightFloor: target.floor,
      dimBuilding: true,
    });
    setTimeout(() => {
      get().toggleRecommendation(target.id);
    }, 1000);
    setTimeout(() => {
      set({ autoAnomalyActive: false, autoAnomalyTarget: null });
    }, 6000);
  },

  startAutoAnomaly: () => {
    set({ autoAnomalyActive: true });
    const interval = setInterval(() => {
      get().triggerAutoAnomaly();
    }, 30000);
    return () => {
      clearInterval(interval);
      set({ autoAnomalyActive: false });
    };
  },

  stopAutoAnomaly: () => set({ autoAnomalyActive: false }),

  // ── Hero Sequence ──
  heroSequenceActive: false,
  heroSequenceStep: 0,

  startHeroSequence: () => {
    set({ heroSequenceActive: true, heroSequenceStep: 0 });
    const rec = get().recommendations.find(r => r.id === 'rec-1');
    if (!rec) return;

    // Step 0: Navigate to Floor 11, zoom in, set room alert glow
    set({
      activeCameraTarget: {
        position: [rec.position[0] + 4, rec.position[1] + 2, rec.position[2] + 4],
        target: rec.position,
      },
      highlightFloor: 11,
      dimBuilding: true,
    });
    get().setRoomGlow('conf-11-A', 'alert');

    // Step 1: After 1.5s, show reason chain animation
    setTimeout(() => {
      set({ heroSequenceStep: 1 });
      get().toggleRecommendation('rec-1');
    }, 1500);

    // Step 2: After 4s, show the waste ticking up
    setTimeout(() => {
      set({ heroSequenceStep: 2 });
    }, 5500);

    // Step 3: After 5s, auto-execute optimize (room red→green)
    setTimeout(() => {
      set({ heroSequenceStep: 3 });
      // Dismiss the recommendation (simulates optimize)
      get().dismissRecommendation('rec-1');
      // Change room color visual
      set({ energySavings: get().energySavings + 589 });
      // Set room to optimized glow
      get().setRoomGlow('conf-11-A', 'optimized');
    }, 10500);

    // Step 4: After 7s, complete
    setTimeout(() => {
      set({
        heroSequenceStep: 4,
        highlightFloor: null,
        dimBuilding: false,
        resetCamera: () => set({ activeCameraTarget: { position: [22, 28, 32], target: [0, 0, 0] } }),
      });
      get().resetCamera();
    }, 14500);

    // Step 5: After 8s, reset hero
    setTimeout(() => {
      set({ heroSequenceActive: false, heroSequenceStep: 0 });
      get().clearRoomGlows();
    }, 16500);
  },

  advanceHeroSequence: () => set((s) => ({ heroSequenceStep: s.heroSequenceStep + 1 })),
  resetHeroSequence: () => set({ heroSequenceActive: false, heroSequenceStep: 0 }),

  // ── Demo ──
  demoActive: false,
  demoStep: 0,

  setDemoActive: (active) => set({ demoActive: active, demoStep: 0 }),
  setDemoStep: (step) => set({ demoStep: step }),

  // ── Demo Acts ──
  demoAct: 1 as DemoAct,
  demoPhase: 'intro' as 'intro' | 'playing' | 'transitioning' | 'complete',

  setDemoAct: (act) => set({ demoAct: act }),
  setDemoPhase: (phase) => set({ demoPhase: phase }),

  // ── Room Glow ──
  roomGlowMap: {},

  setRoomGlow: (roomId, state) => set((prev) => ({
    roomGlowMap: { ...prev.roomGlowMap, [roomId]: state },
  })),

  clearRoomGlows: () => set({ roomGlowMap: {} }),

  // ── AI Thoughts ──
  aiThought: null,

  setAIThought: (thought) => set({ aiThought: thought }),

  startAIThoughtCycle: () => {
    const thoughts: AIThought[] = [
      { text: 'Thinking...', phase: 'thinking' },
      { text: 'Comparing Similar Buildings...', phase: 'comparing' },
      { text: 'Learning...', phase: 'learning' },
      { text: 'Checking Historical Patterns...', phase: 'checking' },
      { text: 'Running Simulation...', phase: 'simulating' },
    ];
    let idx = 0;
    set({ aiThought: thoughts[0] });
    const interval = setInterval(() => {
      idx = (idx + 1) % thoughts.length;
      set({ aiThought: thoughts[idx] });
    }, 2000);
    return () => clearInterval(interval);
  },

  // ── AI Curiosity ──
  aiCuriosity: null,

  setAICuriosity: (curiosity) => set({ aiCuriosity: curiosity }),

  // ── Building DNA ──
  buildingDNA: {
    daysLearned: 42,
    weekdayPeak: '10:00 AM',
    weekendOccupancyPct: 22,
    uniqueBehaviors: [
      'Floor 7 consistently underutilized on Fridays',
      'Zone B HVAC waste pattern detected 8 times',
      'Meeting room 4A booking-to-usage ratio: 3:1',
    ],
  },

  setBuildingDNA: (dna) => set({ buildingDNA: dna }),

  // ── Vision Ending ──
  showVisionEnding: false,

  setShowVisionEnding: (show) => set({ showVisionEnding: show }),

  // ── Heatmap ──
  showHeatmap: false,

  setShowHeatmap: (show) => set({ showHeatmap: show }),

  // ── Data Failover ──
  dataStreamConnected: true,
  simulationMode: false,

  checkDataConnection: () => {
    const connected = get().dataStreamConnected;
    if (!connected) return;
    // Simulate a data heartbeat drop after a random interval
    const timeout = setTimeout(() => {
      set({ dataStreamConnected: false, simulationMode: true });
    }, 120000 + Math.random() * 60000);
    return () => clearTimeout(timeout);
  },

  setSimulationMode: (on) => set({
    simulationMode: on,
    dataStreamConnected: !on,
  }),

  // ── Live Savings Ticker ──
  liveSavingsTotal: 401300,

  startLiveTicker: () => {
    if ((get() as any)._liveTickerInterval) return;
    const interval = setInterval(() => {
      const current = get().liveSavingsTotal;
      set({ liveSavingsTotal: current + 0.125 });
    }, 1000);
    (get() as any)._liveTickerInterval = interval;
  },

  // ── Privacy Shield ──
  privacyShieldActive: false,

  togglePrivacyShield: () => set((s) => ({ privacyShieldActive: !s.privacyShieldActive })),

  // ── Stress Test ──
  massExitActive: false,
  co2SpikeActive: false,
  stressMode: null,

  toggleStressTest: () => {
    const state = get();
    if (state.stressMode === 'mass-exit') {
      state.resetStressTest();
    } else if (state.stressMode === 'co2') {
      state.resetStressTest();
    } else {
      state.triggerMassExit();
    }
  },

  fireMassExit: () => { get().triggerMassExit(); },

  fireHighCO2: () => { get().triggerCO2Spike(); },

  triggerMassExit: () => {
    const state = get();
    if (state.massExitActive) return;
    set({ massExitActive: true, stressMode: 'mass-exit' });
    // Redirect all occupants to ground floor exits
    const exitPoints: [number, number, number][] = [
      [12, 0.1, 10], [-12, 0.1, 10], [12, 0.1, -10], [-12, 0.1, -10],
      [10, 0.1, 8], [-10, 0.1, 8], [10, 0.1, -8], [-10, 0.1, -8],
    ];
    set({
      occupants: state.occupants.map(occ => ({
        ...occ,
        floor: 0,
        targetPosition: exitPoints[Math.floor(Math.random() * exitPoints.length)],
        state: 'walking' as OccupantState,
        speed: 2 + Math.random() * 1.5,
      })),
    });
    state.clearRoomGlows();
    // Auto-reset after 5 seconds
    setTimeout(() => {
      get().resetStressTest();
    }, 5000);
    // Analytics
    if (typeof window !== 'undefined' && (window as any).posthog) {
      (window as any).posthog.capture('stress_test_triggered', { type: 'mass_exit' });
    }
  },

  triggerCO2Spike: () => {
    const state = get();
    if (state.co2SpikeActive) return;
    set({ co2SpikeActive: true, stressMode: 'co2' });
    state.setRoomGlow('conf-11-B', 'alert');
    state.flyTo([8, 11 * FLOOR_HEIGHT + 6, 4], [8, 11 * FLOOR_HEIGHT, 0]);
    state.setHighlightFloor(11);
    state.setDimBuilding(true);
    // Auto-reset after 6 seconds
    setTimeout(() => {
      get().resetStressTest();
    }, 6000);
    // Analytics
    if (typeof window !== 'undefined' && (window as any).posthog) {
      (window as any).posthog.capture('stress_test_triggered', { type: 'co2_spike' });
    }
  },

  resetStressTest: () => {
    const state = get();
    state.clearRoomGlows();
    set({
      massExitActive: false,
      co2SpikeActive: false,
      stressMode: null,
      highlightFloor: null,
      dimBuilding: false,
      selectedRoom: null,
    });
    state.resetCamera();
  },

  // ── PHY Layer ──
  phyLayerVisible: false,

  togglePhyLayer: () => {
    const next = !get().phyLayerVisible;
    set({ phyLayerVisible: next });
    // Analytics
    if (typeof window !== 'undefined' && (window as any).posthog) {
      (window as any).posthog.capture('phy_layer_toggled', { visible: next });
    }
  },

  // ── Performance ──
  lowPowerMode: false,
  toggleLowPowerMode: () => set((s) => ({ lowPowerMode: !s.lowPowerMode })),
}));

export const FLOOR_HEIGHT_CONST = FLOOR_HEIGHT;
export const FLOORS_COUNT = FLOORS;
export const BUILDING_WIDTH = 26;
export const BUILDING_DEPTH = 22;
