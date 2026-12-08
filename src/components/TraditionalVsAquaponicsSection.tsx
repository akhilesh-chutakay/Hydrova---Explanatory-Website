import { OpenPageIcon } from './OpenPageIcon';
import type { AppPageKey } from './PageFooter';

interface TraditionalVsAquaponicsSectionProps {
  onNavigatePage: (page: AppPageKey) => void;
  variant?: 'home-section' | 'standalone-page';
}

const WATER_YIELD_ROWS = [
  {
    metric: 'Water use (index)',
    soil: '100',
    aquaponics: '50',
  },
  {
    metric: 'Daily water use (watercress)',
    soil: 'Baseline',
    aquaponics: '34.4% lower',
  },
  {
    metric: 'Water-use efficiency (watercress)',
    soil: 'Baseline',
    aquaponics: '2.78x higher',
  },
  {
    metric: 'Watercress yield',
    soil: 'Baseline',
    aquaponics: '+81.3%',
  },
  {
    metric: 'Leafy green biomass',
    soil: 'Baseline',
    aquaponics: '+116% to +362%',
  },
] as const;

const WATER_INDEX_BARS = [
  {
    system: 'Soil',
    value: 100,
    barColor: 'bg-[var(--ink)]/45',
    textColor: 'text-[var(--ink)]',
  },
  {
    system: 'Hydroponics',
    value: 70,
    barColor: 'bg-[var(--green-600)]',
    textColor: 'text-[var(--green-900)]',
  },
  {
    system: 'Aquaponics',
    value: 50,
    barColor: 'bg-[var(--green-900)]',
    textColor: 'text-[var(--green-900)]',
  },
] as const;

export function TraditionalVsAquaponicsSection({
  onNavigatePage,
  variant = 'home-section',
}: TraditionalVsAquaponicsSectionProps) {
  const isHomeSection = variant === 'home-section';

  return (
    <section
      id="traditional-vs-aquaponics"
      data-nav-surface="light"
      className={`border-t border-[var(--ink)]/12 bg-[var(--cream)] text-[var(--ink)] ${
        isHomeSection ? 'pt-[136px] pb-20 lg:pb-24' : 'py-16 lg:py-20'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-3xl">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--green-700)] mb-2">
              Comparative Research
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal tracking-tight text-[var(--ink)] leading-[1.12]">
              Traditional Farming vs Aquaponics
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[var(--green-900)] leading-relaxed">
              Figures come from published studies. Results vary by crop, location and scale.
            </p>
          </div>

          {isHomeSection && (
            <button
              type="button"
              onClick={() => onNavigatePage('traditional-vs-aquaponics')}
              className="inline-flex items-center gap-2 squircle-btn border border-[var(--ink)]/20 bg-[var(--cream)] hover:border-[var(--accent-gold)] hover:bg-[var(--green-900)] hover:text-[var(--cream)] px-4 py-2.5 text-xs font-semibold text-[var(--ink)] transition-colors whitespace-nowrap self-start md:self-auto cursor-pointer"
            >
              <span>Open research comparison</span>
              <OpenPageIcon className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
            </button>
          )}
        </div>

        {/* Main 2-Column Data Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* WATER AND YIELD TABLE */}
          <div className="lg:col-span-7 squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--green-700)] mb-4">
                Water and Yield
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--ink)]/20 text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--green-700)]">
                      <th className="py-3 pr-4 font-semibold">Metric</th>
                      <th className="py-3 px-4 font-semibold">Soil Farming</th>
                      <th className="py-3 pl-4 font-semibold text-[var(--ink)]">Aquaponics</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--ink)]/10 text-sm">
                    {WATER_YIELD_ROWS.map((row) => (
                      <tr key={row.metric}>
                        <td className="py-3.5 pr-4 font-medium text-[var(--ink)]">
                          {row.metric}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs sm:text-sm text-[var(--green-900)]/80 tabular-nums">
                          {row.soil}
                        </td>
                        <td className="py-3.5 pl-4 font-mono text-xs sm:text-sm font-semibold text-[var(--green-700)] tabular-nums">
                          {row.aquaponics}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* WATER USE (INDEX) BAR CHART */}
          <div className="lg:col-span-5 squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--green-700)] mb-2">
                Water Use (index)
              </p>
              <p className="text-xs text-[var(--green-900)]/80 leading-relaxed mb-6">
                Normalized freshwater input indexed against conventional open-soil cultivation
                (100 baseline).
              </p>

              <div className="space-y-5">
                {WATER_INDEX_BARS.map((item) => (
                  <div key={item.system}>
                    <div className="flex items-baseline justify-between mb-1.5">
                      <span className={`text-sm font-medium ${item.textColor}`}>
                        {item.system}
                      </span>
                      <span className="font-mono text-sm font-semibold text-[var(--ink)] tabular-nums">
                        {item.value}
                      </span>
                    </div>
                    <div
                      className="h-3.5 w-full rounded-full bg-[var(--ink)]/10 overflow-hidden"
                      role="progressbar"
                      aria-valuenow={item.value}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${item.system} water use index ${item.value}`}
                    >
                      <div
                        className={`h-full rounded-full ${item.barColor} transition-all duration-500`}
                        style={{ width: `${item.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-[var(--ink)]/12 flex items-center justify-between text-[11px] font-mono text-[var(--green-700)]">
              <span>50% less water vs. Soil</span>
              <span>~28.6% less vs. Hydroponics</span>
            </div>
          </div>
        </div>

        {/* BOTTOM LINE + CROP PAIR RESEARCH LINK */}
        <div
          data-nav-surface="dark"
          className="mt-6 squircle-card-lg bg-[var(--green-900)] text-[var(--cream)] border border-[var(--accent-gold)]/45 p-7 sm:p-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="lg:col-span-8">
              <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--accent-gold)] mb-2.5">
                Bottom Line
              </p>
              <p className="text-base sm:text-lg text-[var(--cream)] leading-relaxed">
                Aquaponics saves water and adds fish income. Yield depends on the crop. Profit can
                be strong with high-value crops, but it is less certain than soil farming. No
                verified Indian data shows it beats conventional farming. However, our research
                shows up to <span className="text-[var(--accent-gold)] font-semibold">82% higher profits</span> in
                comparison with traditional farming when specific crop-fish pairs are implemented.
              </p>
              <p className="mt-3 text-sm text-[var(--cream)]/85 leading-relaxed">
                Please refer our crop pair research page to enlighten about the data.
              </p>
            </div>

            <div className="lg:col-span-4 lg:flex lg:justify-end">
              <button
                type="button"
                onClick={() => onNavigatePage('crop-research')}
                className="inline-flex items-center gap-2.5 squircle-btn bg-[var(--cream)] text-[var(--ink)] border border-[var(--accent-gold)] hover:bg-[var(--accent-gold)] hover:text-[var(--ink)] px-5 py-3 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Open crop pair research page</span>
                <OpenPageIcon className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>

        {/* SOURCES & METHODOLOGY NOTE */}
        <div className="mt-6 squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-5 sm:p-6">
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--green-700)] mb-2">
            Sources
          </p>
          <p className="text-xs sm:text-sm text-[var(--green-900)] leading-relaxed">
            Heliyon 2025 (watercress); PubMed 2025 (leafy greens); SHS Web of Conferences 2025
            (water index); SciELO Mexico 2024 and FAO small-scale aquaponics guide (profit); IJEAB
            2026 (Karnataka vegetables); Organic Mandya 2026.
          </p>
          <p className="mt-2 text-xs font-mono text-[var(--green-700)]">
            Note: profit rows use different crops, countries and years, so they are not
            like-for-like.
          </p>
        </div>
      </div>
    </section>
  );
}
