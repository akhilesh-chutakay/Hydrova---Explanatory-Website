import { useState } from 'react';
import { AlertCircle, ArrowUpRight } from 'lucide-react';
import {
  BENCHMARK_METRICS,
  type BenchmarkCategory,
  type SystemConfigFilter,
} from '../data/benchmarks';
import type { EvidenceType, Publication } from '../data/publications';

const CATEGORY_FILTERS: ('All metrics' | BenchmarkCategory)[] = [
  'All metrics',
  'Water consumption',
  'Nutrient recovery',
  'Feed conversion',
  'Crop yield',
  'Fish production',
  'Energy consumption',
  'Economic performance',
];

const CONFIG_FILTERS: SystemConfigFilter[] = [
  'All configurations',
  'Coupled DWC (UVI Raft)',
  'Media Bed & Hybrid',
  'Decoupled (DRAPS / ASTAF-PRO)',
  'Commercial Survey Aggregate',
];

const EVIDENCE_FILTERS: ('All evidence types' | EvidenceType)[] = [
  'All evidence types',
  'Experimental finding',
  'Commercial farm observation',
  'Literature review',
  'Model-generated estimate',
];

interface ResearchBenchmarksSectionProps {
  publicationsById: Record<string, Publication>;
  onSelectPublication: (pub: Publication) => void;
}

export function ResearchBenchmarksSection({
  publicationsById,
  onSelectPublication,
}: ResearchBenchmarksSectionProps) {
  const [category, setCategory] = useState<'All metrics' | BenchmarkCategory>('All metrics');
  const [config, setConfig] = useState<SystemConfigFilter>('All configurations');
  const [evidence, setEvidence] = useState<'All evidence types' | EvidenceType>('All evidence types');

  const filtered = BENCHMARK_METRICS.filter((m) => {
    if (category !== 'All metrics' && m.category !== category) return false;
    if (config !== 'All configurations' && m.configuration !== config) return false;
    if (evidence !== 'All evidence types' && m.evidenceType !== evidence) return false;
    return true;
  });

  return (
    <section
      id="benchmarks"
      className="py-20 lg:py-28 border-b border-[#13231a]/10 bg-[#f7f5ef]"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        {/* Header */}
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#466151] mb-3">
            04. Research Data &amp; Empirical Benchmarks
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal tracking-tight text-[#13231a] leading-[1.15]">
            Published measurements with explicit boundaries and provenance
          </h2>
          <p className="mt-4 text-base text-[#35473c] leading-relaxed max-w-2xl">
            Every quantitative figure below retains its exact study conditions, measurement
            unit, publication year, and evidence classification. Controlled experimental trials,
            commercial farm surveys, literature syntheses, and LCA models are never blended into
            artificial averages.
          </p>
        </div>

        {/* Multi-Dimensional Filter Controls */}
        <div className="squircle-card border border-[#13231a]/12 bg-[#fcfbf7] p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="bench-cat"
                className="block text-xs font-mono uppercase tracking-wider text-[#466151] mb-1.5"
              >
                Data Category
              </label>
              <select
                id="bench-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as 'All metrics' | BenchmarkCategory)}
                className="w-full squircle-btn border border-[#13231a]/18 bg-[#f7f5ef] px-3 py-2 text-sm text-[#13231a] focus:outline-none focus:ring-2 focus:ring-[#234e37]/30"
              >
                {CATEGORY_FILTERS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="bench-config"
                className="block text-xs font-mono uppercase tracking-wider text-[#466151] mb-1.5"
              >
                System Configuration
              </label>
              <select
                id="bench-config"
                value={config}
                onChange={(e) => setConfig(e.target.value as SystemConfigFilter)}
                className="w-full squircle-btn border border-[#13231a]/18 bg-[#f7f5ef] px-3 py-2 text-sm text-[#13231a] focus:outline-none focus:ring-2 focus:ring-[#234e37]/30"
              >
                {CONFIG_FILTERS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="bench-evidence"
                className="block text-xs font-mono uppercase tracking-wider text-[#466151] mb-1.5"
              >
                Evidence Classification
              </label>
              <select
                id="bench-evidence"
                value={evidence}
                onChange={(e) => setEvidence(e.target.value as 'All evidence types' | EvidenceType)}
                className="w-full squircle-btn border border-[#13231a]/18 bg-[#f7f5ef] px-3 py-2 text-sm text-[#13231a] focus:outline-none focus:ring-2 focus:ring-[#234e37]/30"
              >
                {EVIDENCE_FILTERS.map((ev) => (
                  <option key={ev} value={ev}>
                    {ev}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Benchmark Cards & SVG Magnitude Bars */}
        {filtered.length === 0 ? (
          <div className="mt-8 squircle-card border border-[#13231a]/12 bg-[#fcfbf7] p-10 text-center">
            <p className="font-serif text-xl text-[#13231a]">
              No benchmarks match this exact combination
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('All metrics');
                setConfig('All configurations');
                setEvidence('All evidence types');
              }}
              className="mt-4 squircle-btn bg-[#13231a] px-4 py-2 text-xs font-medium text-[#f7f5ef] cursor-pointer"
            >
              Reset benchmark filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((item) => {
              const pub = publicationsById[item.publicationId];
              const barWidthPct = Math.min(
                100,
                Math.max(8, Math.round((item.numericValue / item.maxReference) * 100))
              );

              return (
                <article
                  key={item.id}
                  className="squircle-card border border-[#13231a]/12 bg-[#fcfbf7] p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-[#466151]">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.evidenceType}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.publicationYear}</span>
                    </div>

                    <h3 className="mt-2 font-serif text-xl text-[#13231a]">
                      {item.metricLabel}
                    </h3>

                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="font-mono text-3xl font-medium text-[#13231a] tabular-nums">
                        {item.valueDisplay}
                      </span>
                      <span className="font-mono text-xs text-[#596c60]">
                        {item.unit}
                      </span>
                    </div>

                    {/* Visual Scale Bar (strictly scaled to own unit reference) */}
                    <div className="mt-3 h-1.5 w-full rounded-full bg-[#efeae0] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#234e37]"
                        style={{ width: `${barWidthPct}%` }}
                      />
                    </div>

                    <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs border-t border-[#13231a]/10 pt-4">
                      <div>
                        <dt className="text-[#596c60]">Configuration</dt>
                        <dd className="text-[#13231a] font-medium mt-0.5">{item.configuration}</dd>
                      </div>
                      <div>
                        <dt className="text-[#596c60]">Species Pairing</dt>
                        <dd className="text-[#13231a] font-medium mt-0.5">{item.cropFishPairing}</dd>
                      </div>
                      <div>
                        <dt className="text-[#596c60]">Scale &amp; Operating Model</dt>
                        <dd className="text-[#35473c] mt-0.5">
                          {item.scale} · {item.operatingModel}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#596c60]">Climate / Geography</dt>
                        <dd className="text-[#35473c] mt-0.5">{item.climateZone}</dd>
                      </div>
                    </dl>

                    <p className="mt-3 text-xs text-[#35473c] leading-relaxed">
                      <span className="font-semibold text-[#13231a]">Study conditions: </span>
                      {item.studyConditions}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[#13231a]/10 flex items-center justify-between gap-4">
                    <span className="text-xs font-mono text-[#596c60]">
                      Source: {item.sourceLabel} ({item.publicationYear})
                    </span>
                    {pub && (
                      <button
                        type="button"
                        onClick={() => onSelectPublication(pub)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#234e37] hover:underline cursor-pointer whitespace-nowrap"
                      >
                        <span>Inspect source</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Methodology & Limitations */}
        <div className="mt-10 squircle-card border border-[#13231a]/12 bg-[#efeae0]/70 p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#234e37] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="font-serif text-xl text-[#13231a]">
                Methodology &amp; Comparative Limitations
              </h3>
              <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm text-[#35473c] leading-relaxed">
                <div>
                  <p className="font-semibold text-[#13231a] mb-1">
                    Why Studies Are Not Pooled
                  </p>
                  <p>
                    Tropical outdoor raft benchmarks (e.g., Rakocy et al., US Virgin Islands)
                    cannot be compared directly against temperate heated greenhouse trials or
                    international commercial surveys with heterogeneous farm sizes.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-[#13231a] mb-1">
                    Evidence Hierarchy
                  </p>
                  <p>
                    Each figure explicitly states whether it originates from a controlled
                    experimental trial, cross-sectional commercial observation, literature
                    review, or cradle-to-gate LCA simulation.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-[#13231a] mb-1">
                    Reporting Gaps in Literature
                  </p>
                  <p>
                    As noted by Yep &amp; Zheng (2019) and Palm et al. (2018), early aquaponics
                    literature often lacks uniform labor-hour accounting, grid emission factors,
                    and multi-year maintenance cost telemetry.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
