import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckSquare } from 'lucide-react';

interface HowToPageProps {
  onBackHome: () => void;
  onRequestOnboarding: () => void;
}

interface SetupPhase {
  id: string;
  step: string;
  title: string;
  duration: string;
  purpose: string;
  prerequisites: string[];
  slots: {
    heading: string;
    detail: string;
  }[];
  verification: string;
}

const SETUP_PHASES: SetupPhase[] = [
  {
    id: 'readiness',
    step: '01',
    title: 'Check Your Gear',
    duration: 'Step 01',
    purpose: 'Make sure your pumps, water probes, and power are ready to go.',
    prerequisites: [
      'Hydrova Edge Box + 24V power',
      'Your water probes (pH, EC, oxygen, temp)',
      'Your dosing pumps or nutrient valves',
      'Local Wi-Fi or Ethernet near the control panel',
    ],
    slots: [
      {
        heading: 'Map Your Zones',
        detail: 'List tank sizes and growing areas so Hydrova knows your layout.',
      },
      {
        heading: 'Hardware Specs Slot',
        detail: 'Reserved for exact supported pumps, relays, and wiring guides.',
      },
    ],
    verification: 'Gear is staged and every farm zone is named.',
  },
  {
    id: 'placement',
    step: '02',
    title: 'Place Probes & Cameras',
    duration: 'Step 02',
    purpose: 'Drop probes where water mixes cleanly and mount cameras above your trays.',
    prerequisites: [
      'Main sump or bypass flow loop',
      'Overhead bracket above a clear crop section',
    ],
    slots: [
      {
        heading: 'Water Probes',
        detail: 'Reserved for exact sump depth, flow spacing, and clean-zone tips.',
      },
      {
        heading: 'Leaf Cameras',
        detail: 'Reserved for mounting height, angle, and glare-free lighting tips.',
      },
    ],
    verification: 'Probes sit cleanly in steady water and cameras see the canopy clearly.',
  },
  {
    id: 'wiring',
    step: '03',
    title: 'Plug Into Hydrova',
    duration: 'Step 03',
    purpose: 'Hook your sensors and pump relays right into the Hydrova box.',
    prerequisites: [
      'Breakers switched off safely before wiring',
      'Labeled cables for each tank and pump',
    ],
    slots: [
      {
        heading: 'Sensor Inputs',
        detail: 'Reserved for pin-by-pin sensor terminal wiring.',
      },
      {
        heading: 'Pump & Backup Relays',
        detail: 'Reserved for relay hookups and offline hardware backup switches.',
      },
    ],
    verification: 'Live sensor numbers show up and manual test switches respond.',
  },
  {
    id: 'calibration',
    step: '04',
    title: 'Calibrate & Pick Crop Targets',
    duration: 'Step 04',
    purpose: 'Quickly sync your probes and pick what you are growing.',
    prerequisites: [
      'Standard pH & EC calibration packets',
      'Your crop type (lettuce, herbs, fruiting crops)',
    ],
    slots: [
      {
        heading: 'Quick Probe Sync',
        detail: 'Reserved for two-minute buffer calibration walkthrough.',
      },
      {
        heading: 'Safe Dose Limits',
        detail: 'Reserved for setting your target ranges and max pump limits.',
      },
    ],
    verification: 'Probes match test buffers and safe guardrails are locked in.',
  },
  {
    id: 'handover',
    step: '05',
    title: 'Test & Go Autonomous',
    duration: 'Step 05',
    purpose: 'Run a quick safety test, then flip Hydrova onto full autopilot.',
    prerequisites: [
      'Phone/email set for backup alerts',
      '24-hour shadow check complete',
    ],
    slots: [
      {
        heading: 'Offline Backup Check',
        detail: 'Reserved for unplug-and-verify safety switch testing.',
      },
      {
        heading: 'Flip to Autopilot',
        detail: 'Reserved for final handover checklist into live 24/7 AI control.',
      },
    ],
    verification: 'Farm is running on autopilot with local safety backups active.',
  },
];

export function HowToPage({ onBackHome, onRequestOnboarding }: HowToPageProps) {
  const [activePhaseId, setActivePhaseId] = useState<string>(SETUP_PHASES[0].id);

  const activePhase =
    SETUP_PHASES.find((p) => p.id === activePhaseId) ?? SETUP_PHASES[0];

  return (
    <div className="bg-[#f7f5ef] text-[#13231a]">
      {/* Page Hero Band */}
      <section
        data-nav-surface="dark"
        className="bg-[#0d2017] text-[#f7f5ef] pt-28 pb-16 lg:pt-32 lg:pb-20 border-b border-[#a5bcae]/15"
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-10">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-xs font-mono text-[#a5bcae] hover:text-[#f7f5ef] transition-colors mb-8 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to main site</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#a5bcae] mb-3">
                Setup Blueprint
              </p>
              <h1 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight leading-[1.1] text-[#f7f5ef]">
                How to get Hydrova running on your farm.
              </h1>
              <p className="mt-4 text-base text-[#cddbd2] leading-relaxed max-w-2xl">
                Five simple stages—from plugging in your probes to flipping on full 24/7 autopilot.
              </p>
            </div>
            <div className="lg:col-span-4 lg:flex lg:justify-end">
              <button
                type="button"
                onClick={onRequestOnboarding}
                className="inline-flex items-center gap-2 squircle-btn bg-[#f7f5ef] px-5 py-3 text-xs sm:text-sm font-semibold text-[#0d2017] hover:bg-[#efeae0] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Request guided setup</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Structured 5-Phase Guide Body */}
      <section data-nav-surface="light" className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 sm:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Phase Selector Rail */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-2.5">
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#466151] mb-3">
                Setup Structure · 5 Phases
              </p>
              {SETUP_PHASES.map((phase) => {
                const selected = phase.id === activePhase.id;
                return (
                  <button
                    key={phase.id}
                    type="button"
                    onClick={() => setActivePhaseId(phase.id)}
                    className={`w-full text-left squircle-inner px-4 py-3.5 border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#0d2017] text-[#f7f5ef] border-[#0d2017]'
                        : 'bg-[#fcfbf7] text-[#13231a] border-[#13231a]/12 hover:bg-[#efeae0]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                      <span
                        className={`tabular-nums ${
                          selected ? 'text-[#a5bcae]' : 'text-[#466151]'
                        }`}
                      >
                        Phase {phase.step}
                      </span>
                      <span className={selected ? 'text-[#a5bcae]' : 'text-[#596c60]'}>
                        {phase.duration}
                      </span>
                    </div>
                    <p className="font-serif text-base leading-snug">{phase.title}</p>
                  </button>
                );
              })}
            </aside>

            {/* Right Active Phase Blueprint */}
            <div className="lg:col-span-8 space-y-6">
              <div className="squircle-card border border-[#13231a]/12 bg-[#fcfbf7] p-6 sm:p-10">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#466151] mb-3">
                  <span className="tabular-nums">PHASE {activePhase.step} OF 05</span>
                  <span>{activePhase.duration}</span>
                </div>

                <h2 className="font-serif text-2xl sm:text-3xl text-[#13231a]">
                  {activePhase.title}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#35473c] leading-relaxed">
                  {activePhase.purpose}
                </p>

                {/* Prerequisites Checklist */}
                <div className="mt-8 squircle-inner border border-[#13231a]/10 bg-[#f7f5ef] p-5 sm:p-6">
                  <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#466151] mb-3">
                    Required Components &amp; Inputs
                  </p>
                  <ul className="space-y-2.5 text-sm text-[#35473c]">
                    {activePhase.prerequisites.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckSquare
                          className="w-4 h-4 text-[#234e37] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Modular Documentation Slots */}
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activePhase.slots.map((slot) => (
                    <div
                      key={slot.heading}
                      className="squircle-inner border border-[#13231a]/12 bg-[#fcfbf7] p-5"
                    >
                      <p className="text-xs font-mono uppercase tracking-wider text-[#234e37] mb-2">
                        {slot.heading}
                      </p>
                      <p className="text-sm text-[#35473c] leading-relaxed">
                        {slot.detail}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Stage Verification Gate */}
                <div className="mt-6 border-t border-[#13231a]/10 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-mono uppercase tracking-wider text-[#466151]">
                      Phase Completion Gate
                    </p>
                    <p className="text-sm text-[#13231a] mt-1">
                      {activePhase.verification}
                    </p>
                  </div>

                  {Number(activePhase.step) < SETUP_PHASES.length && (
                    <button
                      type="button"
                      onClick={() =>
                        setActivePhaseId(
                          SETUP_PHASES[Number(activePhase.step)].id
                        )
                      }
                      className="inline-flex items-center gap-2 squircle-btn bg-[#13231a] px-4 py-2.5 text-xs font-semibold text-[#f7f5ef] hover:bg-[#234e37] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Next phase</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
