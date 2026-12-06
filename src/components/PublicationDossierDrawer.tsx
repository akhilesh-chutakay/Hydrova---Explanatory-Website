import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Download, X } from 'lucide-react';
import {
  formatApaCitation,
  formatBibtex,
  type Publication,
} from '../data/publications';

interface PublicationDossierDrawerProps {
  publication: Publication | null;
  onClose: () => void;
}

export function PublicationDossierDrawer({
  publication,
  onClose,
}: PublicationDossierDrawerProps) {
  const [citationFormat, setCitationFormat] = useState<'bibtex' | 'apa'>('bibtex');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [publication?.id, citationFormat]);

  useEffect(() => {
    if (!publication) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [publication, onClose]);

  if (!publication) return null;

  const citationText =
    citationFormat === 'bibtex'
      ? formatBibtex(publication)
      : formatApaCitation(publication);

  const handleCopyCitation = async () => {
    try {
      await navigator.clipboard.writeText(citationText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadBib = () => {
    const blob = new Blob([formatBibtex(publication)], {
      type: 'application/x-bibtex;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${publication.bibtexKey}.bib`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="drawer-backdrop-animate fixed inset-0 z-50 flex justify-end bg-[var(--ink)]/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer-panel-animate relative w-full max-w-2xl h-full bg-[var(--cream)] text-[var(--ink)] border-l border-[var(--accent-gold)]/45 overflow-y-auto shadow-sm flex flex-col sm:rounded-l-[20px]">
        {/* Top Bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[var(--ink)]/12 bg-[var(--cream)] px-6 sm:px-8 py-4">
          <div className="text-xs font-mono text-[var(--green-700)] truncate">
            Scientific Publication Dossier · {publication.year}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close publication dossier"
            className="squircle-btn p-2 text-[var(--green-700)] hover:bg-[var(--green-700)]/10 hover:text-[var(--ink)] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="popup-item-animate p-6 sm:p-8 space-y-7 flex-1" style={{ animationDelay: '70ms' }}>
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-[var(--green-700)]">
              <span>{publication.category}</span>
              <span aria-hidden="true">·</span>
              <span>{publication.publicationType}</span>
              <span aria-hidden="true">·</span>
              <span>{publication.evidenceType}</span>
              {publication.openAccess && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--green-600)] font-medium">
                    {publication.openAccessNote ?? 'Open Access'}
                  </span>
                </>
              )}
            </div>

            <h2
              id="dossier-title"
              className="mt-3 font-serif text-2xl sm:text-3xl text-[var(--ink)] leading-snug"
            >
              {publication.title}
            </h2>

            <p className="mt-3 text-sm text-[var(--green-900)]">
              {publication.authors.join(', ')}
            </p>
            <p className="mt-1 text-xs font-mono text-[var(--green-700)]">
              {publication.journalOrInstitution}
              {publication.volumePages ? ` · ${publication.volumePages}` : ''}
              {publication.doi ? ` · DOI: ${publication.doi}` : ''}
            </p>
          </div>

          <div className="border-t border-[var(--ink)]/12 pt-6">
            <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)]">
              Abstract &amp; Scope
            </h3>
            <p className="mt-2.5 text-sm sm:text-[15px] text-[var(--green-900)] leading-relaxed">
              {publication.abstract}
            </p>
          </div>

          <div className="border-t border-[var(--ink)]/12 pt-6">
            <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)]">
              Verified Key Findings
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[var(--ink)] leading-relaxed">
              {publication.keyFindings.map((finding, idx) => (
                <li key={finding} className="flex items-start gap-3">
                  <span className="font-mono text-xs text-[var(--green-700)] tabular-nums mt-0.5">
                    0{idx + 1}
                  </span>
                  <span>{finding}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Citation Export */}
          <div className="border-t border-[var(--ink)]/12 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--green-700)]">
                Citation Export
              </h3>
              <div className="flex items-center gap-1 squircle-inner bg-[var(--cream)] border border-[var(--ink)]/14 p-1">
                <button
                  type="button"
                  onClick={() => setCitationFormat('bibtex')}
                  className={`squircle-btn px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                    citationFormat === 'bibtex'
                      ? 'bg-[var(--green-700)] text-[var(--cream)]'
                      : 'text-[var(--green-700)]'
                  }`}
                >
                  BibTeX
                </button>
                <button
                  type="button"
                  onClick={() => setCitationFormat('apa')}
                  className={`squircle-btn px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                    citationFormat === 'apa'
                      ? 'bg-[var(--green-700)] text-[var(--cream)]'
                      : 'text-[var(--green-700)]'
                  }`}
                >
                  APA
                </button>
              </div>
            </div>

            <pre className="hover-pop-box squircle-inner border border-[var(--ink)]/14 bg-[var(--cream)] p-4 text-xs font-mono text-[var(--ink)] overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {citationText}
            </pre>

            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyCitation}
                className="inline-flex items-center gap-1.5 squircle-btn border border-[var(--ink)]/18 bg-[var(--cream)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--green-700)]/10 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                    <span>Copied to clipboard</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                    <span>Copy {citationFormat.toUpperCase()}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadBib}
                className="inline-flex items-center gap-1.5 squircle-btn border border-[var(--ink)]/18 bg-[var(--cream)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--green-700)]/10 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                <span>Download .bib</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sticky Footer Source Link */}
        <div className="sticky bottom-0 border-t border-[var(--ink)]/12 bg-[var(--cream)] px-6 sm:px-8 py-4 flex items-center justify-between gap-4">
          <span className="text-xs text-[var(--green-700)]">
            Opens external publisher or open-access repository
          </span>
          <a
            href={publication.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 squircle-btn bg-[var(--green-900)] text-[var(--cream)] border border-[var(--accent-gold)] hover:bg-[var(--green-600)] px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <span>Read original publication</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
