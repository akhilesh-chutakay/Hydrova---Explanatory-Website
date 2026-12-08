export type AppPageKey =
  | 'home'
  | 'how-to'
  | 'rd'
  | 'publications'
  | 'data-insights'
  | 'traditional-vs-aquaponics'
  | 'crop-research';

export type HomeAnchorKey = 'top' | 'automation' | 'pricing';

interface PageFooterProps {
  onNavigate: (page: AppPageKey, homeAnchor?: HomeAnchorKey) => void;
}

export function PageFooter({ onNavigate }: PageFooterProps) {
  return (
    <footer
      data-nav-surface="dark"
      className="bg-[var(--green-900)] text-[var(--cream)]/85 border-t border-[var(--accent-gold)]/25"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[var(--accent-gold)]/20">
          <div className="md:col-span-5">
            <p className="font-serif text-xl text-[var(--cream)]">Hydrova</p>
            <p className="mt-2 text-xs text-[var(--cream)]/80 leading-relaxed max-w-sm">
              Autonomous AI operating system built to manage nutrient dosing, water chemistry,
              canopy monitoring, and daily hydroponics farm operations automatically.
            </p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-2 gap-8 text-xs">
            <div>
              <p className="font-mono uppercase tracking-[0.14em] text-[var(--accent-gold)] mb-3">
                Platform
              </p>
              <ul className="space-y-2.5">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('home', 'top')}
                    className="hover:text-[var(--accent-gold)] transition-colors cursor-pointer"
                  >
                    3D Farm Explainer
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('home', 'automation')}
                    className="hover:text-[var(--accent-gold)] transition-colors cursor-pointer"
                  >
                    Autonomous Operations
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('home', 'pricing')}
                    className="hover:text-[var(--accent-gold)] transition-colors cursor-pointer"
                  >
                    Pricing
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('how-to')}
                    className="hover:text-[var(--accent-gold)] transition-colors cursor-pointer"
                  >
                    How to Set Up
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono uppercase tracking-[0.14em] text-[var(--accent-gold)] mb-3">
                Research Sitemap
              </p>
              <ul className="space-y-2.5">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('rd')}
                    className="hover:text-[var(--accent-gold)] transition-colors cursor-pointer"
                  >
                    R&amp;D &amp; Research Areas
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('publications')}
                    className="hover:text-[var(--accent-gold)] transition-colors cursor-pointer"
                  >
                    Publications &amp; Library
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('data-insights')}
                    className="hover:text-[var(--accent-gold)] transition-colors cursor-pointer"
                  >
                    Data &amp; Insights
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('traditional-vs-aquaponics')}
                    className="hover:text-[var(--accent-gold)] transition-colors cursor-pointer"
                  >
                    Traditional vs Aquaponics
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('crop-research')}
                    className="hover:text-[var(--accent-gold)] transition-colors cursor-pointer"
                  >
                    Crop Pair Research
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[11px] text-[var(--cream)]/75">
          <p>© {new Date().getFullYear()} Hydrova · Autonomous Hydroponics Intelligence</p>
          <p className="font-mono">24/7 Edge Control · Closed-Loop Farm Automation</p>
        </div>
      </div>
    </footer>
  );
}
