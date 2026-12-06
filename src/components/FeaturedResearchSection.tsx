import { ArrowUpRight, Search, X } from 'lucide-react';
import { PUBLICATIONS, type Publication } from '../data/publications';
import type { PublicationCategory } from '../data/researchAreas';

export const FEATURED_FILTERS: ('All' | PublicationCategory)[] = [
  'All',
  'Biological systems',
  'Environmental engineering',
  'AI and automation',
  'Aquaculture',
  'Crop science',
  'Economics',
  'Sustainability',
];

interface FeaturedResearchSectionProps {
  selectedCategory: 'All' | PublicationCategory;
  onCategoryChange: (cat: 'All' | PublicationCategory) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectPublication: (pub: Publication) => void;
}

export function FeaturedResearchSection({
  selectedCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  onSelectPublication,
}: FeaturedResearchSectionProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = PUBLICATIONS.filter((pub) => {
    const matchesCat =
      selectedCategory === 'All' || pub.category === selectedCategory;
    if (!matchesCat) return false;
    if (!normalizedQuery) return true;
    const haystack = [
      pub.title,
      pub.authors.join(' '),
      pub.journalOrInstitution,
      pub.abstract,
      pub.keyFindings.join(' '),
      pub.doi ?? '',
      String(pub.year),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const leadPublication =
    filtered.find((p) => p.featuredTier === 'lead') ?? filtered[0] ?? null;
  const secondaryPublications = filtered
    .filter((p) => p.id !== leadPublication?.id)
    .slice(0, 3);
  const editorialIndexPublications = filtered
    .filter(
      (p) =>
        p.id !== leadPublication?.id &&
        !secondaryPublications.some((s) => s.id === p.id)
    )
    .slice(0, 4);

  return (
    <section
      id="publications"
      className="py-20 lg:py-28 border-b border-[var(--ink)]/12 bg-[var(--cream)]"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        {/* Header & Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--green-700)] mb-3">
              02. Featured Scientific Literature
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal tracking-tight text-[var(--ink)] leading-[1.15]">
              Foundational peer-reviewed studies shaping autonomous aquaponics
            </h2>
          </div>

          <div className="relative w-full lg:w-80 shrink-0">
            <Search
              className="w-4 h-4 text-[var(--accent-gold)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search title, author, DOI, year..."
              aria-label="Search featured scientific publications"
              className="w-full squircle-btn border border-[var(--ink)]/18 bg-[var(--cream)] pl-10 pr-9 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--green-700)]/75 focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]/40"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear publication search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--green-700)] hover:text-[var(--ink)] p-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div
          className="flex flex-wrap items-center gap-1.5 pb-8 border-b border-[var(--ink)]/12"
          role="group"
          aria-label="Filter publications by scientific discipline"
        >
          {FEATURED_FILTERS.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryChange(cat)}
                className={`squircle-btn px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[var(--green-700)] text-[var(--cream)] border border-[var(--accent-gold)]'
                    : 'bg-[var(--cream)] border border-[var(--ink)]/14 text-[var(--green-900)] hover:border-[var(--green-700)]/45 hover:text-[var(--ink)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Empty State */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center squircle-card border border-[var(--ink)]/12 bg-[var(--cream)] mt-10">
            <p className="font-serif text-xl text-[var(--ink)]">
              No matching publications found
            </p>
            <p className="text-sm text-[var(--green-700)] mt-2">
              Try clearing the search term or switching back to all scientific categories.
            </p>
            <button
              type="button"
              onClick={() => {
                onCategoryChange('All');
                onSearchChange('');
              }}
              className="mt-5 squircle-btn bg-[var(--green-900)] text-[var(--cream)] border border-[var(--accent-gold)] hover:bg-[var(--green-600)] px-4 py-2 text-xs font-medium transition-colors cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-10 space-y-12">
            {/* Tier 1: Lead Editorial Monograph */}
            {leadPublication && (
              <article className="squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-6 sm:p-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--green-700)] font-mono">
                      <span>{leadPublication.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{leadPublication.year}</span>
                      <span aria-hidden="true">·</span>
                      <span>{leadPublication.evidenceType}</span>
                      {leadPublication.openAccess && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[var(--green-600)] font-medium">
                            {leadPublication.openAccessNote ?? 'Open Access'}
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="mt-3 font-serif text-2xl sm:text-3xl lg:text-[32px] text-[var(--ink)] leading-snug">
                      <button
                        type="button"
                        onClick={() => onSelectPublication(leadPublication)}
                        className="text-left hover:text-[var(--green-600)] transition-colors cursor-pointer"
                      >
                        {leadPublication.title}
                      </button>
                    </h3>

                    <p className="mt-3 text-sm text-[var(--green-700)]">
                      {leadPublication.authors.join(', ')} —{' '}
                      <span className="italic">{leadPublication.journalOrInstitution}</span>
                    </p>

                    <p className="mt-5 text-sm sm:text-[15px] text-[var(--green-900)] leading-relaxed max-w-2xl">
                      {leadPublication.abstract}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => onSelectPublication(leadPublication)}
                        className="squircle-btn bg-[var(--green-900)] text-[var(--cream)] border border-[var(--accent-gold)] hover:bg-[var(--green-600)] px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Open scientific dossier
                      </button>
                      <a
                        href={leadPublication.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-mono text-[var(--green-700)] hover:text-[var(--green-600)] hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>
                          {leadPublication.doi
                            ? `DOI: ${leadPublication.doi}`
                            : 'Original Publisher Source'}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[var(--accent-gold)]/35 pt-6 lg:pt-0 lg:pl-8">
                    <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)] mb-3.5">
                      Verified Key Findings
                    </p>
                    <ul className="space-y-3 text-sm text-[var(--green-900)] leading-relaxed">
                      {leadPublication.keyFindings.map((finding) => (
                        <li key={finding} className="flex items-start gap-2.5">
                          <span className="text-[var(--green-700)] font-mono text-xs mt-1" aria-hidden="true">
                            01
                          </span>
                          <span>{finding}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            )}

            {/* Tier 2: Secondary Editorial Spotlights (3-Column Split) */}
            {secondaryPublications.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                {secondaryPublications.map((pub) => (
                  <article
                    key={pub.id}
                    className="flex flex-col justify-between border-t border-[var(--accent-gold)]/40 pt-5"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-[var(--green-700)]">
                        <span>{pub.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{pub.year}</span>
                        {pub.openAccess && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[var(--green-600)]">Open Access</span>
                          </>
                        )}
                      </div>

                      <h3 className="mt-2.5 font-serif text-xl text-[var(--ink)] leading-snug">
                        <button
                          type="button"
                          onClick={() => onSelectPublication(pub)}
                          className="text-left hover:text-[var(--green-600)] transition-colors cursor-pointer"
                        >
                          {pub.title}
                        </button>
                      </h3>

                      <p className="mt-2 text-xs text-[var(--green-700)]">
                        {pub.authors[0]}
                        {pub.authors.length > 1 ? ' et al.' : ''} · {pub.journalOrInstitution}
                      </p>

                      <p className="mt-3 text-sm text-[var(--green-900)] leading-relaxed">
                        {pub.abstract}
                      </p>

                      <p className="hover-pop-box mt-3 text-xs text-[var(--ink)] leading-relaxed border border-[var(--accent-gold)]/40 bg-[var(--cream)] squircle-inner p-3">
                        <span className="font-semibold">Key finding: </span>
                        {pub.keyFindings[0]}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-[var(--ink)]/12 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectPublication(pub)}
                        className="text-xs font-semibold text-[var(--ink)] hover:text-[var(--green-600)] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Inspect abstract &amp; citation
                      </button>
                      <a
                        href={pub.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-mono text-[var(--green-700)] hover:text-[var(--ink)] whitespace-nowrap"
                      >
                        <span>Source</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Tier 3: Curated Archive Dispatch Rows */}
            {editorialIndexPublications.length > 0 && (
              <div className="border-t border-[var(--ink)]/14 pt-8">
                <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)] mb-4">
                  Additional Featured Studies ({editorialIndexPublications.length})
                </p>
                <div className="divide-y divide-[var(--ink)]/12">
                  {editorialIndexPublications.map((pub) => (
                    <div
                      key={pub.id}
                      className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="min-w-0 max-w-3xl">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs font-mono text-[var(--green-700)]">
                          <span>{pub.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{pub.year}</span>
                          <span aria-hidden="true">·</span>
                          <span>{pub.evidenceType}</span>
                          {pub.openAccess && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[var(--green-600)]">Open Access</span>
                            </>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onSelectPublication(pub)}
                          className="mt-1 text-left font-serif text-lg text-[var(--ink)] hover:text-[var(--green-600)] transition-colors cursor-pointer"
                        >
                          {pub.title}
                        </button>
                        <p className="text-xs text-[var(--green-700)] mt-1">
                          {pub.authors.join(', ')} · {pub.journalOrInstitution}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSelectPublication(pub)}
                          className="squircle-btn border border-[var(--ink)]/16 bg-[var(--cream)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:bg-[var(--green-700)]/10 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          View dossier
                        </button>
                        <a
                          href={pub.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-mono text-[var(--green-700)] hover:underline whitespace-nowrap"
                        >
                          <span>{pub.doi ? 'DOI' : 'Link'}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
