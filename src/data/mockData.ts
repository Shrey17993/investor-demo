import type { Recommendation, BuildingMemoryEntry, PortfolioBuilding, Prediction, ReasoningNode } from '@/types';

/* ─── Building Memory ─── */
export const BUILDING_MEMORY: BuildingMemoryEntry[] = [
  {
    id: 'mem-1',
    title: 'HVAC Zone A Overnight Runtime',
    description: 'AHU-3 continued cooling Zone A from 10 PM to 6 AM despite zero occupancy. Badge data confirmed no after-hours access.',
    date: '12 Jun 2025',
    resolution: 'Scheduled AHU-3 to follow occupancy-based setpoint. Installed motion sensor override.',
    lessonLearned: 'Cross-referencing badge + HVAC data catches 94% of overnight waste events.',
    savingsAchieved: 124000,
  },
  {
    id: 'mem-2',
    title: 'Meeting Room 7B Pre-Book Waste',
    description: 'Room 7B booked 9-5 daily but used avg 2.1 hrs. HVAC pre-cooled from 8 AM daily.',
    date: '28 May 2025',
    resolution: 'Implemented 30-min pre-cool only after occupancy confirmed. Saved ₹2,100/day.',
    lessonLearned: 'Calendar + badge + HVAC triangulation identifies book-but-no-show patterns.',
    savingsAchieved: 54600,
  },
  {
    id: 'mem-3',
    title: 'Weekend Lighting Override',
    description: 'Floor 4-6 lights remained at 100% during maintenance weekend despite only 3 staff present.',
    date: '15 Apr 2025',
    resolution: 'Zoned lighting schedule linked to access card swipes for maintenance staff.',
    lessonLearned: 'Lighting zones should follow occupancy, not calendar schedules.',
    savingsAchieved: 18300,
  },
  {
    id: 'mem-4',
    title: 'Chiller Plant Optimization',
    description: 'Both chillers running at 40% load each instead of one at 80%. 23% efficiency loss.',
    date: '02 Mar 2025',
    resolution: 'AI-recommended sequencing: single chiller at optimal load. Second chiller auto-starts at 75% threshold.',
    lessonLearned: 'Chiller sequencing optimization saves 15-23% without equipment upgrades.',
    savingsAchieved: 289000,
  },
  {
    id: 'mem-5',
    title: 'CO₂ Spike in Conference 3A',
    description: 'CO₂ reached 1,850 ppm during a 4-hour client meeting. HVAC was in economy mode.',
    date: '20 Jan 2025',
    resolution: 'Demand-controlled ventilation activated. CO₂ now triggers HVAC boost at 1,000 ppm.',
    lessonLearned: 'CO₂ monitoring should tie directly to HVAC airflow, not just alerting.',
    savingsAchieved: 0,
  },
];

/* ─── Causal Chains ─── */
const hvacWasteChain: ReasoningNode[] = [
  {
    id: 'rc-1', label: 'Calendar Event', value: 'Meeting Scheduled: 9:00-10:00',
    type: 'event', children: [], confidence: 100,
  },
  {
    id: 'rc-2', label: 'Calendar Update', value: 'Meeting Cancelled at 8:47',
    type: 'event', children: [], confidence: 100,
  },
  {
    id: 'rc-3', label: 'Badge Access Logs', value: 'All 12 attendees badged out by 9:18',
    type: 'observation', children: [], confidence: 99,
  },
  {
    id: 'rc-4', label: 'Occupancy Sensors', value: 'Zero occupancy detected 9:18-10:00',
    type: 'observation', children: [], confidence: 97,
  },
  {
    id: 'rc-5', label: 'HVAC Runtime Logs', value: 'AHU-7 continued cooling at 100% until 10:00',
    type: 'observation', children: [], confidence: 98,
  },
  {
    id: 'rc-6', label: 'Historical Pattern (31 days)', value: '89% of cancelled meetings show same HVAC waste pattern',
    type: 'rule', children: [], confidence: 91,
  },
  {
    id: 'rc-7', label: 'Energy Impact', value: '₹58,900 wasted today (42 kWh × ₹14.02/kWh × 42 min)',
    type: 'conclusion', children: [
      { id: 'rc-7a', label: 'Extrapolated Loss', value: '₹12.4L/year if uncorrected', type: 'conclusion', children: [], confidence: 85 },
      { id: 'rc-7b', label: 'Similar Issue (12 Jun)', value: 'Zone A: ₹1.24L saved after fix', type: 'observation', children: [], confidence: 94 },
    ], confidence: 97,
  },
];

const underutilizedChain: ReasoningNode[] = [
  {
    id: 'uc-1', label: 'Calendar Analysis', value: '4 rooms booked 24 collective hours today',
    type: 'event', children: [], confidence: 100,
  },
  {
    id: 'uc-2', label: 'Badge + Sensor', value: 'Actual occupancy: 42 min combined across all 4 rooms',
    type: 'observation', children: [], confidence: 96,
  },
  {
    id: 'uc-3', label: 'HVAC Pre-cool Waste', value: 'All 4 rooms were pre-cooled from 8 AM (avg 3.2 hrs each)',
    type: 'observation', children: [], confidence: 95,
  },
  {
    id: 'uc-4', label: 'Lighting Waste', value: 'Lights at 100% in all rooms throughout booking windows',
    type: 'observation', children: [], confidence: 93,
  },
  {
    id: 'uc-5', label: 'Impact', value: '₹48,200 lost today (HVAC: ₹31,400 + Lighting: ₹12,800 + Cleaning: ₹4,000)',
    type: 'conclusion', children: [
      { id: 'uc-5a', label: 'Recommendation', value: 'Convert 2 rooms to hot-desking, install occupancy-based HVAC control', type: 'conclusion', children: [], confidence: 92 },
    ], confidence: 94,
  },
];

const co2Chain: ReasoningNode[] = [
  {
    id: 'cc-1', label: 'Sensor Reading', value: 'CO₂ at 1,450 ppm in Conference 3B',
    type: 'observation', children: [], confidence: 99,
  },
  {
    id: 'cc-2', label: 'HVAC Mode', value: 'Economy mode active (minimum outside air)',
    type: 'observation', children: [], confidence: 97,
  },
  {
    id: 'cc-3', label: 'Occupancy', value: '8 people in room designed for 6 (133% capacity)',
    type: 'observation', children: [], confidence: 95,
  },
  {
    id: 'cc-4', label: 'ASHRAE Standard', value: 'Required ventilation: 20 CFM/person → 160 CFM needed, 80 CFM supplied',
    type: 'rule', children: [], confidence: 100,
  },
  {
    id: 'cc-5', label: 'Projected Impact', value: '₹32,100/year in productivity loss (cognitive decline at >1,000 ppm)',
    type: 'conclusion', children: [
      { id: 'cc-5a', label: 'Health Risk', value: 'Prolonged exposure causes headaches, fatigue, reduced decision quality', type: 'rule', children: [], confidence: 88 },
    ], confidence: 94,
  },
];

const cleaningChain: ReasoningNode[] = [
  {
    id: 'cl-1', label: 'Footfall Sensors', value: 'Floor 5 had 23 people today (avg floor: 84)',
    type: 'observation', children: [], confidence: 98,
  },
  {
    id: 'cl-2', label: 'Historical Pattern', value: 'Floor 5 has averaged 31% of normal footfall for 6 consecutive days',
    type: 'observation', children: [], confidence: 95,
  },
  {
    id: 'cl-3', label: 'Reason', value: 'Team relocated to Floor 8 for project sprint this week',
    type: 'event', children: [], confidence: 93,
  },
  {
    id: 'cl-4', label: 'Cleaning Policy', value: 'Standard: daily cleaning regardless of footfall (₹1,200/floor/day)',
    type: 'rule', children: [], confidence: 100,
  },
  {
    id: 'cl-5', label: 'Savings', value: 'Skip cleaning today: ₹1,200 saved. Skip rest of week: ₹7,200 saved',
    type: 'conclusion', children: [], confidence: 99,
  },
];

/* ─── Recommendations (Decision-Focused Labels) ─── */
export const RECOMMENDATIONS: Recommendation[] = [
  {
    id: 'rec-1',
    title: 'Turn OFF Zone B',
    subtitle: 'Floor 11 · ₹58,900/day waste',
    description: 'Meeting 9-10 cancelled, badge confirms all left at 9:18, HVAC continued cooling empty room until 10:00.',
    location: 'Zone B, Floor 11',
    floor: 11,
    position: [8, 11 * 3.5 + 5, 0],
    savings: 58900,
    currency: '₹',
    confidence: 97,
    confidenceDetail: { score: 97, daysOfData: 42, sources: ['WiFi Sensing', 'HVAC Logs', 'Badge Access'] },
    color: '#ef5350',
    icon: 'alert-triangle',
    causalChain: hvacWasteChain,
    similarPastIssues: [BUILDING_MEMORY[0], BUILDING_MEMORY[1]],
    status: { type: 'active', timestamp: Date.now() },
    category: 'hvac',
  },
  {
    id: 'rec-2',
    title: 'Convert to Hot-Desking',
    subtitle: '4 rooms · ₹48,200/day waste',
    description: '4 meeting rooms booked 24 total hours but used only 42 minutes combined. Pre-cooling and lighting wasted.',
    location: 'Floors 5, 7',
    floor: 5,
    position: [-8, 5 * 3.5 + 5, 3],
    savings: 48200,
    currency: '₹',
    confidence: 94,
    confidenceDetail: { score: 94, daysOfData: 60, sources: ['Calendar API', 'Badge Access', 'PIR Sensors'] },
    color: '#f59e0b',
    icon: 'box',
    causalChain: underutilizedChain,
    similarPastIssues: [BUILDING_MEMORY[1]],
    status: { type: 'active', timestamp: Date.now() },
    category: 'occupancy',
  },
  {
    id: 'rec-3',
    title: 'Boost Ventilation',
    subtitle: 'Conference 3B · ₹32,100/year cost',
    description: 'CO₂ at 1,450 ppm in Conference 3B. HVAC in economy mode, 8 people in room for 6. Ventilation at 50% requirement.',
    location: 'Floor 3, Conference 3B',
    floor: 3,
    position: [8, 3 * 3.5 + 5, 5],
    savings: 32100,
    currency: '₹',
    confidence: 94,
    confidenceDetail: { score: 94, daysOfData: 90, sources: ['CO₂ Sensors', 'HVAC Mode', 'Occupancy'] },
    color: '#f59e0b',
    icon: 'flame',
    causalChain: co2Chain,
    similarPastIssues: [BUILDING_MEMORY[4]],
    status: { type: 'active', timestamp: Date.now() },
    category: 'co2',
  },
  {
    id: 'rec-4',
    title: 'Skip Cleaning Today',
    subtitle: 'Floor 5 · ₹1,200/day savings',
    description: 'Floor 5 footfall at 31% of normal (team relocated). Daily cleaning ₹1,200 can be skipped.',
    location: 'Floor 5',
    floor: 5,
    position: [-2, 5 * 3.5 + 5, -6],
    savings: 1200,
    currency: '₹',
    confidence: 99,
    confidenceDetail: { score: 99, daysOfData: 30, sources: ['Footfall Sensors', 'HR Schedule', 'Historical Pattern'] },
    color: '#10b981',
    icon: 'check-circle',
    causalChain: cleaningChain,
    similarPastIssues: [],
    status: { type: 'active', timestamp: Date.now() },
    category: 'cleaning',
  },
];

export const ADDITIONAL_RECOMMENDATIONS: Recommendation[] = [
  {
    id: 'rec-5',
    title: 'Dim Floors 2-4',
    subtitle: 'After Hours · ₹28,400/day waste',
    description: '42% of lights on floors 2-4 remained active after 8 PM despite <5% occupancy. No after-hours events scheduled.',
    location: 'Floors 2, 3, 4',
    floor: 3,
    position: [0, 3 * 3.5 + 5, 0],
    savings: 28400,
    currency: '₹',
    confidence: 96,
    confidenceDetail: { score: 96, daysOfData: 45, sources: ['Lighting Controls', 'Badge Access', 'Schedule API'] },
    color: '#f59e0b',
    icon: 'zap',
    causalChain: [],
    similarPastIssues: [BUILDING_MEMORY[2]],
    status: { type: 'active', timestamp: Date.now() },
    category: 'lighting',
  },
  {
    id: 'rec-6',
    title: 'Service AHU-5',
    subtitle: 'Rooftop · ₹1,86,000 risk',
    description: 'AHU-5 vibration exceeds normal threshold by 340%. Bearing temperature 12°C above baseline. 87% probability of failure within 14 days.',
    location: 'Rooftop',
    floor: 12,
    position: [-8, 12 * 3.5 + 5, 4],
    savings: 186000,
    currency: '₹',
    confidence: 87,
    confidenceDetail: { score: 87, daysOfData: 180, sources: ['Vibration Sensors', 'Thermal Imaging', 'Maintenance Logs'] },
    color: '#ef5350',
    icon: 'alert-triangle',
    causalChain: [],
    similarPastIssues: [],
    status: { type: 'active', timestamp: Date.now() },
    category: 'maintenance',
  },
  {
    id: 'rec-7',
    title: 'Reset Parking to 28°C',
    subtitle: 'Basement · ₹4,200/month waste',
    description: 'Basement parking maintained at 22°C despite 12% occupancy. Temperature setpoint can be increased to 28°C saving ₹4,200/month.',
    location: 'Basement',
    floor: 0,
    position: [0, 0 * 3.5 + 5, 0],
    savings: 4200,
    currency: '₹',
    confidence: 98,
    confidenceDetail: { score: 98, daysOfData: 60, sources: ['BMS Sensors', 'Occupancy Count', 'ASHRAE Standard'] },
    color: '#10b981',
    icon: 'thermometer',
    causalChain: [],
    similarPastIssues: [],
    status: { type: 'active', timestamp: Date.now() },
    category: 'hvac',
  },
  {
    id: 'rec-8',
    title: 'Stop Zone C Cooling',
    subtitle: 'Floor 10 · ₹42,300/day waste',
    description: 'AHU-4 continues cooling Zone C on Floor 10 at full capacity despite zero occupancy after 7 PM. Badge logs confirm no after-hours access for 6 consecutive days.',
    location: 'Zone C, Floor 10',
    floor: 10,
    position: [4, 10 * 3.5 + 5, -3],
    savings: 42300,
    currency: '₹',
    confidence: 95,
    confidenceDetail: { score: 95, daysOfData: 30, sources: ['HVAC Logs', 'Badge Access', 'Historical Pattern'] },
    color: '#00ff66',
    icon: 'alert-triangle',
    causalChain: [],
    similarPastIssues: [BUILDING_MEMORY[0], BUILDING_MEMORY[2]],
    status: { type: 'active', timestamp: Date.now() },
    category: 'hvac',
  },
];

/* ─── Portfolio Buildings (27 Mumbai Buildings) ─── */
function buildPortfolioBuildings(): PortfolioBuilding[] {
  const mumbaiAreas = [
    'Bandra Kurla Complex', 'Lower Parel', 'Andheri East', 'Powai', 'Worli',
    'Navi Mumbai CBD', 'Thane West', 'Malad West', 'Goregaon East', 'Vikhroli',
  ];
  const names = [
    'Cyrus Tech Park', 'Delta Business Hub', 'Omega Corporate Centre', 'Sigma Towers', 'Alpha Tech Park',
    'Paramount Tower', 'Orion Business Park', 'Apex Centre', 'Pinnacle One', 'Crest Corporate',
    'Summit Plaza', 'Elite Square', 'Prime Tech Hub', 'Vanguard Tower', 'Metro Corporate',
    'Skyline Centre', 'Prestige Towers', 'Century Plaza', 'Unity Business Park', 'Titan Square',
    'Vector One', 'Phoenix Tech Park', 'Crown Centre', 'Sapphire Tower', 'Diamond Corporate',
    'Ruby Business Hub', 'Emerald Plaza',
  ];
  const types = ['Commercial IT Park', 'Commercial Office', 'Mixed-Use', 'Tech Office', 'Business Centre', 'Corporate Tower', 'SEZ'];
  const buildings: PortfolioBuilding[] = [];

  for (let i = 0; i < 27; i++) {
    const sqft = 120000 + Math.floor(Math.random() * 600000);
    const floors = 6 + Math.floor(Math.random() * 20);
    const energyBase = 10 + Math.random() * 30;
    const occRate = 20 + Math.floor(Math.random() * 60);
    const healthRaw = 100 - (energyBase / 30) * 40 - ((100 - occRate) / 80) * 30 + (Math.random() - 0.5) * 15;
    const health = Math.max(30, Math.min(99, Math.round(healthRaw)));
    const activeAl = Math.max(2, Math.round(20 - health * 0.2 + Math.random() * 5));
    const criticalAl = Math.max(0, Math.round(activeAl * (0.1 + Math.random() * 0.2)));
    const monthlySav = Math.round((12 - (energyBase - 10) * 0.5 + Math.random() * 3) * sqft / 100);
    const ytdSav = Math.round(monthlySav * (4 + Math.random() * 8));
    const areaIdx = i % mumbaiAreas.length;
    const x = (i % 9 - 4) * 18 + (Math.random() - 0.5) * 8;
    const z = (Math.floor(i / 9) - 1) * 18 + (Math.random() - 0.5) * 8;
    const under = health < 70;

    buildings.push({
      id: `bld-${i + 1}`,
      name: names[i],
      location: `${mumbaiAreas[areaIdx]}, Mumbai`,
      type: types[i % types.length],
      sqft, floors,
      healthScore: health,
      activeAlerts: activeAl,
      criticalAlerts: criticalAl,
      monthlySavings: monthlySav,
      totalSavingsYTD: ytdSav,
      energyPerSqft: Math.round(energyBase * 10) / 10,
      occupancyRate: occRate,
      underperforming: under,
      focusPriority: under ? (i < 5 ? 1 : 2) : 0,
      position: [x, 0, z],
    });
  }

  // Sort: underperformers first by healthScore ascending
  buildings.sort((a, b) => {
    if (a.underperforming && !b.underperforming) return -1;
    if (!a.underperforming && b.underperforming) return 1;
    return a.healthScore - b.healthScore;
  });

  return buildings;
}

export const PORTFOLIO_BUILDINGS = buildPortfolioBuildings();

// Building 14 (index 13) is the worst performer — explicitly mark for the "22% Less Efficient" hero moment
PORTFOLIO_BUILDINGS.forEach((b, i) => {
  if (i === 13) {
    b.healthScore = 42;
    b.underperforming = true;
    b.focusPriority = 1;
    b.energyPerSqft = 38.2;
    b.occupancyRate = 18;
    b.monthlySavings = 4800;
    b.totalSavingsYTD = 52000;
    b.activeAlerts = 38;
    b.criticalAlerts = 19;
    b.name = 'Building 14';
  }
});

export type TimeMode = 'LIVE' | 'TODAY' | 'TOMORROW' | 'NEXT_WEEK';

/* ─── Predictions ─── */
export const PREDICTIONS_LIVE: Prediction[] = [
  { metric: 'Occupancy', value: '1,340', unit: 'People', confidence: 99, trend: 'up', delta: '', explanation: 'Current real-time occupancy across all floors.' },
  { metric: 'Energy Use', value: '1,24,500', unit: 'kWh', confidence: 99, trend: 'up', delta: '', explanation: 'Real-time energy consumption. HVAC at 68% of capacity.' },
  { metric: 'HVAC Load', value: '78', unit: 'TR', confidence: 99, trend: 'stable', delta: '', explanation: 'Current cooling load. 4 of 6 chillers active.' },
  { metric: 'Electricity Cost', value: '₹1,48,200', unit: '', confidence: 99, trend: 'stable', delta: '', explanation: 'Real-time cost based on current consumption × tariff rates.' },
  { metric: 'Carbon Emissions', value: '4.2', unit: 'tCO₂', confidence: 99, trend: 'up', delta: '', explanation: 'Real-time carbon emissions. Grid intensity at 0.62 kgCO₂/kWh.' },
  { metric: 'Comfort Index', value: '87', unit: '/100', confidence: 99, trend: 'down', delta: '', explanation: 'Real-time comfort. Zone B on Floor 11 reporting warm (25.2°C).' },
];

export const PREDICTIONS_TODAY: Prediction[] = [
  { metric: 'Occupancy', value: '1,210', unit: 'People', confidence: 96, trend: 'down', delta: '10% vs peak', explanation: 'End-of-day projection. Afternoon meetings winding down.' },
  { metric: 'Energy Use', value: '1,22,000', unit: 'kWh', confidence: 94, trend: 'stable', delta: '3% above plan', explanation: 'Slightly above plan due to HVAC Zone B waste (₹58,900).' },
  { metric: 'HVAC Load', value: '76', unit: 'TR', confidence: 95, trend: 'down', delta: '2% below peak', explanation: 'Evening setback beginning. 3 chillers remaining active.' },
  { metric: 'Electricity Cost', value: '₹1,46,800', unit: '', confidence: 93, trend: 'stable', delta: '2% above budget', explanation: 'Above budget due to HVAC waste in underutilized zones.' },
  { metric: 'Carbon Emissions', value: '4.1', unit: 'tCO₂', confidence: 92, trend: 'stable', delta: '3% above target', explanation: 'Above target. Optimization would save 0.6 tCO₂ today.' },
  { metric: 'Comfort Index', value: '89', unit: '/100', confidence: 94, trend: 'stable', delta: '', explanation: 'Acceptable range. 2 zones reporting above 24°C.' },
];

export const PREDICTIONS: Prediction[] = [
  { metric: 'Occupancy', value: '1,120', unit: 'People', confidence: 88, trend: 'down', delta: '8% vs today', explanation: 'Friday + holiday weekend start = lower attendance. Historical Fridays avg 1,080-1,150.' },
  { metric: 'Energy Use', value: '1,18,000', unit: 'kWh', confidence: 85, trend: 'down', delta: '6% vs today', explanation: 'Lower occupancy + forecast 29°C (vs 32°C today) reduces cooling load.' },
  { metric: 'HVAC Load', value: '72', unit: 'TR', confidence: 86, trend: 'down', delta: '7% vs today', explanation: 'Cooler forecast + lower occupancy = reduced thermal load.' },
  { metric: 'Electricity Cost', value: '₹1,42,000', unit: '', confidence: 84, trend: 'down', delta: '5% vs today', explanation: 'Lower consumption + time-of-day rates favorable tomorrow.' },
  { metric: 'Carbon Emissions', value: '3.8', unit: 'tCO₂', confidence: 83, trend: 'down', delta: '8% vs today', explanation: 'Grid carbon intensity forecast lower + reduced building load.' },
  { metric: 'Comfort Index', value: '92', unit: '/100', confidence: 90, trend: 'up', delta: '3 pts vs today', explanation: 'Milder outdoor conditions reduce temperature stratification.' },
];

export const PREDICTIONS_NEXT_WEEK: Prediction[] = [
  { metric: 'Occupancy', value: '1,450', unit: 'People', confidence: 76, trend: 'up', delta: '20% vs this week', explanation: 'Post-holiday return. 3 departments returning from remote. Historical Mondays avg 1,380-1,500.' },
  { metric: 'Energy Use', value: '1,32,000', unit: 'kWh', confidence: 72, trend: 'up', delta: '12% vs this week', explanation: 'Higher occupancy + forecast 34°C heatwave. Cooling load expected to spike.' },
  { metric: 'HVAC Load', value: '86', unit: 'TR', confidence: 74, trend: 'up', delta: '15% vs this week', explanation: 'Heatwave + higher occupancy. 6 chillers may be needed. Risk of chiller 3 overload.' },
  { metric: 'Electricity Cost', value: '₹1,62,000', unit: '', confidence: 71, trend: 'up', delta: '14% vs this week', explanation: 'Higher consumption + heatwave surcharge. Peak demand charges likely.' },
  { metric: 'Carbon Emissions', value: '4.8', unit: 'tCO₂', confidence: 70, trend: 'up', delta: '14% vs this week', explanation: 'Higher load + higher grid intensity during heatwave conditions.' },
  { metric: 'Comfort Index', value: '78', unit: '/100', confidence: 73, trend: 'down', delta: '11 pts vs this week', explanation: 'Heatwave may overwhelm cooling capacity. 7 zones at risk of exceeding 26°C.' },
];

export const PREDICTIONS_BY_MODE: Record<TimeMode, Prediction[]> = {
  LIVE: PREDICTIONS_LIVE,
  TODAY: PREDICTIONS_TODAY,
  TOMORROW: PREDICTIONS,
  NEXT_WEEK: PREDICTIONS_NEXT_WEEK,
};

/* ─── Risks for each time mode ─── */
export const RISKS_BY_MODE: Record<TimeMode, { label: string; severity: 'high' | 'medium' | 'low'; detail: string }[]> = {
  LIVE: [
    { label: 'HVAC Zone B Waste', severity: 'high', detail: 'Meeting cancelled, cooling empty room at 100%. ₹58,900 ongoing.' },
    { label: 'CO₂ in Conference 3B', severity: 'medium', detail: '1,450 ppm. 8 people in room for 6. Productivity at risk.' },
  ],
  TODAY: [
    { label: 'Energy Over Budget', severity: 'medium', detail: '3% above plan. HVAC waste accounts for 60% of overage.' },
    { label: 'After-Hours Lighting', severity: 'low', detail: '42% lights on Floors 2-4 after 8 PM with <5% occupancy.' },
  ],
  TOMORROW: [
    { label: 'Low Occupancy Waste', severity: 'medium', detail: 'Friday + holiday weekend. HVAC may over-cool empty zones.' },
    { label: 'Unused Meeting Rooms', severity: 'low', detail: 'Historical Fridays show 60% of meeting rooms unused.' },
  ],
  NEXT_WEEK: [
    { label: 'Heatwave Overload', severity: 'high', detail: '34°C forecast. Chiller 3 at risk of overload. 7 zones may exceed 26°C.' },
    { label: 'Occupancy Spike', severity: 'medium', detail: '20% occupancy increase. Insufficient desk allocation on Floors 5-6.' },
    { label: 'Carbon Penalty Risk', severity: 'medium', detail: 'Projected 14% increase. May trigger regulatory threshold.' },
  ],
};

/* ─── Simulation Scenarios ─── */
export const SIMULATION_SCENARIOS = [
  {
    id: 'sim-1', label: 'Increase occupancy by 20%', description: 'Simulate returning 20% more employees to office',
    params: { occupancyMultiplier: 1.2 },
    results: { hvacDemand: '86 TR', hvacDelta: '+14 TR', energyCost: '₹1,87,000', costDelta: '+₹45,000/day', carbonDelta: '+18%', comfortImpact: 'Minimal (HVAC adjusts)', savings: -45000 },
  },
  {
    id: 'sim-2', label: 'Reduce HVAC by 15%', description: 'Apply AI-optimized HVAC scheduling across all zones',
    params: { hvacMultiplier: 0.85 },
    results: { hvacDemand: '61 TR', hvacDelta: '-11 TR', energyCost: '₹1,08,000', costDelta: '-₹34,000/day', carbonDelta: '-14%', comfortImpact: 'Within ASHRAE limits', savings: 34000 },
  },
  {
    id: 'sim-3', label: 'Increase temperature setpoint by 2°C', description: 'Raise cooling setpoint from 22°C to 24°C',
    params: { tempSetpointDelta: 2 },
    results: { hvacDemand: '58 TR', hvacDelta: '-14 TR', energyCost: '₹1,02,000', costDelta: '-₹40,000/day', carbonDelta: '-16%', comfortImpact: 'Acceptable (24°C within comfort band)', savings: 40000 },
  },
  {
    id: 'sim-4', label: 'Remove 50% meeting rooms', description: 'Convert underutilized meeting rooms to hot desks',
    params: { meetingReduction: 0.5 },
    results: { hvacDemand: '68 TR', hvacDelta: '-4 TR', energyCost: '₹1,24,000', costDelta: '-₹18,000/day', carbonDelta: '-7%', comfortImpact: 'Improved space utilization', savings: 18000 },
  },
  {
    id: 'sim-5', label: 'Weekend schedule optimization', description: 'Apply AI weekend setback to all non-essential zones',
    params: { weekendOptimization: true },
    results: { hvacDemand: '12 TR', hvacDelta: '-60 TR', energyCost: '₹42,000', costDelta: '-₹1,00,000/day', carbonDelta: '-42%', comfortImpact: 'No impact (weekend minimal occupancy)', savings: 100000 },
  },
];

/* ─── AI Copilot Q&A Rules ─── */
export interface CopilotRule {
  patterns: RegExp[];
  response: {
    answer: string;
    reasoning: string;
    action: 'navigate' | 'highlight' | 'show_data' | 'text_only';
    targetPosition?: [number, number, number];
    targetFloor?: number;
  };
}

export const COPILOT_RULES: CopilotRule[] = [
  {
    patterns: [/why.*(energy|electricity|power).*high/, /high.*(energy|electricity|power)/, /energy.*spike/, /electricity.*cost/],
    response: {
      answer: 'Energy usage is 18% higher than expected today primarily due to HVAC Zone B on Floor 11 cooling an empty room for 42 minutes after a cancelled meeting. This accounts for ₹58,900 (43% of today\'s excess). Secondary contributors: lighting after-hours on Floors 2-4 (₹28,400) and server room cooling setpoint 2°C below recommended (₹12,100).',
      reasoning: 'Cross-referenced HVAC runtime × zone occupancy × badge data × calendar events. Primary cause identified through anomaly detection on AHU-7 runtime pattern deviating 340% from forecast model.',
      action: 'navigate',
      targetPosition: [8, 11 * 3.5 + 5, 0],
      targetFloor: 11,
    },
  },
  {
    patterns: [/show.*(unused|empty|underutilized).*(room|meeting|space)/, /unused.*room/, /underutilized/, /empty.*space/],
    response: {
      answer: '4 underutilized rooms identified today: Conference A (Floor 5), Conference B (Floor 5), Meeting C (Floor 7), and Conference A (Floor 7). Combined: 24 hours booked, 42 minutes used. Estimated waste: ₹48,200 today. HVAC pre-cooled all rooms from 8 AM. Recommendations: Convert 2 rooms to hot-desking, install occupancy-based HVAC control.',
      reasoning: 'Cross-referenced Outlook calendar bookings with badge access logs and PIR occupancy sensors for all meeting rooms across all floors.',
      action: 'navigate',
      targetPosition: [-8, 5 * 3.5 + 5, 3],
      targetFloor: 5,
    },
  },
  {
    patterns: [/predict.*(tomorrow|occupancy|energy)/, /tomorrow.*(occupancy|energy|forecast)/, /forecast/, /what.*expect.*tomorrow/],
    response: {
      answer: 'Tomorrow: Occupancy 1,120 (▼8%), Energy 1,18,000 kWh (▼6%), HVAC Load 72 TR (▼7%), Cost ₹1,42,000 (▼5%), Carbon 3.8 tCO₂ (▼8%), Comfort 92/100 (▲3). Lower occupancy due to Friday + holiday weekend. Cooler forecast (29°C vs 32°C) reduces cooling load.',
      reasoning: 'Predictive model uses: historical occupancy patterns (90 days), weather forecast, calendar events, day-of-week, holiday schedule, and current building trends with 84-90% confidence across metrics.',
      action: 'show_data',
    },
  },
  {
    patterns: [/which.*(hvac|ahu|unit).*maintenance/, /hvac.*(maintenance|repair|breakdown)/, /maintenance.*(need|require|priority)/],
    response: {
      answer: 'AHU-5 on the rooftop requires immediate maintenance. Vibration exceeds normal threshold by 340%. Bearing temperature 12°C above baseline. 87% probability of failure within 14 days. Estimated replacement cost if failed: ₹18.6L. Preventive maintenance cost: ₹42,000. ROI: 443%.',
      reasoning: 'Vibration sensors on AHU-5 show progressive degradation over 6 days. Compared against manufacturer specs and historical failure patterns from 3 similar units.',
      action: 'navigate',
      targetPosition: [-8, 12 * 3.5 + 5, 4],
      targetFloor: 12,
    },
  },
  {
    patterns: [/compare.*(building|month|performance)/, /how.*(perform|compare).*last month/, /building.*comparison/, /month.*over.*month/],
    response: {
      answer: 'Compared to last month: HVAC efficiency ▲12% (after Zone A optimization), total energy ▼8%, cost savings ▲₹2.1L, carbon ▼3.2 tCO₂. Occupancy is ▼4% (summer vacation season). Building Health Score improved from 91 to 96. However, 3 new waste patterns emerged this week requiring attention.',
      reasoning: 'Month-over-month analysis across all 6 subsystems with weather-normalized energy benchmarking.',
      action: 'show_data',
    },
  },
  {
    patterns: [/which.*(room|floor|zone).*wast.*(cooling|energy)/, /show.*wast.*(cooling|energy)/, /room.*wast/, /zone.*cooling.*waste/],
    response: {
      answer: '5 zones actively wasting cooling: (1) Zone B Floor 11 - ₹58,900 (meeting cancelled), (2) Floor 2-4 lighting - ₹28,400 (after-hours), (3) Basement parking - ₹4,200/month (overcooled), (4) Conference 3B - ₹32,100 (CO₂ related), (5) 4 underutilized rooms - ₹48,200. Total addressable: ₹1,71,800 today.',
      reasoning: 'Real-time comparison of HVAC runtime against zone occupancy, calendar, and badge data across all 15 floors.',
      action: 'navigate',
      targetPosition: [8, 11 * 3.5 + 5, 0],
      targetFloor: 11,
    },
  },
  {
    patterns: [/.*(best|top).*way.*(save|reduce).*(energy|cost)/, /how.*(save|reduce).*(energy|electricity|cost)/, /optimize.*(energy|building)/],
    response: {
      answer: 'Top 3 actions: (1) Fix HVAC Zone B schedule - saves ₹58,900/day (highest ROI), (2) Implement meeting room occupancy-based HVAC - saves ₹48,200/day, (3) Enable lighting schedule for Floors 2-4 after 8 PM - saves ₹28,400/day. Combined: ₹1,35,500/day. Annualized: ₹3.5 Cr. Confidence: 94%.',
      reasoning: 'Ranked all active recommendations by savings amount × confidence score × implementation complexity. Top 3 require only software configuration changes (no CapEx).',
      action: 'navigate',
      targetPosition: [8, 11 * 3.5 + 5, 0],
      targetFloor: 11,
    },
  },
];
