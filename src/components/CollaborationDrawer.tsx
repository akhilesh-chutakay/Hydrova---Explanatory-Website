import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, X } from 'lucide-react';

export type CollaborationTrack =
  | 'Farm AI Deployment & Onboarding'
  | 'Institutional & University Research'
  | 'Joint Experimental Trial'
  | 'Paper or Dataset Submission'
  | 'Engineering & AI Collaboration';

interface CollaborationDrawerProps {
  open: boolean;
  initialTrack?: CollaborationTrack;
  onClose: () => void;
}

const TRACKS: CollaborationTrack[] = [
  'Farm AI Deployment & Onboarding',
  'Institutional & University Research',
  'Joint Experimental Trial',
  'Paper or Dataset Submission',
  'Engineering & AI Collaboration',
];

export function CollaborationDrawer({
  open,
  initialTrack = 'Farm AI Deployment & Onboarding',
  onClose,
}: CollaborationDrawerProps) {
  const [track, setTrack] = useState<CollaborationTrack>(initialTrack);
  const [name, setName] = useState('');
  const [institution, setInstitution] = useState('');
  const [email, setEmail] = useState('');
  const [discipline, setDiscipline] = useState('Aquaponics & Biological Systems');
  const [doiOrUrl, setDoiOrUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<{
    track: CollaborationTrack;
    name: string;
    institution: string;
    referenceId: string;
  } | null>(null);

  useEffect(() => {
    setTrack(initialTrack);
  }, [initialTrack, open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = name.trim();
    const trimmedInstitution = institution.trim();
    const trimmedEmail = email.trim();
    const trimmedNotes = notes.trim();
    const trimmedUrl = doiOrUrl.trim();

    if (!trimmedName || !trimmedInstitution || !trimmedEmail || !trimmedNotes) {
      setError('Please complete your name, affiliation, contact email, and research brief.');
      return;
    }
    if (trimmedName.length < 2 || trimmedName.length > 120) {
      setError('Full name must be between 2 and 120 characters.');
      return;
    }
    if (trimmedInstitution.length < 2 || trimmedInstitution.length > 160) {
      setError('Affiliation must be between 2 and 160 characters.');
      return;
    }
    if (!/^[^\s@<>()[\]\\,;:\s@"]+@[^\s@<>()[\]\\,;:\s@"]+\.[^\s@<>()[\]\\,;:\s@"]{2,}$/.test(trimmedEmail)) {
      setError('Please enter a valid institutional or work email address.');
      return;
    }
    if (trimmedUrl) {
      try {
        const parsed = new URL(trimmedUrl);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          setError('Reference link must begin with https:// or http://.');
          return;
        }
        if (parsed.username || parsed.password) {
          setError('Reference link must not contain embedded credentials.');
          return;
        }
      } catch {
        setError('Please enter a valid https:// or http:// reference link.');
        return;
      }
    }
    if (trimmedNotes.length < 10 || trimmedNotes.length > 4000) {
      setError('Project brief must be between 10 and 4,000 characters.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          track,
          name: trimmedName,
          institution: trimmedInstitution,
          email: trimmedEmail,
          discipline,
          doiOrUrl: trimmedUrl,
          notes: trimmedNotes,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; referenceId?: string; track?: CollaborationTrack; name?: string; institution?: string; error?: string }
        | null;

      if (!response.ok || !payload?.ok || !payload.referenceId) {
        setError(payload?.error || 'Unable to submit your inquiry right now. Please try again.');
        return;
      }

      setSubmittedRecord({
        track: payload.track ?? track,
        name: payload.name ?? trimmedName,
        institution: payload.institution ?? trimmedInstitution,
        referenceId: payload.referenceId,
      });
    } catch {
      setError('Network error while submitting your inquiry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setName('');
    setInstitution('');
    setEmail('');
    setDoiOrUrl('');
    setNotes('');
    setError('');
    setSubmittedRecord(null);
  };

  return (
    <div
      className="drawer-backdrop-animate fixed inset-0 z-50 flex justify-end bg-[var(--ink)]/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="collab-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer-panel-animate relative w-full max-w-xl h-full bg-[var(--cream)] text-[var(--ink)] border-l border-[var(--accent-gold)]/45 overflow-y-auto shadow-sm flex flex-col sm:rounded-l-[20px]">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[var(--ink)]/12 bg-[var(--cream)] px-6 sm:px-8 py-4">
          <p className="text-xs font-mono text-[var(--green-700)]">
            Hydrova · Farm Onboarding &amp; Research
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inquiry drawer"
            className="squircle-btn p-2 text-[var(--green-700)] hover:bg-[var(--green-700)]/10 hover:text-[var(--ink)] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="popup-item-animate p-6 sm:p-8 flex-1" style={{ animationDelay: '70ms' }}>
          {submittedRecord ? (
            <div className="hover-pop-box squircle-card border border-[var(--accent-gold)]/55 bg-[var(--cream)] p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-[var(--green-700)]">
                <CheckCircle2 className="w-5 h-5 text-[var(--accent-gold)]" aria-hidden="true" />
                <span className="font-mono text-xs uppercase tracking-wider">
                  Inquiry Recorded · {submittedRecord.referenceId}
                </span>
              </div>
              <h3 className="font-serif text-2xl text-[var(--ink)]">
                Thank you, {submittedRecord.name}
              </h3>
              <p className="text-sm text-[var(--green-900)] leading-relaxed">
                Your <span className="font-medium text-[var(--ink)]">{submittedRecord.track}</span>{' '}
                request from <span className="font-medium text-[var(--ink)]">{submittedRecord.institution}</span>{' '}
                has been logged for review by the Hydrova engineering team.
              </p>
              <div className="pt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="squircle-btn border border-[var(--ink)]/18 bg-[var(--cream)] px-4 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--green-700)]/10 cursor-pointer"
                >
                  Submit another inquiry
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="squircle-btn bg-[var(--green-900)] text-[var(--cream)] border border-[var(--accent-gold)] hover:bg-[var(--green-600)] px-4 py-2 text-xs font-medium cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <>
              <h2
                id="collab-drawer-title"
                className="font-serif text-2xl sm:text-3xl text-[var(--ink)] leading-snug"
              >
                {track === 'Farm AI Deployment & Onboarding'
                  ? 'Deploy Hydrova AI on your hydroponics farm'
                  : 'Propose research collaboration or submit literature'}
              </h2>
              <p className="mt-2.5 text-sm text-[var(--green-900)] leading-relaxed">
                {track === 'Farm AI Deployment & Onboarding'
                  ? 'Share your facility size, growing zones, and current dosing or probe setup so our engineering team can prepare your deployment plan.'
                  : 'We welcome dialogue with aquaculture scientists, agronomists, environmental engineers, universities, and open-data researchers.'}
              </p>

              <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
                <div>
                  <span className="block text-xs font-mono uppercase tracking-wider text-[var(--green-700)] mb-2">
                    Collaboration Track
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {TRACKS.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTrack(t)}
                        className={`text-left squircle-btn border px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                          track === t
                            ? 'bg-[var(--green-900)] text-[var(--cream)] border-[var(--accent-gold)]'
                            : 'bg-[var(--cream)] text-[var(--green-900)] border-[var(--ink)]/15 hover:text-[var(--ink)]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="collab-name"
                      className="block text-xs font-medium text-[var(--ink)] mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="collab-name"
                      type="text"
                      maxLength={120}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Dr. Elena Vance"
                      className="w-full squircle-btn border border-[var(--ink)]/18 bg-[var(--cream)] px-3 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]/40"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="collab-email"
                      className="block text-xs font-medium text-[var(--ink)] mb-1.5"
                    >
                      Institutional Email
                    </label>
                    <input
                      id="collab-email"
                      type="email"
                      maxLength={254}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="researcher@university.edu"
                      className="w-full squircle-btn border border-[var(--ink)]/18 bg-[var(--cream)] px-3 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]/40"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="collab-org"
                      className="block text-xs font-medium text-[var(--ink)] mb-1.5"
                    >
                      University, Lab, or Organization
                    </label>
                    <input
                      id="collab-org"
                      type="text"
                      maxLength={160}
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      placeholder="Department of Biosystems Engineering"
                      className="w-full squircle-btn border border-[var(--ink)]/18 bg-[var(--cream)] px-3 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]/40"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="collab-discipline"
                      className="block text-xs font-medium text-[var(--ink)] mb-1.5"
                    >
                      Primary Discipline
                    </label>
                    <select
                      id="collab-discipline"
                      value={discipline}
                      onChange={(e) => setDiscipline(e.target.value)}
                      className="w-full squircle-btn border border-[var(--ink)]/18 bg-[var(--cream)] px-3 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]/40"
                    >
                      <option>Aquaponics &amp; Biological Systems</option>
                      <option>Water &amp; Environmental Engineering</option>
                      <option>AI &amp; Autonomous Agriculture</option>
                      <option>Aquaculture &amp; Fish Intelligence</option>
                      <option>Crop Science &amp; Yield Optimisation</option>
                      <option>Sustainability &amp; Farm Economics</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="collab-doi"
                    className="block text-xs font-medium text-[var(--ink)] mb-1.5"
                  >
                    DOI, Preprint, or Repository Link (Optional)
                  </label>
                  <input
                    id="collab-doi"
                    type="url"
                    maxLength={500}
                    value={doiOrUrl}
                    onChange={(e) => setDoiOrUrl(e.target.value)}
                    placeholder="https://doi.org/10.xxxx/..."
                    className="w-full squircle-btn border border-[var(--ink)]/18 bg-[var(--cream)] px-3 py-2.5 text-sm font-mono text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]/40"
                  />
                </div>

                <div>
                  <label
                    htmlFor="collab-notes"
                    className="block text-xs font-medium text-[var(--ink)] mb-1.5"
                  >
                    {track === 'Paper or Dataset Submission'
                      ? 'Publication Summary & Key Findings'
                      : 'Research Scope & Proposed Objectives'}
                  </label>
                  <textarea
                    id="collab-notes"
                    rows={4}
                    maxLength={4000}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Describe study conditions, species/configuration focus, or collaborative trial parameters..."
                    className="w-full squircle-btn border border-[var(--ink)]/18 bg-[var(--cream)] px-3 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]/40"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-[var(--ink)] border-l-2 border-[var(--accent-gold)] pl-2.5">
                    {error}
                  </p>
                )}

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={isSubmitting}
                    className="squircle-btn border border-[var(--ink)]/15 px-4 py-2.5 text-xs font-medium text-[var(--green-900)] hover:text-[var(--ink)] disabled:opacity-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="squircle-btn bg-[var(--green-900)] text-[var(--cream)] border border-[var(--accent-gold)] hover:bg-[var(--green-600)] disabled:opacity-60 px-5 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit inquiry'}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
