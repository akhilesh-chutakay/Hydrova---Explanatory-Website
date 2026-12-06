import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import type { Publication } from '../data/publications';
import { WaterCutawayScene } from './three/WaterCutawayScene';

type InsightTab =
  | 'nitrogen'
  | 'symbiosis'
  | 'water'
  | 'energy'
  | 'ai-loop';

interface ResearchInsightsSectionProps {
  publicationsById: Record<string, Publication>;
  onSelectPublication: (pub: Publication) => void;
}

const INSIGHT_TABS: { key: InsightTab; label: string }[] = [
  { key: 'nitrogen', label: 'Nitrogen cycle' },
  { key: 'symbiosis', label: 'Fish & plant balance' },
  { key: 'water', label: '3D water cutaway' },
  { key: 'energy', label: 'Energy & LCA trade-offs' },
  { key: 'ai-loop', label: 'AI closed-loop control' },
];

const AI_NODES = [
  {
    id: 'sensing',
    step: '01',
    title: 'Multi-Modal Sensing',
    summary: 'Continuous dissolved oxygen, pH, EC, water temperature, flow rate, and overhead canopy/tank optical streams.',
    detail:
      'Redundant sensor fusion cross-validates noisy ion-selective probes against mass-balance expectations to isolate biofouling drift before control actions fire.',
    latency: '1 – 10 s cadence',
  },
  {
    id: 'prediction',
    step: '02',
    title: 'Biological State Estimation',
    summary: 'Infers latent nitrification rate, post-feeding oxygen sag, and root-zone nitrate drawdown.',
    detail:
      'Physics-informed models account for the natural lag between fish feeding, gill ammonia excretion, Nitrosomonas/Nitrospira oxidation, and plant assimilation.',
    latency: 'Minutes to 72 h horizon',
  },
  {
    id: 'decision',
    step: '03',
    title: 'Bounded Decision Engine',
    summary: 'Computes pump speed, aeration, supplemental lighting, and micro-dosing setpoints within strict safety envelopes.',
    detail:
      'Deterministic biological interlocks prevent chemical overdosing or oxygen starvation regardless of predictive model recommendations.',
    latency: 'Hard safety bounds',
  },
  {
    id: 'actuation',
    step: '04',
    title: 'Precision Actuation',
    summary: 'Modulates VFD circulation pumps, fine-bubble aeration, ration feeders, and decoupled nutrient transfer valves.',
    detail:
      'Smooth ramping avoids hydraulic shock to biofilter media and aligns high-load operations with off-peak or renewable energy availability.',
    latency: 'Sub-second PLC lock',
  },
  {
    id: 'feedback',
    step: '05',
    title: 'Biological Feedback',
    summary: 'Tracks fish feeding vigor, canopy leaf-area expansion, and effluent nitrate stability over successive harvests.',
    detail:
      'Closed-loop outcomes continuously recalibrate crop-fish stoichiometry models across seasonal solar and thermal shifts.',
    latency: 'Multi-week cohort cycle',
  },
];

const CLIMATE_PROFILES = {
  tropical: {
    name: 'Mild / Warm Climate (USDA Zones 7–13)',
    reference: 'Love et al. (2015); Rakocy et al. (2004)',
    pumpingPct: 44,
    aerationPct: 26,
    heatingPct: 8,
    lightingPct: 12,
    feedEmbodiedPct: 10,
    note: 'Minimal space-heating demand allows solar-assisted greenhouses to keep operational electricity primarily focused on water movement and oxygenation.',
  },
  temperate: {
    name: 'Temperate Heated Greenhouse',
    reference: 'Boxman et al. (2017); Forchino et al. (2017)',
    pumpingPct: 26,
    aerationPct: 18,
    heatingPct: 36,
    lightingPct: 12,
    feedEmbodiedPct: 8,
    note: 'Maintaining tropical tilapia (24–28 °C) in winter climates shifts energy dominance sharply toward thermal conditioning, elevating LCA global warming potential.',
  },
  renewable: {
    name: 'Low-Carbon Grid + Variable-Speed Hydraulics',
    reference: 'Boxman et al. (2017) sensitivity scenario',
    pumpingPct: 28,
    aerationPct: 20,
    heatingPct: 18,
    lightingPct: 14,
    feedEmbodiedPct: 20,
    note: 'When electricity is sourced from renewables and pumping head is minimized, embodied fish feed production emerges as a proportionally larger LCA share.',
  },
};

export function ResearchInsightsSection({
  publicationsById,
  onSelectPublication,
}: ResearchInsightsSectionProps) {
  const [activeTab, setActiveTab] = useState<InsightTab>('nitrogen');

  // Interactive Nitrogen Cycle parameters
  const [waterPh, setWaterPh] = useState<number>(6.9);
  const [dissolvedO2, setDissolvedO2] = useState<number>(6.2);

  // Interactive Fish-Plant parameters
  const [architecture, setArchitecture] = useState<'coupled' | 'decoupled'>('coupled');
  const [cropGuild, setCropGuild] = useState<'leafy' | 'fruiting'>('leafy');

  // Interactive Energy profile
  const [climateKey, setClimateKey] = useState<keyof typeof CLIMATE_PROFILES>('temperate');

  // Interactive AI node
  const [activeAiNodeId, setActiveAiNodeId] = useState<string>('sensing');

  // Compute biological indicators for Nitrogen Cycle explainer
  const nitrifierEfficiency = Math.max(
    18,
    Math.min(
      100,
      Math.round(
        100 -
          Math.abs(waterPh - 7.3) * 28 -
          (dissolvedO2 < 5.0 ? (5.0 - dissolvedO2) * 26 : 0)
      )
    )
  );
  const unionizedNh3Share = Math.min(
    18,
    Math.max(0.2, Number((0.4 * Math.pow(10, waterPh - 6.8)).toFixed(1)))
  );
  const ironBioavailability =
    waterPh <= 6.2 ? 'High (Optimal)' : waterPh <= 7.0 ? 'Moderate (Chelation Advised)' : 'Low (Precipitation Risk)';

  const currentClimate = CLIMATE_PROFILES[climateKey];
  const currentAiNode = AI_NODES.find((n) => n.id === activeAiNodeId) ?? AI_NODES[0];

  const renderCitationButton = (pubId: string) => {
    const pub = publicationsById[pubId];
    if (!pub) return null;
    return (
      <button
        key={pub.id}
        type="button"
        onClick={() => onSelectPublication(pub)}
        className="inline-flex items-center gap-1.5 squircle-btn border border-[var(--ink)]/18 bg-[var(--cream)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--green-700)] transition-colors cursor-pointer"
      >
        <BookOpen className="w-3.5 h-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
        <span>
          {pub.authors[0]} ({pub.year})
        </span>
      </button>
    );
  };

  return (
    <section
      id="data-insights"
      data-nav-surface="light"
      className="py-20 lg:py-28 border-b border-[var(--ink)]/12 bg-[var(--cream)]"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--green-700)] mb-3">
            03. Research Insights — Science Explained Visually
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal tracking-tight text-[var(--ink)] leading-[1.15]">
            Translating coupled biology and engineering into clear visual mechanics
          </h2>
          <p className="mt-4 text-base text-[var(--green-900)] leading-relaxed max-w-2xl">
            Explore five interactive scientific models showing how microbial chemistry,
            biomass stoichiometry, hydraulic recirculation, energy boundaries, and AI feedback
            govern aquaponics performance.
          </p>
        </div>

        {/* Module Switcher */}
        <div
          className="flex flex-wrap items-center gap-1.5 pb-8"
          role="tablist"
          aria-label="Visual scientific explainers"
        >
          {INSIGHT_TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`squircle-btn px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? 'bg-[var(--green-900)] text-[var(--cream)] border-[var(--accent-gold)]'
                    : 'bg-[var(--cream)] border-[var(--ink)]/15 text-[var(--green-700)] hover:text-[var(--ink)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 1. NITROGEN CYCLE */}
        {activeTab === 'nitrogen' && (
          <div className="squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-6 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7">
                <h3 className="font-serif text-2xl sm:text-3xl text-[var(--ink)]">
                  Understanding the nitrogen cycle
                </h3>
                <p className="mt-2.5 text-sm text-[var(--green-900)] leading-relaxed">
                  Fish retain only 25–35% of dietary feed nitrogen as body mass. The
                  remainder enters water primarily as total ammonia nitrogen (TAN), which
                  chemolithotrophic bacteria oxidize sequentially into nitrate before roots
                  assimilate it. Adjust pH and dissolved oxygen below to observe microbial and
                  chemical sensitivity.
                </p>

                {/* Animated SVG Biological Nitrogen Pathway */}
                <div className="mt-6 squircle-inner border border-[var(--accent-gold)]/30 bg-[var(--green-900)] p-5 text-[var(--cream)] overflow-x-auto">
                  <svg
                    viewBox="0 0 760 220"
                    className="w-full min-w-[580px] h-auto"
                    role="img"
                    aria-label="Animated biological nitrogen transformation diagram from fish ammonia excretion through Nitrosomonas and Nitrospira to plant nitrate uptake"
                  >
                    <defs>
                      <marker
                        id="arrow-sage"
                        markerWidth="8"
                        markerHeight="8"
                        refX="6"
                        refY="3"
                        orient="auto"
                      >
                        <path d="M0,0 L0,6 L7,3 z" fill="var(--accent-gold)" />
                      </marker>
                    </defs>

                    {/* Flow paths */}
                    <path
                      d="M 150 92 L 222 92"
                      stroke="var(--accent-gold)"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                      markerEnd="url(#arrow-sage)"
                    >
                      <animate
                        attributeName="stroke-dashoffset"
                        from="18"
                        to="0"
                        dur="1.6s"
                        repeatCount="indefinite"
                      />
                    </path>
                    <path
                      d="M 358 92 L 430 92"
                      stroke="var(--accent-gold)"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                      markerEnd="url(#arrow-sage)"
                    >
                      <animate
                        attributeName="stroke-dashoffset"
                        from="18"
                        to="0"
                        dur="1.6s"
                        repeatCount="indefinite"
                      />
                    </path>
                    <path
                      d="M 566 92 L 622 92"
                      stroke="var(--accent-gold)"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                      markerEnd="url(#arrow-sage)"
                    >
                      <animate
                        attributeName="stroke-dashoffset"
                        from="18"
                        to="0"
                        dur="1.6s"
                        repeatCount="indefinite"
                      />
                    </path>

                    {/* Node 1: Fish Excretion */}
                    <rect x="16" y="42" width="134" height="100" rx="17" fill="var(--green-700)" stroke="var(--accent-gold)" />
                    <text x="83" y="70" textAnchor="middle" fill="var(--cream)" fillOpacity="0.88" fontSize="11" fontFamily="IBM Plex Mono">
                      STAGE 01
                    </text>
                    <text x="83" y="92" textAnchor="middle" fill="var(--cream)" fontSize="14" fontWeight="600">
                      Fish Excretion
                    </text>
                    <text x="83" y="114" textAnchor="middle" fill="var(--cream)" fillOpacity="0.9" fontSize="12" fontFamily="IBM Plex Mono">
                      NH3 / NH4+
                    </text>

                    {/* Node 2: Nitrosomonas */}
                    <rect x="228" y="42" width="130" height="100" rx="17" fill="var(--green-700)" stroke="var(--accent-gold)" />
                    <text x="293" y="70" textAnchor="middle" fill="var(--cream)" fillOpacity="0.88" fontSize="11" fontFamily="IBM Plex Mono">
                      AOB BIOFILM
                    </text>
                    <text x="293" y="92" textAnchor="middle" fill="var(--cream)" fontSize="14" fontWeight="600">
                      Nitrosomonas
                    </text>
                    <text x="293" y="114" textAnchor="middle" fill="var(--cream)" fillOpacity="0.9" fontSize="12" fontFamily="IBM Plex Mono">
                      → Nitrite (NO2-)
                    </text>

                    {/* Node 3: Nitrospira */}
                    <rect x="436" y="42" width="130" height="100" rx="17" fill="var(--green-700)" stroke="var(--accent-gold)" />
                    <text x="501" y="70" textAnchor="middle" fill="var(--cream)" fillOpacity="0.88" fontSize="11" fontFamily="IBM Plex Mono">
                      NOB BIOFILM
                    </text>
                    <text x="501" y="92" textAnchor="middle" fill="var(--cream)" fontSize="14" fontWeight="600">
                      Nitrospira
                    </text>
                    <text x="501" y="114" textAnchor="middle" fill="var(--cream)" fillOpacity="0.9" fontSize="12" fontFamily="IBM Plex Mono">
                      → Nitrate (NO3-)
                    </text>

                    {/* Node 4: Plant Uptake */}
                    <rect x="628" y="42" width="118" height="100" rx="17" fill="var(--green-700)" stroke="var(--accent-gold)" />
                    <text x="687" y="70" textAnchor="middle" fill="var(--cream)" fillOpacity="0.88" fontSize="11" fontFamily="IBM Plex Mono">
                      RHIZOSPHERE
                    </text>
                    <text x="687" y="92" textAnchor="middle" fill="var(--cream)" fontSize="14" fontWeight="600">
                      Plant Uptake
                    </text>
                    <text x="687" y="114" textAnchor="middle" fill="var(--cream)" fillOpacity="0.9" fontSize="12" fontFamily="IBM Plex Mono">
                      Clean Return
                    </text>

                    {/* Bottom Oxygenation Caption */}
                    <text x="395" y="182" textAnchor="middle" fill="var(--accent-gold)" fontSize="11" fontFamily="IBM Plex Mono">
                      Aerobic obligation: ~4.57 g O2 consumed per g NH4+-N oxidized to NO3-
                    </text>
                  </svg>
                </div>

                {/* Interactive Sliders */}
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 squircle-inner border border-[var(--ink)]/14 bg-[var(--cream)] p-5">
                  <div>
                    <div className="flex justify-between text-xs font-medium text-[var(--ink)]">
                      <label htmlFor="ph-slider">System Water pH</label>
                      <span className="font-mono tabular-nums">{waterPh.toFixed(1)}</span>
                    </div>
                    <input
                      id="ph-slider"
                      type="range"
                      min={5.8}
                      max={8.0}
                      step={0.1}
                      value={waterPh}
                      onChange={(e) => setWaterPh(Number(e.target.value))}
                      className="w-full mt-2 accent-[var(--green-700)] cursor-pointer"
                    />
                    <p className="text-[11px] text-[var(--green-700)] mt-1">
                      Plants favor 5.8–6.2 · Nitrifiers favor 7.0–7.8 · Coupled target: 6.8–7.0
                    </p>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-medium text-[var(--ink)]">
                      <label htmlFor="do-slider">Dissolved Oxygen (DO)</label>
                      <span className="font-mono tabular-nums">{dissolvedO2.toFixed(1)} mg/L</span>
                    </div>
                    <input
                      id="do-slider"
                      type="range"
                      min={2.5}
                      max={8.5}
                      step={0.1}
                      value={dissolvedO2}
                      onChange={(e) => setDissolvedO2(Number(e.target.value))}
                      className="w-full mt-2 accent-[var(--green-700)] cursor-pointer"
                    />
                    <p className="text-[11px] text-[var(--green-700)] mt-1">
                      Below 4.5 mg/L stalls nitrification and risks anoxic denitrification
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Readout & Takeaways */}
              <div className="lg:col-span-5 space-y-6">
                <div className="squircle-inner border border-[var(--ink)]/14 bg-[var(--cream)] p-5 space-y-4">
                  <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)]">
                    Sensitivity Diagnostics (Educational Model)
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-[var(--green-700)]">Relative Biofilter Rate</p>
                      <p className="text-2xl font-mono font-medium text-[var(--ink)] tabular-nums mt-0.5">
                        {nitrifierEfficiency}%
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[var(--green-700)]">Toxic NH3 Fraction (26 °C)</p>
                      <p className="text-2xl font-mono font-medium text-[var(--ink)] tabular-nums mt-0.5">
                        {unionizedNh3Share}%
                      </p>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-[var(--accent-gold)]/30">
                    <p className="text-xs text-[var(--green-700)]">Plant Iron / Micronutrient Availability</p>
                    <p className="text-sm font-semibold text-[var(--green-900)] mt-0.5">
                      {ironBioavailability}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)] mb-2.5">
                    Key Takeaways
                  </p>
                  <ul className="space-y-2 text-sm text-[var(--green-900)] leading-relaxed">
                    <li>• High pH shifts ammonium (NH4+) toward unionized ammonia (NH3), which is acutely toxic to fish gills.</li>
                    <li>• Acidic pH below 6.4 enhances iron solubility for roots but slows Nitrosomonas oxidation—requiring alkalinity buffering.</li>
                    <li>• Continuous aeration keeps biofilters aerobic and prevents nitrate loss via denitrification.</li>
                  </ul>
                </div>

                <div className="border-t border-[var(--accent-gold)]/30 pt-4">
                  <p className="text-[11px] font-mono text-[var(--green-700)] leading-relaxed">
                    Hydrova AI: Forecasts post-feeding TAN spikes and alerts growers before pH or oxygen drift stalls nitrification.
                  </p>
                </div>

                <div>
                  <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)] mb-2.5">
                    Research References
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {renderCitationButton('wongkiew-2017')}
                    {renderCitationButton('somerville-2014')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. FISH & PLANT RELATIONSHIP */}
        {activeTab === 'symbiosis' && (
          <div className="squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-6 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7">
                <h3 className="font-serif text-2xl sm:text-3xl text-[var(--ink)]">
                  The relationship between fish and plants
                </h3>
                <p className="mt-2.5 text-sm text-[var(--green-900)] leading-relaxed">
                  Daily fish feed mass governs total nutrient flux entering the hydroponic
                  zone. Comparing coupled single-loop layouts against decoupled double
                  recirculating systems (DRAPS) illustrates how engineering architecture resolves
                  biological mismatches.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <div className="flex items-center gap-1 p-1 squircle-inner border border-[var(--ink)]/14 bg-[var(--cream)]">
                    <button
                      type="button"
                      onClick={() => setArchitecture('coupled')}
                      className={`px-3 py-1.5 squircle-btn text-xs font-medium cursor-pointer transition-colors ${
                        architecture === 'coupled'
                          ? 'bg-[var(--green-700)] text-[var(--cream)]'
                          : 'text-[var(--green-700)] hover:text-[var(--ink)]'
                      }`}
                    >
                      Coupled Single-Loop (SRAPS)
                    </button>
                    <button
                      type="button"
                      onClick={() => setArchitecture('decoupled')}
                      className={`px-3 py-1.5 squircle-btn text-xs font-medium cursor-pointer transition-colors ${
                        architecture === 'decoupled'
                          ? 'bg-[var(--green-700)] text-[var(--cream)]'
                          : 'text-[var(--green-700)] hover:text-[var(--ink)]'
                      }`}
                    >
                      Decoupled Double-Loop (DRAPS)
                    </button>
                  </div>

                  <div className="flex items-center gap-1 p-1 squircle-inner border border-[var(--ink)]/14 bg-[var(--cream)]">
                    <button
                      type="button"
                      onClick={() => setCropGuild('leafy')}
                      className={`px-3 py-1.5 squircle-btn text-xs font-medium cursor-pointer transition-colors ${
                        cropGuild === 'leafy'
                          ? 'bg-[var(--green-700)] text-[var(--cream)]'
                          : 'text-[var(--green-700)] hover:text-[var(--ink)]'
                      }`}
                    >
                      Leafy Greens &amp; Herbs
                    </button>
                    <button
                      type="button"
                      onClick={() => setCropGuild('fruiting')}
                      className={`px-3 py-1.5 squircle-btn text-xs font-medium cursor-pointer transition-colors ${
                        cropGuild === 'fruiting'
                          ? 'bg-[var(--green-700)] text-[var(--cream)]'
                          : 'text-[var(--green-700)] hover:text-[var(--ink)]'
                      }`}
                    >
                      Fruiting Crops (Tomato)
                    </button>
                  </div>
                </div>

                {/* Comparison Matrix */}
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="hover-pop-box squircle-inner border border-[var(--ink)]/14 bg-[var(--cream)] p-5">
                    <p className="text-xs font-mono uppercase tracking-wider text-[var(--green-700)]">
                      Aquaculture Loop Regime
                    </p>
                    <p className="font-serif text-xl text-[var(--ink)] mt-1">
                      {architecture === 'coupled' ? 'Shared pH 6.8 – 7.0' : 'Independent pH 7.2 – 7.6'}
                    </p>
                    <p className="text-xs text-[var(--green-900)] mt-2 leading-relaxed">
                      {architecture === 'coupled'
                        ? 'Water cycles continuously from biofilter through plant beds and straight back to fish tanks, requiring strict chemical restraint.'
                        : 'RAS water circulates solely between fish and biofilter; surplus nutrient water flows one-way to crops via valve.'}
                    </p>
                  </div>

                  <div className="hover-pop-box squircle-inner border border-[var(--ink)]/14 bg-[var(--cream)] p-5">
                    <p className="text-xs font-mono uppercase tracking-wider text-[var(--green-700)]">
                      Hydroponic Crop Regime
                    </p>
                    <p className="font-serif text-xl text-[var(--ink)] mt-1">
                      {architecture === 'coupled' ? 'Shared pH 6.8 – 7.0' : 'Independent pH 5.8 – 6.0'}
                    </p>
                    <p className="text-xs text-[var(--green-900)] mt-2 leading-relaxed">
                      {cropGuild === 'leafy'
                        ? 'FAO feed rate benchmark: 40–50 g fish feed/m2/day sustains high-density lettuce and basil.'
                        : 'FAO feed rate benchmark: 50–80 g fish feed/m2/day; fruiting tomatoes benefit from K, Ca, and Fe supplementation.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-6">
                <div className="hover-pop-box squircle-inner border border-[var(--ink)]/14 bg-[var(--cream)] p-5">
                  <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)]">
                    Stoichiometric Sizing Anchor
                  </p>
                  <p className="mt-2 font-mono text-3xl font-medium text-[var(--ink)] tabular-nums">
                    {cropGuild === 'leafy' ? '40 – 50' : '50 – 80'}{' '}
                    <span className="text-xs text-[var(--green-700)]">g feed / m² / day</span>
                  </p>
                  <p className="mt-2 text-xs text-[var(--green-900)] leading-relaxed">
                    Staggered fish stocking (e.g., 6-week UVI cohort intervals) avoids sudden drops
                    in daily feed input when a harvest batch exits the facility.
                  </p>
                </div>

                <div>
                  <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)] mb-2.5">
                    Key Takeaways
                  </p>
                  <ul className="space-y-2 text-sm text-[var(--green-900)] leading-relaxed">
                    <li>• Fish are the biological nutrient engine; plants act as tertiary nutrient scrubbers.</li>
                    <li>• Coupled systems maximize simplicity for leafy greens; decoupled DRAPS architectures unlock peak mineral dosing for fruiting crops.</li>
                  </ul>
                </div>

                <div className="border-t border-[var(--accent-gold)]/30 pt-4">
                  <p className="text-[11px] font-mono text-[var(--green-700)] leading-relaxed">
                    Hydrova AI: Aligns fish feed rations with canopy growth stage and paces decoupled nutrient dosing automatically.
                  </p>
                </div>

                <div>
                  <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)] mb-2.5">
                    Research References
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {renderCitationButton('kloas-2015')}
                    {renderCitationButton('rakocy-2004')}
                    {renderCitationButton('somerville-2014')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. WATER CIRCULATION 3D CUTAWAY */}
        {activeTab === 'water' && (
          <div className="squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-6 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8">
                <WaterCutawayScene />
              </div>
              <div className="lg:col-span-4 space-y-6">
                <div>
                  <h3 className="font-serif text-2xl text-[var(--ink)]">
                    Water circulation and resource efficiency
                  </h3>
                  <p className="mt-2.5 text-sm text-[var(--green-900)] leading-relaxed">
                    Inspect the hydraulic stages of a closed-loop system. Rapid mechanical
                    solids removal protects downstream biofiltration and root oxygenation while
                    holding daily makeup water near 1.5% of total volume.
                  </p>
                </div>

                <div>
                  <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)] mb-2.5">
                    Key Takeaways
                  </p>
                  <ul className="space-y-2 text-sm text-[var(--green-900)] leading-relaxed">
                    <li>• Gravity-cascaded vessels minimize pumping lifts, reducing electricity consumption.</li>
                    <li>• Swirl clarifiers capture &gt;60 μm particulates before they mineralize anoxically inside grow beds.</li>
                    <li>• Evapotranspiration and clarifier sludge purges define the primary water exit boundaries.</li>
                  </ul>
                </div>

                <div className="border-t border-[var(--accent-gold)]/30 pt-4">
                  <p className="text-[11px] font-mono text-[var(--green-700)] leading-relaxed">
                    Hydrova AI: Coordinates pump speed, clarifier purge timing, and sump level safeguards to cut parasitic power use.
                  </p>
                </div>

                <div>
                  <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)] mb-2.5">
                    Research References
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {renderCitationButton('rakocy-2004')}
                    {renderCitationButton('palm-2018')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. ENERGY & LCA TRADE-OFFS */}
        {activeTab === 'energy' && (
          <div className="squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-6 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7">
                <h3 className="font-serif text-2xl sm:text-3xl text-[var(--ink)]">
                  Energy and environmental trade-offs
                </h3>
                <p className="mt-2.5 text-sm text-[var(--green-900)] leading-relaxed">
                  Published Life Cycle Assessments (LCAs) show that while aquaponics saves
                  freshwater, continuous water pumping, aeration, and climate heating can
                  dominate carbon footprint and erode commercial margins if unmanaged.
                </p>

                <div className="mt-6 flex flex-wrap gap-1.5">
                  {(Object.keys(CLIMATE_PROFILES) as (keyof typeof CLIMATE_PROFILES)[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setClimateKey(k)}
                      className={`squircle-btn px-3 py-2 text-xs font-medium transition-colors cursor-pointer border ${
                        climateKey === k
                          ? 'bg-[var(--green-900)] text-[var(--cream)] border-[var(--accent-gold)]'
                          : 'bg-[var(--cream)] border-[var(--ink)]/15 text-[var(--green-700)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {CLIMATE_PROFILES[k].name}
                    </button>
                  ))}
                </div>

                {/* SVG Proportional Burden Bar */}
                <div className="mt-6 squircle-inner border border-[var(--ink)]/14 bg-[var(--cream)] p-5 space-y-4">
                  <p className="text-xs font-mono uppercase tracking-wider text-[var(--green-700)]">
                    Illustrative Environmental Burden Drivers ({currentClimate.reference})
                  </p>
                  {[
                    { label: 'Water Circulation Pumping', pct: currentClimate.pumpingPct, color: 'var(--green-900)' },
                    { label: 'Dissolved Oxygen Aeration', pct: currentClimate.aerationPct, color: 'var(--green-700)' },
                    { label: 'Thermal Heating / Cooling', pct: currentClimate.heatingPct, color: 'var(--accent-gold)' },
                    { label: 'Supplemental Lighting', pct: currentClimate.lightingPct, color: 'var(--green-600)' },
                    { label: 'Fish Feed Embodied Burden', pct: currentClimate.feedEmbodiedPct, color: 'var(--ink)' },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-xs text-[var(--ink)] mb-1">
                        <span>{item.label}</span>
                        <span className="font-mono tabular-nums">{item.pct}% relative share</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[var(--ink)]/12 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${item.pct}%`, backgroundColor: item.color }}
                        />
                      </div>
                    </div>
                  ))}
                  <p className="text-[11px] text-[var(--green-700)] pt-1">
                    Note: Proportional shares reflect LCA sensitivity trends reported across Boxman et al. (2017) and Forchino et al. (2017); exact facility percentages vary by local grid intensity and climate.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-6">
                <div className="squircle-inner border border-[var(--ink)]/14 bg-[var(--cream)] p-5">
                  <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)]">
                    Scenario Analysis
                  </p>
                  <p className="text-sm font-medium text-[var(--ink)] mt-2">
                    {currentClimate.name}
                  </p>
                  <p className="text-sm text-[var(--green-900)] mt-2 leading-relaxed">
                    {currentClimate.note}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)] mb-2.5">
                    Key Takeaways
                  </p>
                  <ul className="space-y-2 text-sm text-[var(--green-900)] leading-relaxed">
                    <li>• Electricity usage consistently outweighs structural tank and media materials in lifecycle assessments.</li>
                    <li>• Mild climates (USDA hardiness zones 7–13) correlate significantly with commercial profitability.</li>
                  </ul>
                </div>

                <div className="border-t border-[var(--accent-gold)]/30 pt-4">
                  <p className="text-[11px] font-mono text-[var(--green-700)] leading-relaxed">
                    Hydrova AI: Shifts heavy aeration, pumping, and climate loads toward off-peak windows without risking stock health.
                  </p>
                </div>

                <div>
                  <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)] mb-2.5">
                    Research References
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {renderCitationButton('boxman-2017')}
                    {renderCitationButton('forchino-2017')}
                    {renderCitationButton('love-2015')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 5. AI IN CLOSED-LOOP FARM MANAGEMENT */}
        {activeTab === 'ai-loop' && (
          <div className="squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-6 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7">
                <h3 className="font-serif text-2xl sm:text-3xl text-[var(--ink)]">
                  AI in closed-loop farm management
                </h3>
                <p className="mt-2.5 text-sm text-[var(--green-900)] leading-relaxed">
                  Effective agricultural autonomy links continuous sensing, state prediction,
                  bounded decision-making, physical actuation, and biological outcome feedback.
                  Select any stage in the closed loop to inspect its role.
                </p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                  {AI_NODES.map((node) => {
                    const active = node.id === currentAiNode.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setActiveAiNodeId(node.id)}
                        className={`text-left squircle-inner p-3.5 border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--green-900)] text-[var(--cream)] border-[var(--accent-gold)]'
                            : 'bg-[var(--cream)] text-[var(--ink)] border-[var(--ink)]/14 hover:border-[var(--green-700)]/45'
                        }`}
                      >
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            active ? 'text-[var(--accent-gold)]' : 'text-[var(--green-700)]'
                          }`}
                        >
                          {node.step}
                        </span>
                        <p className="text-xs font-semibold mt-1 leading-snug">{node.title}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 squircle-inner border border-[var(--ink)]/14 bg-[var(--cream)] p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-serif text-xl text-[var(--ink)]">
                      {currentAiNode.step}. {currentAiNode.title}
                    </p>
                    <span className="font-mono text-xs text-[var(--green-700)] tabular-nums">
                      {currentAiNode.latency}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-[var(--ink)]">
                    {currentAiNode.summary}
                  </p>
                  <p className="mt-2 text-sm text-[var(--green-900)] leading-relaxed">
                    {currentAiNode.detail}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-6">
                <div>
                  <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)] mb-2.5">
                    Key Takeaways
                  </p>
                  <ul className="space-y-2 text-sm text-[var(--green-900)] leading-relaxed">
                    <li>• Biological systems exhibit multi-hour lag; predictive control anticipates oxygen demand before deficits occur.</li>
                    <li>• Computer vision complements submerged chemical sensors that are vulnerable to biofilm fouling.</li>
                    <li>• Hard-coded physical interlocks guarantee life-support stability independent of cloud connectivity.</li>
                  </ul>
                </div>

                <div className="border-t border-[var(--accent-gold)]/30 pt-4">
                  <p className="text-[11px] font-mono text-[var(--green-700)] leading-relaxed">
                    Hydrova AI: Closes the loop from sensor drift detection to bounded actuation while keeping deterministic failsafes active.
                  </p>
                </div>

                <div>
                  <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)] mb-2.5">
                    Research References
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {renderCitationButton('reyes-yanes-2020')}
                    {renderCitationButton('yang-2020')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
