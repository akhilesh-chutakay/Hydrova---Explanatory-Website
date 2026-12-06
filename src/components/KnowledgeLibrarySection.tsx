import { useState } from 'react';
import { ArrowUpRight, FilePlus2, Search, X } from 'lucide-react';
import {
  PUBLICATIONS,
  type Publication,
  type PublicationType,
} from '../data/publications';

const LIBRARY_TYPES: ('All formats' | PublicationType)[] = [
  'All formats',
  'Peer-reviewed journal article',
  'Scientific review',
  'Experimental study',
  'Technical paper',
  'Industry & practitioner survey',
  'Institutional monograph',
  'Open research dataset',
];

interface KnowledgeLibrarySectionProps {
  onSelectPublication: (pub: Publication) => void;
  onOpenSubmissionDrawer: () => void;
}

export function KnowledgeLibrarySection({
  onSelectPublication,
  onOpenSubmissionDrawer,
}: KnowledgeLibrarySectionProps) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All formats' | PublicationType>('All formats');
  const [openAccessOnly, setOpenAccessOnly] = useState(false);

  const normalized = query.trim().toLowerCase();

  const entries = PUBLICATIONS.filter((pub) => {
    if (typeFilter !== 'All formats' && pub.publicationType !== typeFilter) return false;
    if (openAccessOnly && !pub.openAccess) return false;
    if (!normalized) return true;
    const text = [
      pub.title,
      pub.authors.join(' '),
      pub.journalOrInstitution,
      pub.category,
      pub.publicationType,
      pub.doi ?? '',
      String(pub.year),
    ]
      .join(' ')
      .toLowerCase();
    return text.includes(normalized);
  }).sort((a, b) => b.year - a.year);

  return (
    <section
      id="knowledge-library"
      data-nav-surface="light"
      className="py-20 lg:py-28 border-b border-[var(--ink)]/12 bg-[var(--cream)]"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--green-700)] mb-3">
              06. Publications &amp; Knowledge Library
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal tracking-tight text-[var(--ink)] leading-[1.15]">
              Verified citation archive &amp; open research datasets
            </h2>
            <p className="mt-4 text-base text-[var(--green-900)] leading-relaxed">
              Browse peer-reviewed articles, technical manuals, LCA models, and practitioner
              datasets. Every entry links directly to its publisher DOI or authorized
              open-access repository.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenSubmissionDrawer}
            className="inline-flex items-center gap-2 squircle-btn border border-[var(--accent-gold)] bg-[var(--green-900)] px-4 py-2.5 text-xs font-semibold text-[var(--cream)] hover:bg-[var(--green-600)] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
          >
            <FilePlus2 className="w-4 h-4 text-[var(--accent-gold)]" aria-hidden="true" />
            <span>Submit paper or dataset</span>
          </button>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[var(--ink)]/14">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[var(--green-700)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter library by author, keyword, journal, DOI..."
              aria-label="Filter knowledge library"
              className="w-full squircle-btn border border-[var(--ink)]/20 bg-[var(--cream)] pl-10 pr-9 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--green-700)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]/45"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear library search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--green-700)] hover:text-[var(--ink)] p-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'All formats' | PublicationType)}
              aria-label="Filter by document format"
              className="squircle-btn border border-[var(--ink)]/20 bg-[var(--cream)] px-3 py-2 text-xs font-medium text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]/45"
            >
              {LIBRARY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setOpenAccessOnly((v) => !v)}
              aria-pressed={openAccessOnly}
              className={`squircle-btn px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                openAccessOnly
                  ? 'bg-[var(--green-700)] text-[var(--cream)] border-[var(--accent-gold)]'
                  : 'bg-[var(--cream)] border-[var(--ink)]/18 text-[var(--green-900)] hover:text-[var(--ink)] hover:border-[var(--green-700)]'
              }`}
            >
              Open access only
            </button>
          </div>
        </div>

        {/* Repository List */}
        {entries.length === 0 ? (
          <div className="py-14 text-center">
            <p className="font-serif text-xl text-[var(--ink)]">
              No matching records in the library
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setTypeFilter('All formats');
                setOpenAccessOnly(false);
              }}
              className="mt-4 squircle-btn bg-[var(--green-900)] border border-[var(--accent-gold)] hover:bg-[var(--green-600)] px-4 py-2 text-xs font-medium text-[var(--cream)] cursor-pointer transition-colors"
            >
              Reset library filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[var(--ink)]/12">
            {entries.map((pub) => (
              <div
                key={pub.id}
                className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[var(--green-700)]/6 px-3 -mx-3 squircle-inner transition-colors"
              >
                <div className="min-w-0 max-w-4xl">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-[var(--green-700)]">
                    <span className="tabular-nums font-medium text-[var(--ink)]">{pub.year}</span>
                    <span aria-hidden="true">/</span>
                    <span>{pub.publicationType}</span>
                    <span aria-hidden="true">/</span>
                    <span>{pub.category}</span>
                    {pub.openAccess && (
                      <>
                        <span aria-hidden="true">/</span>
                        <span className="text-[var(--green-600)] font-medium">
                          {pub.openAccessNote ?? 'Open Access'}
                        </span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPublication(pub)}
                    className="mt-1.5 text-left font-serif text-lg sm:text-xl text-[var(--ink)] hover:text-[var(--green-600)] transition-colors cursor-pointer"
                  >
                    {pub.title}
                  </button>

                  <p className="mt-1 text-xs text-[var(--green-900)]">
                    {pub.authors.join(', ')} ·{' '}
                    <span className="italic">{pub.journalOrInstitution}</span>
                    {pub.volumePages ? ` · ${pub.volumePages}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectPublication(pub)}
                    className="squircle-btn border border-[var(--ink)]/18 bg-[var(--cream)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] hover:border-[var(--green-700)] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Cite &amp; abstract
                  </button>
                  <a
                    href={pub.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 squircle-btn bg-[var(--green-900)] border border-[var(--accent-gold)] px-3.5 py-2 text-xs font-medium text-[var(--cream)] hover:bg-[var(--green-600)] transition-colors whitespace-nowrap"
                  >
                    <span>{pub.doi ? 'DOI Source' : 'Publisher'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="mt-6 text-xs text-[var(--green-700)] leading-relaxed">
          Copyright notice: Hydrova indexes bibliographic metadata, verified summaries, and
          citation keys only. Full texts are hosted exclusively by original publishers or
          authorized open-access repositories.
        </p>
      </div>
    </section>
  );
}
