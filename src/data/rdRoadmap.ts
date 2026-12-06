export type RdMaturity = 'implemented' | 'active' | 'future';

export interface RdTrack {
  id: string;
  index: string;
  title: string;
  maturity: RdMaturity;
  maturityLabel: string;
  summary: string;
  problem: string;
  scientificPrinciples: string;
  aiRole: string;
  operationalApplication: string;
  researchChallenges: string;
}

export const RD_TRACKS: RdTrack[] = [
  {
    id: 'biological-intelligence',
    index: '01',
    title: 'Biological Intelligence',
    maturity: 'active',
    maturityLabel: 'Active Development',
    summary:
      'Dynamic state-space modelling of coupled fish metabolism, nitrifying biofilm kinetics, and plant nutrient uptake.',
    problem:
      'Aquaponic loops operate with delayed biological feedback—ammonia excretion, nitrite conversion, and root uptake occur on staggered timescales that manual sampling catches too late.',
    scientificPrinciples:
      'Mass-balance nitrogen conservation, Monod bacterial growth kinetics for Nitrosomonas and Nitrospira, and temperature-dependent oxygen solubility curves.',
    aiRole:
      'Physics-informed neural estimators infer unmeasured intermediate states (e.g., biofilter nitrification capacity and nascent nitrite accumulation) from continuous DO, pH, EC, and feed-mass inputs.',
    operationalApplication:
      'Early warning of biofilter shock prior to toxic ammonia/nitrite thresholds and adaptive feed-rate guidance after cohort harvesting or grading.',
    researchChallenges:
      'Microbial biofilm populations shift unpredictably after temperature swings or antibiotic-free pathogen events, creating non-stationary model drift.',
  },
  {
    id: 'predictive-farm-management',
    index: '02',
    title: 'Predictive Farm Management',
    maturity: 'active',
    titleNote: undefined,
    maturityLabel: 'Active Development',
    summary:
      'Forecasting harvest windows, cohort readiness, labor demand, and resource consumption across multi-week production cycles.',
    problem:
      'Synchronizing fish harvest cohorts with rapid 28-to-42-day leafy crop rotations frequently leads to either nutrient deficits or unsold mature biomass.',
    scientificPrinciples:
      'Thermal-time crop growth models (Growing Degree Days), fish bioenergetic growth curves, and staggered cohort scheduling theory.',
    aiRole:
      'Multi-horizon forecasting models combine historical greenhouse microclimate trajectories with current canopy cover and fish biomass estimates.',
    operationalApplication:
      'Weekly transplanting and stocking schedules balanced to maintain steady daily feed-to-plant-area ratios (40–80 g/m2/day).',
    researchChallenges:
      'Translating experimental growth curves across distinct seasonal solar radiation profiles and non-uniform commercial greenhouse geometries.',
  },
  {
    id: 'intelligent-nutrient-dosing',
    index: '03',
    title: 'Intelligent Nutrient Dosing',
    maturity: 'active',
    maturityLabel: 'Active Development',
    summary:
      'Precision supplementation of limiting micronutrients (iron, potassium, calcium) in decoupled and hybrid loops without disturbing biofiltration.',
    problem:
      'Fish feed supplies abundant nitrogen but routinely under-delivers potassium, calcium, and chelated iron required for fruiting crops and high-density greens.',
    scientificPrinciples:
      'Plant ion-uptake stoichiometry, rhizosphere pH-solubility equilibria, and decoupled recirculating aquaponic system (DRAPS) one-way effluent transfer.',
    aiRole:
      'Inferential soft-sensors estimate individual ion depletion rates between laboratory tissue/water assays to pace micro-dosing pumps safely.',
    operationalApplication:
      'Automated base addition (potassium/calcium hydroxide) for pH buffering paired with targeted chelated iron dosing in hydroponic beds.',
    researchChallenges:
      'Affordable inline ion-selective electrodes suffer severe biofouling drift in organic-rich aquaponic water, requiring multi-sensor cross-validation.',
  },
  {
    id: 'crop-fish-compatibility',
    index: '04',
    title: 'Crop-Fish Compatibility Modelling',
    maturity: 'future',
    maturityLabel: 'Future Research Direction',
    summary:
      'Systematic pairing matrices matching aquaculture species thermal/salinity profiles with cultivar nutrient and VPD demands.',
    problem:
      'Selecting coldwater trout versus warmwater tilapia fundamentally alters water temperature, dissolved oxygen ceilings, and viable crop guilds—often discovered through costly trial and error.',
    scientificPrinciples:
      'Comparative physiological ecology, species-specific excretory nitrogen-to-phosphorus ratios, and thermodynamic greenhouse heat balances.',
    aiRole:
      'Constraint-satisfaction and multi-objective optimization models evaluate candidate fish-crop pairings against local climate, water chemistry, and regional market prices.',
    operationalApplication:
      'Site-specific system sizing blueprints before capital expenditure, including single-loop versus decoupled architecture selection.',
    researchChallenges:
      'Published empirical trials remain heavily skewed toward Nile tilapia and lettuce/basil; verified data for diverse commercial pairings remains sparse.',
  },
  {
    id: 'cv-pest-detection',
    index: '05',
    title: 'Computer Vision & Pest Detection',
    maturity: 'implemented',
    maturityLabel: 'Implemented Capability',
    summary:
      'Non-invasive optical tracking of canopy morphology, chlorosis stress markers, and aquaculture surface feeding response.',
    problem:
      'Manual scouting misses early foliar deficiencies, aphid/thrips outbreaks, or subtle declines in fish feeding vigor until production is already compromised.',
    scientificPrinciples:
      'Chlorophyll reflectance indexing, morphological leaf-area segmentation, and optical flow tracking of surface turbulence during feeding windows.',
    aiRole:
      'Lightweight edge convolutional and transformer vision models segment plant canopies for growth-rate estimation and flag anomalous coloration or feeding cessation.',
    operationalApplication:
      'Automated daily biomass growth curves per raft zone and immediate flagging of symptomatic leaves for targeted biological pest control.',
    researchChallenges:
      'Greenhouse specular glare, high humidity lens condensation, and variable natural sunlight complicate consistent color calibration.',
  },
  {
    id: 'autonomous-env-control',
    index: '06',
    title: 'Autonomous Environmental Control',
    maturity: 'implemented',
    maturityLabel: 'Implemented Capability',
    summary:
      'Coordinated real-time regulation of dissolved oxygen, circulation pumps, supplemental lighting, shade screens, and thermal buffering.',
    problem:
      'Independent PID loops for aeration, heating, and circulation often fight each other energetically—driving up electricity costs that dominate aquaponic LCA footprints.',
    scientificPrinciples:
      'Thermodynamic heat/mass transfer, Henry’s law gas dissolution dynamics, and vapor pressure deficit (VPD) psychrometrics.',
    aiRole:
      'Supervisory Model Predictive Control (MPC) coordinates variable-speed pumps, aeration blowers, and vents around biological safety bounds and off-peak energy windows.',
    operationalApplication:
      'Continuous dissolved oxygen maintenance (>5.0 mg/L) with reduced parasitic pumping kWh and automated fail-safe oxygen injection on fault.',
    researchChallenges:
      'Guaranteeing deterministic hardware interlocks under edge compute failure so biological life-support never depends solely on neural inference.',
  },
  {
    id: 'integrated-facility-security',
    index: '07',
    title: 'Integrated Facility Security',
    maturity: 'future',
    maturityLabel: 'Future Research Direction',
    summary:
      'Unified biosecurity perimeter surveillance, automated zone gating, and physical hydraulic anomaly detection.',
    problem:
      'Commercial enclosed farms face acute vulnerability to unauthorized entry, pathogen transfer across biosecurity zones, and undetected night-time pipe/power failures.',
    scientificPrinciples:
      'Hazard Analysis and Critical Control Points (HACCP) biosecurity zoning, acoustic/pressure anomaly physics, and multi-camera re-identification.',
    aiRole:
      'Anomaly-detection models fuse entry badge logs, camera feeds, and sump-level pressure sensors to distinguish authorized maintenance from intrusion or structural leaks.',
    operationalApplication:
      'Automated smart gating logs, rapid leak isolation alerts, and verified audit trails for food-safety compliance.',
    researchChallenges:
      'Balancing low false-alarm rates in working agricultural environments (moving equipment, misting cycles, wildlife) with sub-minute emergency escalation.',
  },
  {
    id: 'farm-level-optimisation',
    index: '08',
    title: 'Farm-Level Optimisation',
    maturity: 'future',
    maturityLabel: 'Future Research Direction',
    summary:
      'Whole-facility techno-economic and life-cycle optimization linking daily operational setpoints to unit margins and carbon intensity.',
    problem:
      'Maximizing raw biological yield frequently increases electricity and labor costs faster than revenue—explaining why only 31% of surveyed farms in Love et al. (2015) achieved profitability.',
    scientificPrinciples:
      'Life-Cycle Assessment (LCA) system boundary accounting, marginal cost-of-production economics, and industrial operations research.',
    aiRole:
      'Simulation-based reinforcement and Bayesian optimization frameworks co-optimize energy use, labor allocation, crop mix, and harvest cadence against verified market pricing.',
    operationalApplication:
      'Decision support for facility expansion, decoupled vs. coupled retrofits, and climate-specific energy trade-off planning.',
    researchChallenges:
      'Requires longitudinal multi-year commercial farm telemetry across diverse geographies to validate economic generalizations rigorously.',
  },
].map((item) => ({
  id: item.id,
  index: item.index,
  title: item.title,
  maturity: item.maturity as RdMaturity,
  maturityLabel: item.maturityLabel,
  summary: item.summary,
  problem: item.problem,
  scientificPrinciples: item.scientificPrinciples,
  aiRole: item.aiRole,
  operationalApplication: item.operationalApplication,
  researchChallenges: item.researchChallenges,
}));
