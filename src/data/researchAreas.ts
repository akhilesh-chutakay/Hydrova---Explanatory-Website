export interface ResearchArea {
  id: string;
  letter: string;
  title: string;
  shortLabel: string;
  filterCategory: PublicationCategory;
  summary: string;
  scientificContext: string;
  topics: string[];
  keyParameters: {
    label: string;
    value: string;
    note: string;
  }[];
  diagramNodes: {
    stage: string;
    detail: string;
  }[];
  technicalInsights: string[];
  relatedPublicationIds: string[];
}

export type PublicationCategory =
  | 'Biological systems'
  | 'Environmental engineering'
  | 'AI and automation'
  | 'Aquaculture'
  | 'Crop science'
  | 'Economics'
  | 'Sustainability';

export const RESEARCH_AREAS: ResearchArea[] = [
  {
    id: 'aquaponics-biological',
    letter: 'A',
    title: 'Aquaponics & Biological Systems',
    shortLabel: 'Biological systems',
    filterCategory: 'Biological systems',
    summary:
      'Investigating the coupled metabolic loops linking teleost excretion, chemolithotrophic microbial oxidation, and botanical ion uptake.',
    scientificContext:
      'Stable aquaponic production hinges on synchronizing three distinct organisms—fish, nitrifying biofilms (Nitrosomonas and Nitrospira/Nitrobacter), and vascular plants—whose physiological optima diverge on pH and dissolved solids.',
    topics: [
      'Fish-plant symbiotic relationships',
      'Nutrient availability and uptake',
      'Biological filtration',
      'Nitrogen cycling',
      'Microbial communities',
      'Crop-fish compatibility',
      'Waste mineralisation',
      'Biological stability',
    ],
    keyParameters: [
      { label: 'Target pH Window (Coupled)', value: '6.8 – 7.0', note: 'Compromise across fish, nitrifiers, and plant iron availability' },
      { label: 'Ammonia (TAN) Ceiling', value: '< 1.0 mg/L', note: 'Prevents gill epithelium stress and nitrite spikes' },
      { label: 'Nitrification Optimum DO', value: '> 5.0 mg/L', note: 'Required for obligate aerobic autotrophic biofilms' },
    ],
    diagramNodes: [
      { stage: '1. Fish Excretion', detail: 'NH3/NH4+ via gills & faecal mineralisation' },
      { stage: '2. Ammonia Oxidation', detail: 'Nitrosomonas spp. convert TAN to NO2-' },
      { stage: '3. Nitrite Oxidation', detail: 'Nitrospira spp. oxidize NO2- to NO3-' },
      { stage: '4. Root Assimilation', detail: 'NO3- & mineral uptake via rhizosphere' },
    ],
    technicalInsights: [
      'Aerobic biofilter surface area and hydraulic retention time govern peak ammonia conversion capacity after feeding events.',
      'Solids mineralisation reactors recover phosphorus, calcium, and micronutrients bound in fish sludge that would otherwise be wasted.',
      'Decoupled multi-loop architectures allow separate pH regimes (pH 7.2–7.8 in RAS, pH 5.8–6.2 in hydroponics) without harming nitrifying bacteria.',
    ],
    relatedPublicationIds: ['wongkiew-2017', 'somerville-2014', 'goddek-2019', 'kloas-2015'],
  },
  {
    id: 'water-environmental',
    letter: 'B',
    title: 'Water & Environmental Engineering',
    shortLabel: 'Environmental engineering',
    filterCategory: 'Environmental engineering',
    summary:
      'Designing low-head hydraulic loops, solids separation mechanics, dissolved gas transfer, and closed-loop environmental conditioning.',
    scientificContext:
      'Water quality stability requires continuous physical removal of suspended solids before heterotrophic bacteria outcompete slow-growing autotrophic nitrifiers for dissolved oxygen and biofilter media surface area.',
    topics: [
      'Hydraulic circulation',
      'Water quality optimisation',
      'Dissolved oxygen',
      'pH regulation',
      'Temperature control',
      'UV treatment',
      'Water reuse and efficiency',
      'Environmental monitoring',
    ],
    keyParameters: [
      { label: 'Daily Makeup Water (UVI)', value: '~1.5 %/day', note: 'Losses limited to evapotranspiration and clarifier sludge' },
      { label: 'Solids Removal Priority', value: '< 30 min HRT', note: 'Rapid swirl/drum separation prevents anoxic mineralisation' },
      { label: 'Dissolved Oxygen Floor', value: '5.0 – 8.0 mg/L', note: 'Supports fish respiration and aerobic biofiltration' },
    ],
    diagramNodes: [
      { stage: '1. Swirl / Drum Clarifier', detail: 'Removes settleable >60 um organic solids' },
      { stage: '2. Moving Bed Biofilter', detail: 'High-surface-area oxygenation & nitrification' },
      { stage: '3. Degassing & UV', detail: 'CO2 stripping & pathogen load control (post-biofilter)' },
      { stage: '4. Sump & Return Pump', detail: 'Gravity-fed sump buffers bed flood/drain cycles' },
    ],
    technicalInsights: [
      'Air-lift pumps and low-head centrifugal circulation reduce kWh per cubic metre pumped—one of the primary electrical loads in commercial RAS.',
      'UV-C irradiation must be isolated on side-streams or post-biofilter loops so free-living beneficial microbial inoculants in the biofilter remain intact.',
      'Passive heat recovery and greenhouse thermal buffering significantly reduce thermal LCA impacts in temperate climates.',
    ],
    relatedPublicationIds: ['somerville-2014', 'forchino-2017', 'boxman-2017'],
  },
  {
    id: 'ai-autonomous',
    letter: 'C',
    title: 'AI & Autonomous Agriculture',
    shortLabel: 'AI and automation',
    filterCategory: 'AI and automation',
    summary:
      'Applying multi-sensor fusion, predictive physiological state modelling, computer vision, and closed-loop actuation across coupled biological loops.',
    scientificContext:
      'Unlike purely mechanical factories, aquaponics exhibits nonlinear biological lag: feeding inputs today govern dissolved oxygen demand within minutes, ammonia peaks within hours, and nitrate availability across days.',
    topics: [
      'Predictive agricultural intelligence',
      'Sensor fusion',
      'Automated control systems',
      'Computer vision',
      'Anomaly detection',
      'Predictive maintenance',
      'Autonomous decision-making',
      'Closed-loop optimisation',
    ],
    keyParameters: [
      { label: 'Sensor Drift Mitigation', value: 'Cross-Modal', note: 'Correlates EC, ORP, DO, pH, and flow to flag probe fouling' },
      { label: 'Control Horizon', value: 'Multi-Scale', note: 'Seconds (pumps/DO) to weeks (harvest & stocking schedule)' },
      { label: 'Actuation Safety', value: 'Bounded MPC', note: 'Hard biological interlocks prevent chemical overdosing' },
    ],
    diagramNodes: [
      { stage: '1. Multi-Modal Sensing', detail: 'Water probes, flow meters & canopy/tank cameras' },
      { stage: '2. State Estimation', detail: 'Kalman filtering & drift detection across noisy probes' },
      { stage: '3. Predictive Model', detail: 'Forecasts TAN load, DO sag & crop uptake curves' },
      { stage: '4. Bounded Actuation', detail: 'Adjusts aeration, dosing, lighting & feed schedules' },
    ],
    technicalInsights: [
      'Ion-selective probes drift rapidly in nutrient-rich bio-films; sensor fusion cross-validates readings against mass-balance expectations.',
      'Model Predictive Control (MPC) anticipates post-feeding oxygen demand rather than reacting after dissolved oxygen drops.',
      'Edge vision pipelines detect early leaf chlorosis, tip-burn, or irregular fish schooling behavior prior to severe yield loss.',
    ],
    relatedPublicationIds: ['reyes-yanes-2020', 'yang-2020'],
  },
  {
    id: 'aquaculture-fish',
    letter: 'D',
    title: 'Aquaculture & Fish Intelligence',
    shortLabel: 'Aquaculture',
    filterCategory: 'Aquaculture',
    summary:
      'Optimizing feed conversion efficiency, non-invasive biomass estimation, behavioral welfare telemetry, and stocking density stability.',
    scientificContext:
      'Fish feed represents both the primary recurring biological input cost and the sole nitrogen source in coupled systems. Overfeeding wastes protein and spikes BOD; underfeeding starves crops of nitrate.',
    topics: [
      'Fish feeding optimisation',
      'Biomass estimation',
      'Fish health monitoring',
      'Feeding behaviour analysis',
      'Stocking density',
      'Aquaculture water quality',
    ],
    keyParameters: [
      { label: 'Tilapia FCR Benchmark', value: '1.5 – 1.8', note: 'Reported across commercial & UVI intensive freshwater trials' },
      { label: 'Optimal Stocking Density', value: '15 – 40 kg/m3', note: 'Balanced against oxygenation capacity and welfare' },
      { label: 'Staggered Cohort Cycle', value: 'Every 6 wks', note: 'Stabilizes daily ammonia excretion for steady plant growth' },
    ],
    diagramNodes: [
      { stage: '1. Behavioral Observation', detail: 'Optical/acoustic tracking of surface feeding vigor' },
      { stage: '2. Biomass Estimation', detail: 'Stereo/monocular length-to-weight regression' },
      { stage: '3. Ration Calibration', detail: 'Matches protein input to temperature & cohort mass' },
      { stage: '4. Effluent Telemetry', detail: 'Predicts downstream TAN & phosphorus excretion' },
    ],
    technicalInsights: [
      'Staggered multi-tank cohorts prevent the abrupt drop in nutrient supply that occurs when an entire single-cohort fish stock is harvested at once.',
      'Deep learning classifiers applied to surface splash and school dispersion reduce uneaten pellet waste and protect biofilter DO.',
      'Water temperature shifts metabolic rate directly—requiring dynamic ration scaling rather than static timer-based feeders.',
    ],
    relatedPublicationIds: ['yang-2020', 'rakocy-2004', 'palm-2018'],
  },
  {
    id: 'crop-science',
    letter: 'E',
    title: 'Crop Science & Yield Optimisation',
    shortLabel: 'Crop science',
    filterCategory: 'Crop science',
    summary:
      'Modelling photosynthetic growth curves, root-zone ion stoichiometry, and crop-to-fish biomass ratios across DWC, NFT, and media beds.',
    scientificContext:
      'Leafy greens thrive on lower electrical conductivity and nitrogen-dominant effluent, whereas fruiting crops (tomatoes, peppers) demand higher potassium, calcium, and phosphorus ratios often requiring targeted supplementation.',
    topics: [
      'Crop growth modelling',
      'Nutrient requirements',
      'Root-zone conditions',
      'Environmental growth parameters',
      'Yield forecasting',
      'Crop-fish pairing',
    ],
    keyParameters: [
      { label: 'Feed Rate Ratio (Leafy)', value: '40 – 50 g/m2/d', note: 'FAO guideline for leafy greens per sq. metre grow bed' },
      { label: 'Feed Rate Ratio (Fruiting)', value: '50 – 80 g/m2/d', note: 'Higher nutrient demand for tomatoes & fruiting crops' },
      { label: 'Chelated Iron Target', value: '~2.0 mg/L', note: 'Often supplemented to prevent interveinal chlorosis above pH 6.8' },
    ],
    diagramNodes: [
      { stage: '1. Canopy Microclimate', detail: 'VPD, PAR light integral & air velocity control' },
      { stage: '2. Root-Zone Chemistry', detail: 'EC, pH, root DO & NO3-/K+/Ca2+ balance' },
      { stage: '3. Phenotypic Vision', detail: 'Projected leaf area & growth rate tracking' },
      { stage: '4. Harvest Scheduling', detail: 'Staggered transplanting synced with fish cohorts' },
    ],
    technicalInsights: [
      'Deep Water Culture (DWC) floating rafts provide thermal mass and root-zone buffering ideal for commercial lettuce and basil.',
      'Vapor Pressure Deficit (VPD) control prevents calcium-deficiency tip-burn in rapidly growing indoor or greenhouse lettuce.',
      'Coupling basil or leafy herbs with Nile tilapia provides high economic return per square metre relative to slow-maturing fruiting crops in single-loop systems.',
    ],
    relatedPublicationIds: ['rakocy-2004', 'yep-zheng-2019', 'somerville-2014'],
  },
  {
    id: 'security-infrastructure',
    letter: 'F',
    title: 'Security & Smart Infrastructure',
    shortLabel: 'AI and automation',
    filterCategory: 'AI and automation',
    summary:
      'Securing enclosed agricultural facilities through computer-vision perimeter monitoring, automated access control, and biosecurity anomaly detection.',
    scientificContext:
      'High-density recirculating aquaponics facilities concentrate sensitive livestock, pressurized hydraulics, and high-value crops within controlled envelopes—making physical biosecurity and equipment fault detection operational imperatives.',
    topics: [
      'Computer-vision-based surveillance',
      'Automated access management',
      'Perimeter monitoring',
      'Anomaly detection',
      'Smart gating',
      'Autonomous facility response',
    ],
    keyParameters: [
      { label: 'Biosecurity Boundary', value: 'Zone-Isolated', note: 'Separates intake quarantines, RAS hall, and packhouse' },
      { label: 'Hydraulic Fault Latency', value: 'Real-Time', note: 'Detects sump level drop, pipe leaks, and valve stalls' },
      { label: 'Power Failover Window', value: '< 15 min DO', note: 'Critical time before high-density RAS oxygen depletion' },
    ],
    diagramNodes: [
      { stage: '1. Perimeter & Entry', detail: 'Vision-verified access & biosecurity zone gating' },
      { stage: '2. Facility Telemetry', detail: 'Monitors pump vibration, sump level & backup power' },
      { stage: '3. Anomaly Triage', detail: 'Distinguishes benign maintenance from intrusion/leak' },
      { stage: '4. Fail-Safe Response', detail: 'Triggers emergency oxygen injection & operator alerts' },
    ],
    technicalInsights: [
      'In intensive aquaculture, pump or power failure can deplete dissolved oxygen to lethal thresholds in under 20 minutes—requiring redundant telemetry and automated liquid oxygen backup.',
      'Edge computer vision unifies physical security monitoring with visual inspection of standpipes, overflow alarms, and greenhouse vents.',
      'Role-based smart gating logs sanitation entry protocols to reduce pathogen introduction vectors between external and nursery zones.',
    ],
    relatedPublicationIds: ['reyes-yanes-2020', 'palm-2018'],
  },
  {
    id: 'sustainability-economics',
    letter: 'G',
    title: 'Sustainability & Farm Economics',
    shortLabel: 'Economics',
    filterCategory: 'Economics',
    summary:
      'Evaluating life-cycle environmental burdens, energy-water-food trade-offs, capital intensity, and commercial unit economics across scales and climates.',
    scientificContext:
      'International surveys show commercial aquaponics faces tight margins when high energy demand in cold climates or under-scaled operations depress profitability—making rigorous economic and LCA modelling essential before deployment.',
    topics: [
      'Water-use efficiency',
      'Energy consumption',
      'Resource recovery',
      'Life-cycle assessment',
      'Operational economics',
      'Capital expenditure',
      'Return on investment',
      'Commercial scalability',
    ],
    keyParameters: [
      { label: 'Profitable Operations (2015 Survey)', value: '31 %', note: 'Love et al. international survey (n=257 commercial farms)' },
      { label: 'Primary LCA Hotspot', value: 'Electricity', note: 'Pumps, aeration & heating dominate global warming potential' },
      { label: 'Climate Advantage', value: 'Zones 7–13', note: 'Milder climates correlated significantly with profitability' },
    ],
    diagramNodes: [
      { stage: '1. CapEx & Scale', detail: 'Tank/raft infrastructure, greenhouse & backup power' },
      { stage: '2. Energy & Feed OpEx', detail: 'Electricity for circulation/climate & fish feed' },
      { stage: '3. Dual Revenue Mix', detail: 'High-margin herbs/greens + steady fish harvest' },
      { stage: '4. LCA Footprint', detail: 'Water savings weighed against grid carbon intensity' },
    ],
    technicalInsights: [
      'Love et al. (2015) demonstrated that commercial profitability correlates strongly with full-time operator focus, gross sales >= $5,000, warmer climate zones (USDA 7–13), and diversified revenue.',
      'Life-cycle assessments (Boxman et al. 2017; Forchino et al. 2017) identify electricity consumption—not water or infrastructure steel—as the dominant driver of environmental impact.',
      'Maximizing plant-to-fish revenue ratios (e.g., culinary herbs and specialty greens) typically carries commercial viability while fish provide biological fertility and secondary protein output.',
    ],
    relatedPublicationIds: ['love-2015', 'love-2014', 'boxman-2017', 'forchino-2017', 'goddek-2015'],
  },
];
