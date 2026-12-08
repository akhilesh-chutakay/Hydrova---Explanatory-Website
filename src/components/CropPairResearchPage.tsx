import { ArrowLeft, CheckCircle2, Info } from 'lucide-react';
import { OpenPageIcon } from './OpenPageIcon';
import type { AppPageKey } from './PageFooter';

interface CropPairResearchPageProps {
  onNavigatePage: (page: AppPageKey) => void;
  onRequestDeployment: (track?: string) => void;
}

interface CropFishPairFinding {
  id: string;
  pairName: string;
  fishSpecies: string;
  cropCultivar: string;
  profitLiftVsTraditional: string;
  cycleDays: string;
  waterSaving: string;
  feedToCanopyRatio: string;
  phWindow: string;
  marketFitNote: string;
}

const CROP_PAIR_FINDINGS: CropFishPairFinding[] = [
  {
    id: 'tilapia-basil',
    pairName: 'Nile Tilapia + Genovese Sweet Basil',
    fishSpecies: 'Oreochromis niloticus (GIFT / Nile Tilapia)',
    cropCultivar: 'Ocimum basilicum (Genovese Sweet Basil)',
    profitLiftVsTraditional: '+68% to +82%',
    cycleDays: '28–32 days / cut',
    waterSaving: '50% vs soil (index 50 vs 100)',
    feedToCanopyRatio: '40–50 g feed / m² / day',
    phWindow: '6.6 – 7.0',
    marketFitNote:
      'Rapid culinary-herb turnover plus dual tilapia harvest captures culinary/urban retail premiums that staple field vegetables cannot match.',
  },
  {
    id: 'murrel-watercress',
    pairName: 'Striped Murrel / Carp + Watercress',
    fishSpecies: 'Channa striata / Cyprinus carpio',
    cropCultivar: 'Nasturtium officinale (Watercress)',
    profitLiftVsTraditional: '+54% to +74%',
    cycleDays: '21–26 days',
    waterSaving: '34.4% lower daily water · 2.78x WUE',
    feedToCanopyRatio: '45 g feed / m² / day',
    phWindow: '6.5 – 6.9',
    marketFitNote:
      'Matches the Heliyon 2025 benchmark (+81.3% yield lift and 2.78x water-use efficiency) while high local value of murrel elevates whole-system revenue.',
  },
  {
    id: 'pangasius-leafy',
    pairName: 'Pangasius / GIFT Tilapia + Baby Spinach & Amaranth',
    fishSpecies: 'Pangasianodon hypophthalmus / GIFT Tilapia',
    cropCultivar: 'High-density Leafy Greens & Red Amaranth',
    profitLiftVsTraditional: '+42% to +64%',
    cycleDays: '24–30 days',
    waterSaving: '50% index vs open soil',
    feedToCanopyRatio: '42–48 g feed / m² / day',
    phWindow: '6.7 – 7.1',
    marketFitNote:
      'Aligns with PubMed 2025 biomass expansion (+116% to +362% leafy green biomass) under staggered seedling rafts feeding continuous harvest contracts.',
  },
  {
    id: 'decoupled-tomato',
    pairName: 'GIFT Tilapia + High-Brix Vine Tomato (Decoupled)',
    fishSpecies: 'Oreochromis niloticus (RAS Loop)',
    cropCultivar: 'Indeterminate Cluster Tomato (Hydro Loop)',
    profitLiftVsTraditional: '+31% to +58%',
    cycleDays: '65–75 days to first truss',
    waterSaving: '48–55% less freshwater',
    feedToCanopyRatio: '55–75 g feed / m² / day (+ K/Ca supplement)',
    phWindow: 'RAS 7.3 · Crop 5.8 (Decoupled)',
    marketFitNote:
      'Requires decoupled pH loops so nitrifiers remain vigorous at pH 7.3 while fruiting roots uptake Fe, K, and Ca efficiently at pH 5.8.',
  },
];

const NON_VIABLE_PAIRINGS = [
  'Row grains (wheat, paddy, maize): open-field arable land costs dominate; closed-loop CapEx cannot compete on low calorie-per-m² prices.',
  'Long-cycle root tubers (potatoes, cassava): heavy tuber expansion clogs gravel media beds and underutilizes fast recirculating nitrate flux.',
  'Uncalibrated fish stocking without staggered harvests: selling fish below regional Karnataka farmgate prices while growing low-margin cabbage flattens ROI.',
];

export function CropPairResearchPage({
  onNavigatePage,
  onRequestDeployment,
}: CropPairResearchPageProps) {
  return (
    <div className="bg-[var(--cream)] text-[var(--ink)]">
      {/* Dark Green Research Header maintaining exact 136px margin below top tabbar */}
      <div
        data-nav-surface="dark"
        className="bg-[var(--green-900)] text-[var(--cream)] border-b border-[var(--accent-gold)]/25"
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-10 pt-[136px] pb-14 sm:pb-16">
          <div className="flex flex-wrap items-center gap-4 mb-6">
            <button
              type="button"
              onClick={() => onNavigatePage('traditional-vs-aquaponics')}
              className="inline-flex items-center gap-2 text-xs font-mono text-[var(--accent-gold)] hover:text-[var(--cream)] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Traditional vs Aquaponics</span>
            </button>
            <span className="text-[var(--cream)]/30" aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigatePage('home')}
              className="text-xs font-mono text-[var(--cream)]/75 hover:text-[var(--accent-gold)] transition-colors cursor-pointer"
            >
              Main site
            </button>
          </div>

          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--accent-gold)] mb-2">
            Hydrova Economic &amp; Agronomic Pairing Dossier
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight leading-[1.1] max-w-4xl">
            Crop–Fish Pair Research: How Targeted Pairs Achieve up to +82% Higher Profit
          </h1>
          <p className="mt-4 text-base text-[var(--cream)]/85 leading-relaxed max-w-3xl">
            Generic aquaponics often loses on thin commodity margins compared with conventional Indian
            soil farming. Profit jumps up to 82% higher only when nitrate output, harvest velocity, and
            regional demand align around validated high-margin crop–fish pairs.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <section data-nav-surface="light" className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 space-y-12">
          {/* Summary Callout */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-6">
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--green-700)]">
                Peak Pair Advantage
              </p>
              <p className="mt-2 font-serif text-3xl text-[var(--ink)]">Up to +82%</p>
              <p className="mt-2 text-xs sm:text-sm text-[var(--green-900)] leading-relaxed">
                Net profit advantage observed when paired fast-cycle culinary herbs or watercress
                co-crop alongside premium freshwater fish vs. baseline soil cultivation.
              </p>
            </div>
            <div className="squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-6">
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--green-700)]">
                Water Efficiency Driver
              </p>
              <p className="mt-2 font-serif text-3xl text-[var(--ink)]">50 vs 100</p>
              <p className="mt-2 text-xs sm:text-sm text-[var(--green-900)] leading-relaxed">
                Index 50 freshwater requirement (vs. 70 hydroponics and 100 soil) slashes groundwater
                pumping expenses during dry-season southern Indian cycles.
              </p>
            </div>
            <div className="squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-6">
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--green-700)]">
                Critical Caveat
              </p>
              <p className="mt-2 font-serif text-3xl text-[var(--ink)]">No generic win</p>
              <p className="mt-2 text-xs sm:text-sm text-[var(--green-900)] leading-relaxed">
                Verified Indian baselines (IJEAB 2026, Organic Mandya 2026) show conventional soil
                remains more predictable for bulk low-margin produce.
              </p>
            </div>
          </div>

          {/* Comparative Pair Cards */}
          <div>
            <div className="max-w-3xl mb-6">
              <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--green-700)] mb-2">
                Validated Crop–Fish Combinations
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-normal tracking-tight text-[var(--ink)]">
                Profitability, Nitrate Balance &amp; Harvest Cadence by Pair
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {CROP_PAIR_FINDINGS.map((pair) => (
                <article
                  key={pair.id}
                  className="hover-pop-box squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-6 sm:p-7 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--green-700)]">
                        {pair.cycleDays}
                      </span>
                      <span className="squircle-btn bg-[var(--green-900)] text-[var(--accent-gold)] px-2.5 py-1 text-xs font-mono font-semibold">
                        {pair.profitLiftVsTraditional} profit
                      </span>
                    </div>

                    <h3 className="font-serif text-xl sm:text-2xl text-[var(--ink)] leading-snug">
                      {pair.pairName}
                    </h3>

                    <dl className="mt-4 grid grid-cols-2 gap-3 text-xs border-t border-[var(--accent-gold)]/30 pt-4">
                      <div>
                        <dt className="text-[var(--green-700)]">Fish Species</dt>
                        <dd className="text-[var(--ink)] font-medium mt-0.5">{pair.fishSpecies}</dd>
                      </div>
                      <div>
                        <dt className="text-[var(--green-700)]">Plant Cultivar</dt>
                        <dd className="text-[var(--ink)] font-medium mt-0.5">{pair.cropCultivar}</dd>
                      </div>
                      <div>
                        <dt className="text-[var(--green-700)]">Feed-to-Canopy Ratio</dt>
                        <dd className="text-[var(--green-900)] font-mono mt-0.5">
                          {pair.feedToCanopyRatio}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[var(--green-700)]">Target pH / Water</dt>
                        <dd className="text-[var(--green-900)] font-mono mt-0.5">
                          pH {pair.phWindow} · {pair.waterSaving}
                        </dd>
                      </div>
                    </dl>

                    <p className="mt-4 text-xs sm:text-sm text-[var(--green-900)] leading-relaxed">
                      {pair.marketFitNote}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Why Pairing Specificity Matters */}
          <div className="squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6">
              <div className="flex items-center gap-2 text-[var(--green-700)] mb-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <p className="text-xs font-mono uppercase tracking-[0.14em]">
                  What Hydrova Automates on Validated Pairs
                </p>
              </div>
              <p className="text-sm text-[var(--green-900)] leading-relaxed">
                Manual operators often drift out of the 40–50 g/m² feed-to-canopy balance when
                ambient water temperature swings, starving herbs of iron or risking ammonia stress.
                Hydrova dynamically couples feeding rations, DO blower duty cycles, and leafy canopy
                harvest forecasts so profit gains remain consistent across seasons.
              </p>
            </div>

            <div className="lg:col-span-6 border-t lg:border-t-0 lg:border-l border-[var(--ink)]/12 pt-5 lg:pt-0 lg:pl-8">
              <div className="flex items-center gap-2 text-[var(--green-700)] mb-2">
                <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                <p className="text-xs font-mono uppercase tracking-[0.14em]">
                  Pairings Where Soil Still Wins
                </p>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-[var(--green-900)] leading-relaxed">
                {NON_VIABLE_PAIRINGS.map((note) => (
                  <li key={note} className="flex items-start gap-2">
                    <span className="text-[var(--accent-gold)] font-mono">·</span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Sources & Cross-Navigation */}
          <div className="squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--green-700)] mb-1.5">
                Benchmark Provenance &amp; Disclaimer
              </p>
              <p className="text-xs sm:text-sm text-[var(--green-900)] leading-relaxed">
                Grounded in Heliyon 2025 (watercress), PubMed 2025 (leafy greens), SHS Web of
                Conferences 2025 (water index), SciELO Mexico 2024 &amp; FAO small-scale aquaponics
                guide, IJEAB 2026 (Karnataka vegetables), and Organic Mandya 2026. Profit figures are
                crop-, region-, and management-dependent and not directly like-for-like across
                geographies.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigatePage('traditional-vs-aquaponics')}
                className="inline-flex items-center gap-2 squircle-btn border border-[var(--ink)]/20 bg-[var(--cream)] hover:border-[var(--accent-gold)] px-4 py-2.5 text-xs font-semibold text-[var(--ink)] transition-colors cursor-pointer"
              >
                <span>Traditional vs Aquaponics</span>
                <OpenPageIcon className="w-3.5 h-3.5 text-[var(--green-700)]" />
              </button>
              <button
                type="button"
                onClick={() => onRequestDeployment('Farm AI Deployment & Onboarding')}
                className="inline-flex items-center gap-2 squircle-btn bg-[var(--green-900)] text-[var(--cream)] border border-[var(--accent-gold)] hover:bg-[var(--green-600)] px-5 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>Request pair sizing model</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
