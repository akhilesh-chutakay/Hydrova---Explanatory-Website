import { useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { RESEARCH_AREAS } from '../data/researchAreas';
import type { Publication } from '../data/publications';

interface ResearchAreasSectionProps {
  publicationsById: Record<string, Publication>;
  onSelectPublication: (pub: Publication) => void;
  onFilterPublications: (category: string) => void;
}

export function ResearchAreasSection({
  publicationsById,
  onSelectPublication,
  onFilterPublications,
}: ResearchAreasSectionProps) {
  const [activeId, setActiveId] = useState<string>(RESEARCH_AREAS[0].id);
  const activeArea =
    RESEARCH_AREAS.find((area) => area.id === activeId) ?? RESEARCH_AREAS[0];

  return (
    <section
      id="research-areas"
      data-nav-surface="light"
      className="py-20 lg:py-28 border-b border-[var(--ink)]/12 bg-[var(--cream)]"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        {/* Section Header */}
        <div className="max-w-3xl mb-12 lg:mb-16">
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--green-700)] mb-3">
            01. Scientific Disciplines
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal tracking-tight text-[var(--ink)] leading-[1.15]">
            Seven research domains bridging biology, hydraulics, and autonomous control
          </h2>
          <p className="mt-4 text-base text-[var(--green-900)] leading-relaxed max-w-2xl">
            Autonomous aquaponics cannot be solved by software or hardware alone. Select a
            discipline to inspect the governing science, operating boundaries, and supporting
            peer-reviewed literature.
          </p>
        </div>

        {/* Interactive Split Index + Active Scientific Brief */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Navigation Rail (A–G) */}
          <div
            className="lg:col-span-4 flex flex-col divide-y divide-[var(--ink)]/12 border-t border-b border-[var(--ink)]/12"
            role="tablist"
            aria-label="Hydrova research areas"
          >
            {RESEARCH_AREAS.map((area) => {
              const isSelected = area.id === activeArea.id;
              return (
                <button
                  key={area.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(area.id)}
                  className={`group w-full text-left py-4 px-3 transition-colors flex items-baseline justify-between gap-4 cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--green-900)] text-[var(--cream)]'
                      : 'hover:bg-[var(--green-700)]/8 text-[var(--green-900)]'
                  }`}
                >
                  <div className="flex items-baseline gap-3.5 min-w-0">
                    <span
                      className={`font-mono text-xs tabular-nums shrink-0 ${
                        isSelected ? 'text-[var(--accent-gold)] font-medium' : 'text-[var(--green-700)]'
                      }`}
                    >
                      {area.letter}.
                    </span>
                    <span
                      className={`text-sm sm:text-[15px] leading-snug ${
                        isSelected ? 'font-semibold text-[var(--cream)]' : 'font-medium'
                      }`}
                    >
                      {area.title}
                    </span>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isSelected
                        ? 'text-[var(--accent-gold)] translate-x-0.5'
                        : 'text-[var(--green-700)]/60 group-hover:translate-x-0.5'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Right Scientific Dossier Panel */}
          <div
            role="tabpanel"
            className="lg:col-span-8 squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-6 sm:p-8 lg:p-10"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[var(--accent-gold)]/35">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)]">
                  Research Domain {activeArea.letter} · {activeArea.shortLabel}
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl text-[var(--ink)] mt-1.5">
                  {activeArea.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onFilterPublications(activeArea.filterCategory)}
                className="inline-flex items-center gap-1.5 squircle-btn border border-[var(--accent-gold)] bg-[var(--green-900)] px-3.5 py-2 text-xs font-medium text-[var(--cream)] hover:bg-[var(--green-600)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Filter {activeArea.shortLabel} papers</span>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
              </button>
            </div>

            {/* Scientific Context */}
            <div className="mt-6 space-y-3">
              <p className="text-base font-medium text-[var(--ink)] leading-relaxed">
                {activeArea.summary}
              </p>
              <p className="text-sm text-[var(--green-900)] leading-relaxed max-w-3xl">
                {activeArea.scientificContext}
              </p>
            </div>

            {/* Reference Parameters (Tabular Numerals) */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-[var(--accent-gold)]/35 py-6">
              {activeArea.keyParameters.map((param) => (
                <div key={param.label}>
                  <p className="text-xs text-[var(--green-700)]">{param.label}</p>
                  <p className="mt-1 font-mono text-xl font-medium text-[var(--ink)] tabular-nums">
                    {param.value}
                  </p>
                  <p className="mt-1 text-xs text-[var(--green-900)] leading-snug">{param.note}</p>
                </div>
              ))}
            </div>

            {/* Process Diagram */}
            <div className="mt-8">
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)] mb-3.5">
                System Architecture &amp; Process Pathway
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {activeArea.diagramNodes.map((node, idx) => (
                  <div
                    key={node.stage}
                    className="hover-pop-box squircle-inner border border-[var(--ink)]/14 bg-[var(--cream)] p-4 flex flex-col justify-between"
                  >
                    <div>
                      <span className="font-mono text-[11px] text-[var(--green-700)] tabular-nums">
                        Stage 0{idx + 1}
                      </span>
                      <p className="text-sm font-semibold text-[var(--ink)] mt-1">
                        {node.stage.replace(/^\d+\.\s*/, '')}
                      </p>
                    </div>
                    <p className="text-xs text-[var(--green-900)] mt-2 leading-relaxed">
                      {node.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Research Topics & Technical Insights */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)] mb-3">
                  Core Research Topics
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm text-[var(--ink)]">
                  {activeArea.topics.map((topic) => (
                    <li key={topic} className="flex items-start gap-2">
                      <span className="text-[var(--accent-gold)] mt-1 font-mono text-xs" aria-hidden="true">
                        —
                      </span>
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)] mb-3">
                  Key Engineering Insights
                </p>
                <ul className="space-y-2.5 text-sm text-[var(--green-900)]">
                  {activeArea.technicalInsights.map((insight) => (
                    <li key={insight} className="flex items-start gap-2 leading-relaxed">
                      <span className="text-[var(--accent-gold)] font-mono text-xs mt-1" aria-hidden="true">
                        •
                      </span>
                      <span>{insight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Supporting Literature Links */}
            <div className="mt-8 pt-6 border-t border-[var(--accent-gold)]/35">
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)] mb-3">
                Supporting Peer-Reviewed Literature
              </p>
              <div className="divide-y divide-[var(--ink)]/12">
                {activeArea.relatedPublicationIds.map((pubId) => {
                  const pub = publicationsById[pubId];
                  if (!pub) return null;
                  return (
                    <button
                      key={pub.id}
                      type="button"
                      onClick={() => onSelectPublication(pub)}
                      className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-[var(--green-700)]/6 px-2 -mx-2 squircle-btn transition-colors cursor-pointer group"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[var(--ink)] group-hover:text-[var(--green-600)] transition-colors truncate">
                          {pub.title}
                        </p>
                        <p className="text-xs text-[var(--green-700)] mt-0.5 truncate">
                          {pub.authors[0]}
                          {pub.authors.length > 1 ? ' et al.' : ''} · {pub.year} ·{' '}
                          {pub.journalOrInstitution}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--green-700)] whitespace-nowrap shrink-0">
                        <BookOpen className="w-3.5 h-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                        <span>Dossier</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
