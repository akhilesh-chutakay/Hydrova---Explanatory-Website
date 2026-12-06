import { useState } from 'react';
import { CheckCircle2, Compass, FlaskConical } from 'lucide-react';
import { RD_TRACKS, type RdMaturity } from '../data/rdRoadmap';

type RdFilter = 'all' | RdMaturity;

export function HydrovaRdSection() {
  const [filter, setFilter] = useState<RdFilter>('all');
  const [selectedTrackId, setSelectedTrackId] = useState<string>(RD_TRACKS[0].id);

  const visibleTracks = RD_TRACKS.filter(
    (t) => filter === 'all' || t.maturity === filter
  );

  const activeTrack =
    visibleTracks.find((t) => t.id === selectedTrackId) ??
    visibleTracks[0] ??
    RD_TRACKS[0];

  const renderMaturityIndicator = (maturity: RdMaturity, label: string) => {
    if (maturity === 'implemented') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--green-600)]">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[var(--accent-gold)]" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    }
    if (maturity === 'active') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--green-700)]">
          <FlaskConical className="w-3.5 h-3.5 shrink-0 text-[var(--accent-gold)]" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--green-900)]">
        <Compass className="w-3.5 h-3.5 shrink-0 text-[var(--accent-gold)]" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  };

  return (
    <section
      id="hydrova-rd"
      className="py-20 lg:py-28 border-b border-[var(--ink)]/12 bg-[var(--cream)]"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--green-700)] mb-3">
              05. Hydrova Research &amp; Development
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal tracking-tight text-[var(--ink)] leading-[1.15]">
              Engineering roadmap: implemented systems, active trials, and open questions
            </h2>
            <p className="mt-4 text-base text-[var(--green-900)] leading-relaxed">
              We explicitly distinguish operational capabilities currently deployed from active
              engineering development and long-horizon exploratory research.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter Hydrova R&D tracks by maturity stage"
          >
            {(
              [
                { key: 'all', label: 'All 8 programs' },
                { key: 'implemented', label: 'Implemented' },
                { key: 'active', label: 'Active development' },
                { key: 'future', label: 'Future directions' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.key}
                type="button"
                onClick={() => setFilter(btn.key)}
                className={`squircle-btn px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === btn.key
                    ? 'bg-[var(--green-700)] text-[var(--cream)] border border-[var(--accent-gold)]'
                    : 'bg-[var(--cream)] border border-[var(--ink)]/14 text-[var(--green-900)] hover:text-[var(--ink)]'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Program Selector + Deep Technical Specification */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Program List */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
            {visibleTracks.map((track) => {
              const selected = track.id === activeTrack.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setSelectedTrackId(track.id)}
                  className={`text-left squircle-inner p-4 border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[var(--cream)] border-[var(--accent-gold)]'
                      : 'bg-[var(--cream)] border-[var(--ink)]/12 hover:border-[var(--green-700)]/45'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-[var(--green-700)] tabular-nums">
                      {track.index}.
                    </span>
                    {renderMaturityIndicator(track.maturity, track.maturityLabel)}
                  </div>
                  <p className="mt-1.5 font-serif text-lg text-[var(--ink)]">
                    {track.title}
                  </p>
                  <p className="mt-1 text-xs text-[var(--green-700)] leading-relaxed">
                    {track.summary}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Selected Track Analytical Dossier */}
          <div className="lg:col-span-7 squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-6 sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[var(--ink)]/12">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)]">
                  Program {activeTrack.index}
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl text-[var(--ink)] mt-1">
                  {activeTrack.title}
                </h3>
              </div>
              {renderMaturityIndicator(activeTrack.maturity, activeTrack.maturityLabel)}
            </div>

            <div className="mt-6 space-y-6">
              <div>
                <h4 className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)]">
                  1. Underlying Problem
                </h4>
                <p className="mt-1.5 text-sm text-[var(--ink)] leading-relaxed">
                  {activeTrack.problem}
                </p>
              </div>

              <div className="pt-5 border-t border-[var(--ink)]/12">
                <h4 className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)]">
                  2. Scientific &amp; Engineering Principles
                </h4>
                <p className="mt-1.5 text-sm text-[var(--green-900)] leading-relaxed">
                  {activeTrack.scientificPrinciples}
                </p>
              </div>

              <div className="pt-5 border-t border-[var(--ink)]/12">
                <h4 className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)]">
                  3. Role of Artificial Intelligence
                </h4>
                <p className="mt-1.5 text-sm text-[var(--green-900)] leading-relaxed">
                  {activeTrack.aiRole}
                </p>
              </div>

              <div className="pt-5 border-t border-[var(--ink)]/12">
                <h4 className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)]">
                  4. Expected Operational Application
                </h4>
                <p className="mt-1.5 text-sm text-[var(--green-900)] leading-relaxed">
                  {activeTrack.operationalApplication}
                </p>
              </div>

              <div className="pt-5 border-t border-[var(--ink)]/12">
                <h4 className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)]">
                  5. Open Research Challenges
                </h4>
                <p className="mt-1.5 text-sm text-[var(--green-900)] leading-relaxed">
                  {activeTrack.researchChallenges}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
