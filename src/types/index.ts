export type AIPhase = 'idle' | 'scanning' | 'analyzing' | 'complete';
export type AIStatusPhase = 'OBSERVING' | 'LEARNING' | 'REASONING' | 'PREDICTING' | 'OPTIMIZING';
export type OnboardingPhase = 'idle' | 'scanning' | 'illuminating' | 'activating' | 'complete';
export type DemoAct = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type RoomGlow = 'none' | 'scanning' | 'alert' | 'optimized';
export type AIThoughtPhase = 'thinking' | 'comparing' | 'learning' | 'checking' | 'simulating';

export interface StartupStream {
  label: string;
  icon: string;
  duration: number;
  highlight?: boolean;
}

export interface AITimelineEvent {
  time: string;
  label: string;
  type: 'event' | 'detection' | 'action' | 'savings';
  delta?: string;
}

export interface BuildingDNA {
  daysLearned: number;
  weekdayPeak: string;
  weekendOccupancyPct: number;
  uniqueBehaviors: string[];
}

export interface AIThought {
  text: string;
  phase: AIThoughtPhase;
}

export interface AICuriosity {
  active: boolean;
  label: string;
  detail: string;
}

export interface ReasoningNode {
  id: string;
  label: string;
  value: string;
  type: 'observation' | 'event' | 'rule' | 'conclusion';
  children: ReasoningNode[];
  confidence?: number;
  delta?: string;
}

export interface RecommendationStatus {
  type: 'active' | 'optimized' | 'dismissed';
  timestamp: number;
}

export interface ConfidenceDetail {
  score: number;
  daysOfData: number;
  sources: string[];
}

export interface Recommendation {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  location: string;
  floor: number;
  position: [number, number, number];
  savings: number;
  currency: string;
  confidence: number;
  confidenceDetail?: ConfidenceDetail;
  color: string;
  icon: string;
  causalChain: ReasoningNode[];
  similarPastIssues: BuildingMemoryEntry[];
  status: RecommendationStatus;
  category: 'hvac' | 'lighting' | 'cleaning' | 'occupancy' | 'maintenance' | 'energy' | 'co2';
}

export function getRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 14) return 'Last week';
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 60) return 'Last month';
  return `${Math.floor(diffDays / 30)} months ago`;
}

export interface BuildingMemoryEntry {
  id: string;
  title: string;
  description: string;
  date: string;
  resolution: string;
  lessonLearned: string;
  savingsAchieved: number;
}

export interface Prediction {
  metric: string;
  value: string;
  unit: string;
  confidence: number;
  trend: 'up' | 'down' | 'stable';
  delta: string;
  explanation: string;
}

export interface SimulationScenario {
  id: string;
  label: string;
  description: string;
  params: {
    occupancyMultiplier?: number;
    hvacMultiplier?: number;
    tempSetpointDelta?: number;
    meetingReduction?: number;
    weekendOptimization?: boolean;
    electrification?: boolean;
  };
  results: {
    hvacDemand: string;
    hvacDelta: string;
    energyCost: string;
    costDelta: string;
    carbonDelta: string;
    comfortImpact: string;
    savings: number;
  };
}

export interface PortfolioBuilding {
  id: string;
  name: string;
  location: string;
  type: string;
  sqft: number;
  floors: number;
  healthScore: number;
  activeAlerts: number;
  criticalAlerts: number;
  monthlySavings: number;
  totalSavingsYTD: number;
  energyPerSqft: number;
  occupancyRate: number;
  underperforming: boolean;
  focusPriority: number;
  position: [number, number, number];
}

export interface CopilotResponse {
  query: string;
  answer: string;
  reasoning: string;
  confidence?: number;
  action: 'navigate' | 'highlight' | 'show_data' | 'text_only';
  targetPosition?: [number, number, number];
  targetFloor?: number;
  relatedRecommendations?: string[];
}

export interface OptimizationPhase {
  step: 'detect' | 'act_hvac' | 'act_lighting' | 'act_cleaning' | 'impact_energy' | 'impact_savings' | 'complete';
  progress: number;
}

export interface BuildingRoom {
  id: string;
  name: string;
  type: 'conference' | 'office' | 'workstation' | 'cafeteria' | 'server' | 'washroom' | 'ahu' | 'electrical' | 'staircase' | 'elevator' | 'parking' | 'reception' | 'lobby' | 'ceo_office' | 'meeting' | 'storage' | 'breakroom';
  position: [number, number, number];
  size: [number, number, number];
  floor: number;
  color?: string;
  hasLight?: boolean;
  lightColor?: string;
  occupancy?: number;
  capacity?: number;
  co2?: number;
  temp?: number;
}

export interface FloorLayout {
  floor: number;
  name: string;
  height: number;
  rooms: BuildingRoom[];
}
