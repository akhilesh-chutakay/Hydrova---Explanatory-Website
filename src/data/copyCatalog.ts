export type VibeKey = 'genz' | 'genalpha' | 'millennial' | 'standard';
export type LangKey = 'en' | 'hi' | 'es' | 'fr' | 'de' | 'ja';

export interface HeroStageCopy {
  kicker: string;
  headline: string;
  description: string;
  aiHelp: string;
}

export interface SiteCopy {
  nav: {
    overview: string;
    whatItRuns: string;
    pricing: string;
    howTo: string;
    deployCta: string;
  };
  heroLinks: {
    whatItRuns: string;
    pricing: string;
    howTo: string;
    scrollPrompt: string;
    pushPrompt: string;
    enteringPrompt: string;
  };
  heroStages: HeroStageCopy[];
  panels: {
    labels: [string, string, string, string];
    panel1: {
      kicker: string;
      headline: string;
      subtitle: string;
      tasks: { code: string; title: string; detail: string; aiNote: string }[];
    };
    panel2: {
      kicker: string;
      headline: string;
      cta: string;
      moments: { time: string; title: string; summary: string }[];
    };
    panel3: {
      kicker: string;
      headline: string;
      subtitle: string;
      primaryCta: string;
      secondaryCta: string;
      specs: { label: string; value: string; note: string }[];
    };
    panel4: {
      kicker: string;
      headline: string;
      yearlyLabel: string;
      monthlyLabel: string;
      popularLabel: string;
      perMonth: string;
      customUnit: string;
      scrollHint: string;
      keepPushingHint: string;
      tiers: {
        name: string;
        tagline: string;
        cta: string;
        features: [string, string, string];
      }[];
    };
  };
}

const EN_VIBES: Record<VibeKey, SiteCopy> = {
  genz: {
    nav: {
      overview: 'Overview',
      whatItRuns: 'What it runs',
      pricing: 'Pricing',
      howTo: 'How to',
      deployCta: 'Deploy AI',
    },
    heroLinks: {
      whatItRuns: 'What it runs',
      pricing: 'Pricing',
      howTo: 'How to set up',
      scrollPrompt: 'Scroll down to see what Hydrova runs',
      pushPrompt: 'Keep pushing down to unlock the farm stack',
      enteringPrompt: 'Dropping into the farm stack...',
    },
    heroStages: [
      {
        kicker: 'Hydrova AI',
        headline: 'Your farm runs itself. Lowkey magic.',
        description:
          'No 3 a.m. alarms. No guessing pH. Hydrova runs your whole hydroponics farm on autopilot 24/7.',
        aiHelp: 'AI: Balances water, nutrients, pumps & leaf checks live.',
      },
      {
        kicker: '01 · Water & Flow',
        headline: 'Smart water flow. Way lower power bills.',
        description:
          'Pumps speed up when plants drink more and chill at night—saving electricity with zero dead zones.',
        aiHelp: 'AI: Tunes pump power live so you never over-pump.',
      },
      {
        kicker: '02 · Bio & Nutrients',
        headline: 'Zero-guesswork nutrient mixing. No cap.',
        description:
          'Ditch manual scoops and messy charts. Hydrova feeds the exact mix your tanks crave, every hour.',
        aiHelp: 'AI: Reads live uptake and oxygen before every dose.',
      },
      {
        kicker: '03 · Leaf Vision',
        headline: 'Spot stressed leaves days before you see them.',
        description:
          'Overhead cams watch every tray and tell you the exact day each zone is ready to harvest.',
        aiHelp: 'AI: Catches early leaf stress & calls harvest windows.',
      },
      {
        kicker: '04 · Root Zone',
        headline: 'Happy roots. Bigger harvests.',
        description:
          'pH and nutrients stay locked in the sweet spot so crops grow fast without hand testing.',
        aiHelp: 'AI: Micro-adjusts pH & minerals with zero wild swings.',
      },
      {
        kicker: '05 · Water Chemistry',
        headline: 'Stops water crashes before they ruin a batch.',
        description:
          'Spots weird ammonia or oxygen dips hours ahead so your crop never stalls out overnight.',
        aiHelp: 'AI: Predicts chemistry drift hours before a crash.',
      },
      {
        kicker: '06 · Offline Safe',
        headline: 'Wi-Fi dies? Your farm stays chill.',
        description:
          'Runs right on-site with hardware backups that verify sensors and protect life support offline.',
        aiHelp: 'AI: Catches glitchy probes & runs safe backups locally.',
      },
    ],
    panels: {
      labels: ['01 · What It Runs', '02 · Day to Night', '03 · Plug & Grow', '04 · Pricing'],
      panel1: {
        kicker: '01 · What Hydrova Does',
        headline: 'You grow. Hydrova handles the rest.',
        subtitle:
          'Stop babysitting tanks and second-guessing mixes. Let AI handle the daily grind automatically.',
        tasks: [
          {
            code: '01',
            title: 'Balances pH & Food',
            detail: 'Auto-doses nutrients so crops eat clean with zero root burn.',
            aiNote: 'AI: Micro-doses smoothly—no guessing.',
          },
          {
            code: '02',
            title: 'Watches Every Leaf',
            detail: 'Cameras spot early stress days early and nail harvest timing.',
            aiNote: 'AI: Catches color shifts humans miss.',
          },
          {
            code: '03',
            title: 'Runs Pumps & Air',
            detail: 'Adjusts flow and oxygen live so you stop wasting electricity.',
            aiNote: 'AI: Works hard by day, chills at night.',
          },
          {
            code: '04',
            title: 'Has Your Back 24/7',
            detail: 'Spots lying probes and flips backup switches on even offline.',
            aiNote: 'AI: Safety backups run locally on-site.',
          },
        ],
      },
      panel2: {
        kicker: '02 · Day to Night',
        headline: 'What running a farm feels like with AI.',
        cta: 'See setup guide',
        moments: [
          {
            time: '07:00 AM',
            title: 'Coffee first, not probes.',
            summary:
              'Skip clipboard checks. Wake up to steady pH, dialed-in nutrients, and clean green trays.',
          },
          {
            time: '02:00 PM',
            title: 'Zero afternoon panic.',
            summary:
              'Heat spikes? Hydrova boosts flow, airflow, and dosing before leaves ever droop.',
          },
          {
            time: '03:00 AM',
            title: 'Actually asleep.',
            summary:
              'If a pump stalls or a sensor drifts overnight, local backups kick in immediately.',
          },
        ],
      },
      panel3: {
        kicker: '03 · Plug & Grow',
        headline: 'Keep your gear. Just plug Hydrova in.',
        subtitle:
          'No tearing out tanks or buying pricey proprietary racks. Hook up what you have and go autonomous.',
        primaryCta: 'See pricing',
        secondaryCta: 'Open setup guide',
        specs: [
          {
            label: 'Your Pumps & Valves',
            value: 'Standard 24V & Modbus',
            note: 'Plugs right into your current dosing skids and pumps.',
          },
          {
            label: 'Your Water Probes',
            value: 'pH · EC · O2 · Temp',
            note: 'Works with industrial probes already in your tank.',
          },
          {
            label: 'Runs Offline',
            value: 'Local Farm Box',
            note: 'Zero cloud lock—keeps running even without internet.',
          },
          {
            label: 'Fast Setup',
            value: '5-Step Rollout',
            note: 'Wire, calibrate, test failsafes, flip on autopilot.',
          },
        ],
      },
      panel4: {
        kicker: '04 · Pricing',
        headline: 'Simple pricing that pays for itself.',
        yearlyLabel: 'Yearly (-15%)',
        monthlyLabel: 'Monthly',
        popularLabel: 'Most Popular',
        perMonth: '/ mo',
        customUnit: 'Custom quote',
        scrollHint: 'Scroll down for sitemap',
        keepPushingHint: 'Keep scrolling to exit pricing',
        tiers: [
          {
            name: 'Starter Zone',
            tagline: 'For test greenhouses or one growing loop.',
            cta: 'Start Starter Zone',
            features: [
              'Up to 2 zones (5,000 sq ft)',
              'Auto pH, food, pumps & oxygen',
              'Local offline safety backups',
            ],
          },
          {
            name: 'Full Farm',
            tagline: 'Total autopilot for commercial farms.',
            cta: 'Start Full Farm',
            features: [
              'Up to 12 zones (35,000 sq ft)',
              'Everything in Starter + leaf cams',
              'Harvest forecasts & instant alerts',
            ],
          },
          {
            name: 'Multi-Farm',
            tagline: 'Built for multi-site operations.',
            cta: 'Talk to our team',
            features: [
              'Unlimited zones & greenhouses',
              'Custom hardware & ERP links',
              'Dedicated engineer onboarding',
            ],
          },
        ],
      },
    },
  },

  genalpha: {
    nav: {
      overview: 'Main Hub',
      whatItRuns: 'Auto Stack',
      pricing: 'Pricing',
      howTo: 'Setup',
      deployCta: 'Launch AI',
    },
    heroLinks: {
      whatItRuns: 'See Auto Stack',
      pricing: 'Pricing',
      howTo: 'Setup Blueprint',
      scrollPrompt: 'Scroll down to unlock farm autopilot',
      pushPrompt: 'Push down to break into the main stack',
      enteringPrompt: 'Locking in farm autopilot...',
    },
    heroStages: [
      {
        kicker: 'Hydrova Core AI',
        headline: 'Pure farm aura. Zero babysitting.',
        description:
          'No manual testing, no 3 a.m. crisis mode. Hydrova speed-runs your entire hydroponics loop on autopilot.',
        aiHelp: 'AI: Locks in pH, water flow, nutrients & leaf scans live.',
      },
      {
        kicker: '01 · Water Flow',
        headline: 'Max circulation. Tiny power bill.',
        description:
          'Pumps lock in dynamically when crops drink heavy and power-save overnight automatically.',
        aiHelp: 'AI: Auto-tunes pump speed so zero watts go to waste.',
      },
      {
        kicker: '02 · Nutrient Feed',
        headline: 'Zero guesswork dosing. Pure precision.',
        description:
          'Forget measuring cups. Hydrova drops the exact nutrient mix your tanks want every single hour.',
        aiHelp: 'AI: Checks uptake & oxygen before every micro-dose.',
      },
      {
        kicker: '03 · Leaf Vision',
        headline: 'Cams spot leaf stress before it spawns.',
        description:
          'Overhead AI cameras scan every tray 24/7 and ping you the prime day to harvest.',
        aiHelp: 'AI: Flags tiny leaf glitches early & calls harvest day.',
      },
      {
        kicker: '04 · Root Buffs',
        headline: 'Unlocked root growth on repeat.',
        description:
          'pH and minerals stay locked dead center so roots level up faster without manual testing.',
        aiHelp: 'AI: Micro-balances root chemistry with zero spikes.',
      },
      {
        kicker: '05 · Tank Shield',
        headline: 'Blocks water crashes before they load.',
        description:
          'Spots ammonia or oxygen drops hours ahead so your crop batch never takes an L overnight.',
        aiHelp: 'AI: Forecasts tank drift hours before stress hits.',
      },
      {
        kicker: '06 · Offline Clutch',
        headline: 'Internet drops? Hardware clutches up.',
        description:
          'Edge box runs locally right inside your greenhouse with instant hardware backups if Wi-Fi cuts out.',
        aiHelp: 'AI: Verifies glitchy probes & triggers instant backups.',
      },
    ],
    panels: {
      labels: ['01 · Auto Stack', '02 · Daily Vibe', '03 · Plug & Play', '04 · Pricing'],
      panel1: {
        kicker: '01 · Auto Stack',
        headline: 'You grow crops. AI grinds the chores.',
        subtitle:
          'Zero tedious tank checks. Hydrova handles chemistry, water, cameras, and failsafes automatically.',
        tasks: [
          {
            code: '01',
            title: 'Auto pH & Food',
            detail: 'Precision nutrient drops keep roots fed with zero burn.',
            aiNote: 'AI: Smooth micro-dosing, zero overshoot.',
          },
          {
            code: '02',
            title: '24/7 Leaf Cams',
            detail: 'Spots stress before it spreads and predicts prime harvest.',
            aiNote: 'AI: Catches color shifts way before human eyes.',
          },
          {
            code: '03',
            title: 'Smart Flow & Air',
            detail: 'Matches water pumps and oxygen live to crop demand.',
            aiNote: 'AI: Max flow at peak sun, chill mode at night.',
          },
          {
            code: '04',
            title: 'Always-On Shield',
            detail: 'Catches bad probes and runs backup gear even offline.',
            aiNote: 'AI: Local farm hardware never clocks out.',
          },
        ],
      },
      panel2: {
        kicker: '02 · Daily Vibe',
        headline: 'Farm life when AI takes the wheel.',
        cta: 'See setup blueprint',
        moments: [
          {
            time: '07:00 AM',
            title: 'Skip the morning test sprint.',
            summary:
              'Walk in to locked-in pH, clean nutrient trays, and zero clipboard chores.',
          },
          {
            time: '02:00 PM',
            title: 'Heatwave? Unbothered.',
            summary:
              'Hydrova auto-boosts circulation, airflow, and feed balance before plants droop.',
          },
          {
            time: '03:00 AM',
            title: 'Deep sleep unlocked.',
            summary:
              'Overnight sensor glitch? Local hardware switches backups on in seconds.',
          },
        ],
      },
      panel3: {
        kicker: '03 · Plug & Play',
        headline: 'Keep your setup. Upgrade the brain.',
        subtitle:
          'Works with the pumps, relays, and sensors already running inside your hydroponic facility.',
        primaryCta: 'See pricing',
        secondaryCta: 'Open setup guide',
        specs: [
          {
            label: 'Pumps & Relays',
            value: 'Any 24V / Modbus Gear',
            note: 'Drops straight onto your existing dosing and pump panels.',
          },
          {
            label: 'Tank Probes',
            value: 'pH · EC · DO · Temp',
            note: 'Reads your current industrial sensors cleanly.',
          },
          {
            label: 'Offline Core',
            value: 'On-Site Edge Box',
            note: 'Never stops protecting crops if internet lags.',
          },
          {
            label: 'Rollout',
            value: '5-Step Setup',
            note: 'Connect, calibrate, verify backups, activate AI.',
          },
        ],
      },
      panel4: {
        kicker: '04 · Pricing',
        headline: 'Clean plans built to scale with you.',
        yearlyLabel: 'Yearly (-15%)',
        monthlyLabel: 'Monthly',
        popularLabel: 'Best Value',
        perMonth: '/ mo',
        customUnit: 'Custom quote',
        scrollHint: 'Scroll down for footer',
        keepPushingHint: 'Keep scrolling to exit pricing',
        tiers: [
          {
            name: 'Starter Zone',
            tagline: 'Great for test bays or one grow loop.',
            cta: 'Launch Starter',
            features: [
              'Up to 2 zones (5,000 sq ft)',
              'Auto pH, dosing, flow & oxygen',
              'Local offline hardware shield',
            ],
          },
          {
            name: 'Full Farm',
            tagline: 'Full AI autopilot for production farms.',
            cta: 'Launch Full Farm',
            features: [
              'Up to 12 zones (35,000 sq ft)',
              'Everything in Starter + leaf cams',
              'Harvest ETAs & instant phone pings',
            ],
          },
          {
            name: 'Multi-Farm',
            tagline: 'Custom fleet control across greenhouses.',
            cta: 'Talk to engineering',
            features: [
              'Unlimited growing zones',
              'Custom PLC & sensor integrations',
              'Dedicated setup engineering team',
            ],
          },
        ],
      },
    },
  },

  millennial: {
    nav: {
      overview: 'Overview',
      whatItRuns: 'Automation',
      pricing: 'Pricing',
      howTo: 'How to',
      deployCta: 'Get Started',
    },
    heroLinks: {
      whatItRuns: 'What it automates',
      pricing: 'Pricing',
      howTo: 'Setup guide',
      scrollPrompt: 'Scroll down to explore farm automation',
      pushPrompt: 'Keep scrolling to view full platform',
      enteringPrompt: 'Opening farm automation...',
    },
    heroStages: [
      {
        kicker: 'Hydrova Farm AI',
        headline: 'Finally, a farm that doesn’t run your life.',
        description:
          'No more constant probe checks or 3 a.m. alerts. Hydrova automates pH, nutrients, water, and crop monitoring 24/7.',
        aiHelp: 'AI: Handles dosing, pumps, climate & leaf checks around the clock.',
      },
      {
        kicker: '01 · Water & Energy',
        headline: 'Automated circulation with lower utility bills.',
        description:
          'Pumps adapt to actual plant demand throughout the day—cutting wasted energy while keeping roots oxygenated.',
        aiHelp: 'AI: Matches pump speed to live flow and crop uptake.',
      },
      {
        kicker: '02 · Precision Feeding',
        headline: 'Accurate nutrient mixing without spreadsheets.',
        description:
          'Hydrova meters nutrient batches from real-time uptake and dissolved oxygen instead of rigid timers.',
        aiHelp: 'AI: Calculates exact feed balance before every dose.',
      },
      {
        kicker: '03 · Crop Vision',
        headline: 'Catch leaf stress before it costs a harvest.',
        description:
          'Overhead cameras monitor canopy growth every hour, flag early stress, and help time buyer deliveries.',
        aiHelp: 'AI: Spots subtle foliar changes and forecasts harvest readiness.',
      },
      {
        kicker: '04 · Root Health',
        headline: 'Steady root-zone chemistry, minus the chore.',
        description:
          'pH, EC, and micronutrients stay consistently balanced right where roots absorb best—without daily hand testing.',
        aiHelp: 'AI: Gently doses buffers before nutrient lockout occurs.',
      },
      {
        kicker: '05 · Proactive Stability',
        headline: 'Early warnings hours before chemistry drifts.',
        description:
          'Continuous monitoring spots ammonia or oxygen dips early so crops never stall out overnight.',
        aiHelp: 'AI: Predicts water chemistry shifts hours ahead of stress.',
      },
      {
        kicker: '06 · Built-In Resilience',
        headline: 'Reliable local failsafes, even offline.',
        description:
          'Cross-checks probes for fouling while local edge hardware keeps backup pumps and oxygen safe without internet.',
        aiHelp: 'AI: Audits sensor reliability and triggers hardware backups locally.',
      },
    ],
    panels: {
      labels: ['01 · Automation', '02 · Your Day', '03 · Compatibility', '04 · Pricing'],
      panel1: {
        kicker: '01 · Automated Farm Tasks',
        headline: 'Less firefighting. More consistent harvests.',
        subtitle:
          'Hydrova takes over repetitive daily chemistry and monitoring chores across your hydroponic zones.',
        tasks: [
          {
            code: '01',
            title: 'Auto pH & Nutrients',
            detail: 'Keeps reservoirs balanced automatically without harsh swings.',
            aiNote: 'AI: Paces micro-dosing around tank mixing time.',
          },
          {
            code: '02',
            title: '24/7 Crop Cameras',
            detail: 'Monitors canopies continuously for stress and harvest readiness.',
            aiNote: 'AI: Spots tip-burn and chlorosis days earlier.',
          },
          {
            code: '03',
            title: 'Water & Oxygen Sync',
            detail: 'Dynamically adjusts pumps and aeration to match plant load.',
            aiNote: 'AI: Cuts off-peak pumping waste automatically.',
          },
          {
            code: '04',
            title: 'Offline Hardware Safety',
            detail: 'Validates sensors and runs local relays even if Wi-Fi drops.',
            aiNote: 'AI: Always-on safeguards right at the farm panel.',
          },
        ],
      },
      panel2: {
        kicker: '02 · Day to Night',
        headline: 'How Hydrova changes your daily routine.',
        cta: 'View setup guide',
        moments: [
          {
            time: '07:00 AM',
            title: 'Start your morning calm.',
            summary:
              'Check one clean summary over coffee instead of walking every tank with handheld meters.',
          },
          {
            time: '02:00 PM',
            title: 'Consistent through peak heat.',
            summary:
              'Circulation, airflow, and nutrient dosing rebalance automatically as greenhouse demand climbs.',
          },
          {
            time: '03:00 AM',
            title: 'Sleep through the night.',
            summary:
              'Built-in failsafes respond to pump stalls or probe drift instantly without waking you unnecessarily.',
          },
        ],
      },
      panel3: {
        kicker: '03 · Hardware Fit',
        headline: 'Works with the farm equipment you already own.',
        subtitle:
          'No rip-and-replace required. Connect your existing probes, pumps, and dosing manifolds cleanly.',
        primaryCta: 'View pricing',
        secondaryCta: 'Read setup steps',
        specs: [
          {
            label: 'Pumps & Relays',
            value: '24V & Modbus Compatible',
            note: 'Integrates cleanly with standard dosing skids and controls.',
          },
          {
            label: 'Water Sensors',
            value: 'pH · EC · DO · Temp',
            note: 'Reads industry-standard 4–20mA and digital transmitters.',
          },
          {
            label: 'Edge Gateway',
            value: 'Works Offline',
            note: 'Automation and safety rules continue running locally on-site.',
          },
          {
            label: 'Onboarding',
            value: '5 Clear Phases',
            note: 'Simple commissioning checklist from hardware check to launch.',
          },
        ],
      },
      panel4: {
        kicker: '04 · Pricing',
        headline: 'Straightforward pricing by growing footprint.',
        yearlyLabel: 'Annual (Save 15%)',
        monthlyLabel: 'Monthly',
        popularLabel: 'Most Popular',
        perMonth: '/ mo',
        customUnit: 'Custom annual plan',
        scrollHint: 'Scroll down for footer',
        keepPushingHint: 'Keep scrolling to exit pricing',
        tiers: [
          {
            name: 'Starter Zone',
            tagline: 'Ideal for pilot greenhouses or single loops.',
            cta: 'Choose Starter Zone',
            features: [
              'Up to 2 zones (5,000 sq ft)',
              'Automated pH, dosing, pumps & DO',
              'Local offline safety protection',
            ],
          },
          {
            name: 'Full Farm',
            tagline: 'End-to-end autonomy for working commercial farms.',
            cta: 'Choose Full Farm',
            features: [
              'Up to 12 zones (35,000 sq ft)',
              'Includes canopy vision & forecasts',
              'Smart alert routing & onboarding',
            ],
          },
          {
            name: 'Multi-Farm',
            tagline: 'Tailored automation for multi-facility growers.',
            cta: 'Contact our team',
            features: [
              'Unlimited zones & locations',
              'Custom PLC/SCADA & ERP links',
              'Dedicated engineering support',
            ],
          },
        ],
      },
    },
  },

  standard: {
    nav: {
      overview: 'Overview',
      whatItRuns: 'Automation',
      pricing: 'Pricing',
      howTo: 'How to',
      deployCta: 'Deploy AI',
    },
    heroLinks: {
      whatItRuns: 'Automation Stack',
      pricing: 'Pricing',
      howTo: 'Setup Guide',
      scrollPrompt: 'Scroll down to inspect automated farm systems',
      pushPrompt: 'Continue scrolling to open operations & pricing',
      enteringPrompt: 'Advancing to operations stack...',
    },
    heroStages: [
      {
        kicker: 'Hydrova Autonomous Farm OS',
        headline: 'Autonomous control for commercial hydroponics.',
        description:
          'Hydrova automates pH buffering, nutrient dosing, water circulation, canopy inspection, and safety interlocks 24 hours a day.',
        aiHelp: 'AI: Coordinates sensors, pumps, dosers, and cameras continuously.',
      },
      {
        kicker: '01 · Hydraulic Efficiency',
        headline: 'Self-tuning pumps with 98.5% closed-loop water reuse.',
        description:
          'Live sump and flow telemetry modulates circulation rates automatically to reduce electricity usage and prevent stagnant zones.',
        aiHelp: 'AI: Adjusts pump power continuously to match hydraulic demand.',
      },
      {
        kicker: '02 · Automated Dosing',
        headline: 'Precision nutrient delivery without manual mixing.',
        description:
          'Hydrova meters nutrient inputs using real-time consumption and oxygen feedback instead of rigid timer schedules.',
        aiHelp: 'AI: Tracks real-time uptake and oxygen margins before dosing.',
      },
      {
        kicker: '03 · Canopy Vision',
        headline: 'Automated plant health & harvest forecasting.',
        description:
          'Overhead computer vision monitors crop trays continuously to detect early foliar stress and schedule timely harvests.',
        aiHelp: 'AI: Identifies foliar anomalies early and projects harvest dates.',
      },
      {
        kicker: '04 · Root-Zone Control',
        headline: 'Balanced root nutrition without hand titration.',
        description:
          'Continuous pH, EC, and micronutrient dosing keeps dissolved nutrients stable around submerged roots across growth stages.',
        aiHelp: 'AI: Forecasts ion depletion and fires bounded micro-doses.',
      },
      {
        kicker: '05 · Chemical Stability',
        headline: 'Detect water-chemistry drift hours in advance.',
        description:
          'Predictive nutrient models monitor conversion and solids filtration rates to protect water clarity at peak biomass.',
        aiHelp: 'AI: Models nitrogen & chemistry kinetics ahead of drift.',
      },
      {
        kicker: '06 · Edge Failsafes',
        headline: 'Continuous protection even during network outages.',
        description:
          'Cross-probe validation flags sensor fouling while local edge hardware operates emergency aeration and valve interlocks offline.',
        aiHelp: 'AI: Verifies probe accuracy and executes local hardware failsafes.',
      },
    ],
    panels: {
      labels: ['01 · Operations', '02 · Daily Loop', '03 · Hardware', '04 · Pricing'],
      panel1: {
        kicker: '01 · Automated Farm Operations',
        headline: 'Every core hydroponics task, automated.',
        subtitle:
          'Consistent water chemistry, continuous crop monitoring, and deterministic safety across every growing zone.',
        tasks: [
          {
            code: '01',
            title: 'pH & Nutrient Dosing',
            detail: 'Maintains target EC and pH continuously without over-dosing.',
            aiNote: 'AI: Accounts for reservoir mixing lag.',
          },
          {
            code: '02',
            title: 'Canopy Computer Vision',
            detail: 'Inspects crops hourly for early stress and harvest readiness.',
            aiNote: 'AI: Flags tip-burn and chlorosis early.',
          },
          {
            code: '03',
            title: 'Pump & Oxygen Control',
            detail: 'Synchronizes flow rates and dissolved oxygen with demand.',
            aiNote: 'AI: Reduces off-peak parasitic energy use.',
          },
          {
            code: '04',
            title: 'Failsafes & Audit Logs',
            detail: 'Maintains offline interlocks and compiles batch records.',
            aiNote: 'AI: Protects facility life support locally.',
          },
        ],
      },
      panel2: {
        kicker: '02 · Continuous Operation',
        headline: 'Engineered reliability across the 24-hour cycle.',
        cta: 'View setup structure',
        moments: [
          {
            time: '07:00 AM',
            title: 'Verified morning readiness.',
            summary:
              'Automated telemetry logs confirm overnight pH, EC, and oxygenation stability before shift start.',
          },
          {
            time: '02:00 PM',
            title: 'Dynamic load balancing.',
            summary:
              'Pumping, climate louvers, and nutrient injection adapt seamlessly to peak solar transpiration.',
          },
          {
            time: '03:00 AM',
            title: 'Autonomous fault response.',
            summary:
              'Local hardware interlocks isolate drifting sensors and engage redundant oxygenation automatically.',
          },
        ],
      },
      panel3: {
        kicker: '03 · Hardware Integration',
        headline: 'Compatible with standard greenhouse infrastructure.',
        subtitle:
          'Connect Hydrova’s edge gateway directly to existing pumps, probes, relays, and PLC networks.',
        primaryCta: 'View pricing',
        secondaryCta: 'View setup blueprint',
        specs: [
          {
            label: 'Actuation Interface',
            value: 'Modbus · MQTT · 24V Relays',
            note: 'Interfaces with standard dosing skids and motor controllers.',
          },
          {
            label: 'Sensor Support',
            value: 'pH · EC · DO · ORP · Temp',
            note: 'Supports 4–20mA industrial probes and digital transmitters.',
          },
          {
            label: 'Local Execution',
            value: 'On-Premise Edge Gateway',
            note: 'Core control loops remain active during internet outages.',
          },
          {
            label: 'Commissioning',
            value: '5-Phase Setup Standard',
            note: 'Structured installation, calibration, and failsafe verification.',
          },
        ],
      },
      panel4: {
        kicker: '04 · Pricing',
        headline: 'Transparent licensing scaled by growing area.',
        yearlyLabel: 'Annual (Save 15%)',
        monthlyLabel: 'Monthly',
        popularLabel: 'Recommended',
        perMonth: '/ month',
        customUnit: 'Custom license',
        scrollHint: 'Scroll down for footer',
        keepPushingHint: 'Keep scrolling to exit pricing',
        tiers: [
          {
            name: 'Starter Zone',
            tagline: 'Designed for research bays and single nutrient loops.',
            cta: 'Deploy Starter Zone',
            features: [
              'Up to 2 zones (5,000 sq ft)',
              'Automated pH, EC, flow & DO control',
              'Local edge controller & failsafes',
            ],
          },
          {
            name: 'Full Farm',
            tagline: 'Complete autonomous operations for commercial facilities.',
            cta: 'Deploy Full Farm',
            features: [
              'Up to 12 zones (35,000 sq ft)',
              'Includes canopy vision & forecasting',
              'Automated compliance & alert routing',
            ],
          },
          {
            name: 'Multi-Farm',
            tagline: 'Enterprise deployment for multi-site operations.',
            cta: 'Contact engineering',
            features: [
              'Unlimited zones & greenhouses',
              'Custom PLC/SCADA & ERP drivers',
              'Dedicated control engineering SLA',
            ],
          },
        ],
      },
    },
  },
};

const OTHER_LANGS: Record<Exclude<LangKey, 'en'>, SiteCopy> = {
  es: {
    nav: {
      overview: 'Inicio',
      whatItRuns: 'Automatización',
      pricing: 'Precios',
      howTo: 'Cómo empezar',
      deployCta: 'Activar IA',
    },
    heroLinks: {
      whatItRuns: 'Qué controla',
      pricing: 'Precios',
      howTo: 'Guía de montaje',
      scrollPrompt: 'Desplázate hacia abajo para explorar Hydrova',
      pushPrompt: 'Sigue bajando para entrar a operaciones y precios',
      enteringPrompt: 'Entrando al panel completo...',
    },
    heroStages: [
      {
        kicker: 'Hydrova IA Autónoma',
        headline: 'Tu granja hidropónica funciona sola.',
        description:
          'Sin alarmas a las 3 a. m. Sin adivinar el pH. Hydrova gestiona toda tu granja en piloto automático 24/7.',
        aiHelp: 'IA: Equilibra agua, nutrientes, bombas y cultivos en tiempo real.',
      },
      {
        kicker: '01 · Agua y Flujo',
        headline: 'Flujo inteligente. Menos consumo eléctrico.',
        description:
          'Las bombas aceleran cuando las plantas beben más y descansan de noche, evitando zonas estancadas.',
        aiHelp: 'IA: Ajusta la potencia de bombeo según la demanda real.',
      },
      {
        kicker: '02 · Nutrientes',
        headline: 'Dosificación exacta sin mezclas manuales.',
        description:
          'Olvídate de tablas manuales. Hydrova aplica la mezcla exacta que necesitan tus tanques cada hora.',
        aiHelp: 'IA: Mide consumo y oxígeno antes de cada dosificación.',
      },
      {
        kicker: '03 · Visión de Cultivo',
        headline: 'Detecta estrés foliar días antes que el ojo humano.',
        description:
          'Cámaras aéreas revisan cada bandeja continuamente y calculan el día óptimo de cosecha.',
        aiHelp: 'IA: Alerta estrés temprano y predice fecha de corte.',
      },
      {
        kicker: '04 · Zona Radicular',
        headline: 'Raíces sanas y cosechas más uniformes.',
        description:
          'El pH y los minerales se mantienen estables en la zona ideal para máxima absorción radicular.',
        aiHelp: 'IA: Ajusta pH y nutrientes suavemente sin picos bruscos.',
      },
      {
        kicker: '05 · Química Estable',
        headline: 'Frena caídas de calidad del agua antes de ocurrir.',
        description:
          'Detecta desviaciones de oxígeno o amonio con horas de ventaja para proteger cada lote.',
        aiHelp: 'IA: Predice cambios químicos horas antes del estrés.',
      },
      {
        kicker: '06 · Respaldo Local',
        headline: '¿Sin internet? Tu granja sigue protegida.',
        description:
          'Opera localmente en el sitio con respaldos físicos que protegen sensores y bombas sin conexión.',
        aiHelp: 'IA: Verifica sondas y activa respaldos locales al instante.',
      },
    ],
    panels: {
      labels: ['01 · Qué controla', '02 · Día a noche', '03 · Conecta y crece', '04 · Precios'],
      panel1: {
        kicker: '01 · Qué hace Hydrova',
        headline: 'Tú cultivas. Hydrova se encarga del resto.',
        subtitle:
          'Deja de vigilar tanques todo el día. Nuestra IA ejecuta las tareas diarias de forma automática.',
        tasks: [
          {
            code: '01',
            title: 'Equilibra pH y Nutrientes',
            detail: 'Dosifica automáticamente sin quemar raíces ni desperdiciar mezcla.',
            aiNote: 'IA: Microdosificación suave y precisa.',
          },
          {
            code: '02',
            title: 'Vigila Cada Hoja',
            detail: 'Cámaras detectan estrés temprano y marcan el día de cosecha.',
            aiNote: 'IA: Identifica cambios sutiles antes de ser visibles.',
          },
          {
            code: '03',
            title: 'Controla Agua y Aire',
            detail: 'Regula bombas y oxígeno en vivo para ahorrar energía.',
            aiNote: 'IA: Acompaña el ritmo real del cultivo.',
          },
          {
            code: '04',
            title: 'Protección 24/7',
            detail: 'Detecta sondas defectuosas y activa respaldos aunque caiga el Wi-Fi.',
            aiNote: 'IA: Seguridad local directa en tu granja.',
          },
        ],
      },
      panel2: {
        kicker: '02 · Día a noche',
        headline: 'Cómo se siente gestionar tu granja con IA.',
        cta: 'Ver guía de montaje',
        moments: [
          {
            time: '07:00 AM',
            title: 'Café primero, no medidores.',
            summary: 'Despierta con pH estable, nutrientes listos y bandejas saludables.',
          },
          {
            time: '02:00 PM',
            title: 'Cero estrés por calor.',
            summary: 'Hydrova ajusta flujo, ventilación y dosis antes de que la planta decaiga.',
          },
          {
            time: '03:00 AM',
            title: 'Descanso real toda la noche.',
            summary: 'Ante cualquier fallo de bomba o sonda, los respaldos actúan de inmediato.',
          },
        ],
      },
      panel3: {
        kicker: '03 · Conecta y crece',
        headline: 'Conserva tu equipo. Solo conecta Hydrova.',
        subtitle:
          'Compatible con bombas, relés y sondas existentes en tu invernadero hidropónico.',
        primaryCta: 'Ver precios',
        secondaryCta: 'Abrir guía de montaje',
        specs: [
          {
            label: 'Bombas y Relés',
            value: '24V y Modbus estándar',
            note: 'Se conecta directo a tu panel hidráulico actual.',
          },
          {
            label: 'Sondas de Agua',
            value: 'pH · EC · O2 · Temp',
            note: 'Compatible con sensores industriales estándar.',
          },
          {
            label: 'Modo Local',
            value: 'Controlador Offline',
            note: 'Sigue operando aunque se corte internet.',
          },
          {
            label: 'Instalación',
            value: 'Guía en 5 pasos',
            note: 'Conectar, calibrar, probar y activar piloto automático.',
          },
        ],
      },
      panel4: {
        kicker: '04 · Precios',
        headline: 'Precios claros que se pagan solos.',
        yearlyLabel: 'Anual (-15%)',
        monthlyLabel: 'Mensual',
        popularLabel: 'Más Popular',
        perMonth: '/ mes',
        customUnit: 'Plan a medida',
        scrollHint: 'Baja para ver el mapa del sitio',
        keepPushingHint: 'Sigue bajando para salir de precios',
        tiers: [
          {
            name: 'Zona Piloto',
            tagline: 'Para invernaderos de prueba o un circuito.',
            cta: 'Elegir Zona Piloto',
            features: [
              'Hasta 2 zonas (450 m²)',
              'pH, nutrientes, bombeo y O2 automático',
              'Respaldos de seguridad offline',
            ],
          },
          {
            name: 'Granja Completa',
            tagline: 'Autonomía total para granjas comerciales.',
            cta: 'Elegir Granja Completa',
            features: [
              'Hasta 12 zonas (3,200 m²)',
              'Incluye visión foliar y pronósticos',
              'Alertas al instante y soporte guiado',
            ],
          },
          {
            name: 'Multi-Granja',
            tagline: 'Control centralizado para múltiples sedes.',
            cta: 'Hablar con ingeniería',
            features: [
              'Zonas e invernaderos ilimitados',
              'Integración PLC/ERP a medida',
              'Equipo de ingeniería dedicado',
            ],
          },
        ],
      },
    },
  },
  fr: {
    nav: {
      overview: 'Aperçu',
      whatItRuns: 'Automatisation',
      pricing: 'Tarifs',
      howTo: 'Installation',
      deployCta: 'Déployer l’IA',
    },
    heroLinks: {
      whatItRuns: 'Ce qu’elle gère',
      pricing: 'Tarifs',
      howTo: 'Guide d’installation',
      scrollPrompt: 'Faites défiler vers le bas pour explorer Hydrova',
      pushPrompt: 'Continuez à défiler pour ouvrir la plateforme',
      enteringPrompt: 'Ouverture de la plateforme...',
    },
    heroStages: [
      {
        kicker: 'Hydrova IA Autonome',
        headline: 'Votre ferme hydroponique tourne toute seule.',
        description:
          'Fini les alertes à 3 h du matin et les mesures manuelles de pH. Hydrova pilote toute la ferme 24/7.',
        aiHelp: 'IA : Équilibre eau, nutriments, pompes et cultures en direct.',
      },
      {
        kicker: '01 · Eau et Débit',
        headline: 'Débit intelligent. Facture d’énergie réduite.',
        description:
          'Les pompes s’adaptent automatiquement à la consommation des plantes tout en réduisant la charge nocturne.',
        aiHelp: 'IA : Ajuste la puissance des pompes en temps réel.',
      },
      {
        kicker: '02 · Nutriments',
        headline: 'Dosage exact sans mélange manuel.',
        description:
          'Hydrova ajuste chaque apport nutritif selon la consommation réelle et l’oxygène dissous.',
        aiHelp: 'IA : Mesure l’absorption avant chaque micro-dosage.',
      },
      {
        kicker: '03 · Vision Foliaire',
        headline: 'Repérez le stress avant qu’il soit visible.',
        description:
          'Des caméras analysent chaque bac en continu et estiment le jour idéal de récolte.',
        aiHelp: 'IA : Détecte le stress précoce et planifie la récolte.',
      },
      {
        kicker: '04 · Zone Racinaire',
        headline: 'Des racines saines, des récoltes régulières.',
        description:
          'Le pH et les minéraux restent stables autour des racines sans contrôles manuels quotidiens.',
        aiHelp: 'IA : Corrige le pH en douceur sans à-coups.',
      },
      {
        kicker: '05 · Équilibre Chimique',
        headline: 'Anticipez les dérives des heures à l’avance.',
        description:
          'Les modèles prédictifs repèrent toute baisse d’oxygène ou hausse d’azote avant tout blocage.',
        aiHelp: 'IA : Prévoit les dérives chimiques plusieurs heures avant.',
      },
      {
        kicker: '06 · Sécurité Locale',
        headline: 'Coupure Wi-Fi ? La ferme reste sereine.',
        description:
          'Le boîtier local vérifie les sondes et déclenche les sécurités matérielles même hors ligne.',
        aiHelp: 'IA : Audite les sondes et sécurise la ferme localement.',
      },
    ],
    panels: {
      labels: ['01 · Fonctions', '02 · Quotidien', '03 · Matériel', '04 · Tarifs'],
      panel1: {
        kicker: '01 · Ce que gère Hydrova',
        headline: 'Vous cultivez. Hydrova s’occupe du reste.',
        subtitle:
          'Moins de tâches répétitives au quotidien grâce à un pilotage autonome fiable.',
        tasks: [
          {
            code: '01',
            title: 'pH & Nutriments Auto',
            detail: 'Maintient la solution nutritive stable sans brûler les racines.',
            aiNote: 'IA : Micro-dosage précis selon la dilution.',
          },
          {
            code: '02',
            title: 'Suivi par Caméra',
            detail: 'Repère le stress foliaire tôt et estime la date de récolte.',
            aiNote: 'IA : Voit les variations subtiles avant l’œil humain.',
          },
          {
            code: '03',
            title: 'Pompes & Oxygène',
            detail: 'Adapte circulation et aération aux besoins réels des cultures.',
            aiNote: 'IA : Réduit la consommation électrique hors pointe.',
          },
          {
            code: '04',
            title: 'Sécurité 24/7',
            detail: 'Isole les sondes défaillantes et bascule en secours local.',
            aiNote: 'IA : Protection matérielle active hors ligne.',
          },
        ],
      },
      panel2: {
        kicker: '02 · Quotidien',
        headline: 'Votre journée avec une ferme pilotée par IA.',
        cta: 'Voir le guide d’installation',
        moments: [
          {
            time: '07:00 AM',
            title: 'Un café avant les mesures.',
            summary: 'Retrouvez un pH stable et des bacs équilibrés dès l’ouverture.',
          },
          {
            time: '02:00 PM',
            title: 'Sérénité en pleine chaleur.',
            summary: 'Débit, aération et apports s’ajustent avant que le feuillage ne fatigue.',
          },
          {
            time: '03:00 AM',
            title: 'Nuits vraiment tranquilles.',
            summary: 'Les sécurités locales réagissent immédiatement en cas de dérive.',
          },
        ],
      },
      panel3: {
        kicker: '03 · Matériel',
        headline: 'Gardez votre équipement. Branchez Hydrova.',
        subtitle:
          'Compatible avec vos pompes, sondes et coffrets de dosage existants.',
        primaryCta: 'Voir les tarifs',
        secondaryCta: 'Ouvrir le guide',
        specs: [
          {
            label: 'Pompes & Relais',
            value: 'Standard 24V & Modbus',
            note: 'Connexion directe sur vos doseurs actuels.',
          },
          {
            label: 'Sondes d’eau',
            value: 'pH · EC · O2 · Temp',
            note: 'Compatible avec les capteurs industriels courants.',
          },
          {
            label: 'Boîtier Local',
            value: 'Fonctionne hors ligne',
            note: 'Pilotage autonome maintenu sans internet.',
          },
          {
            label: 'Mise en route',
            value: 'Guide en 5 étapes',
            note: 'Câblage, calibration, tests et mode autonome.',
          },
        ],
      },
      panel4: {
        kicker: '04 · Tarifs',
        headline: 'Des tarifs simples adaptés à votre surface.',
        yearlyLabel: 'Annuel (-15%)',
        monthlyLabel: 'Mensuel',
        popularLabel: 'Populaire',
        perMonth: '/ mois',
        customUnit: 'Sur devis',
        scrollHint: 'Défilez pour le pied de page',
        keepPushingHint: 'Continuez à défiler pour quitter les tarifs',
        tiers: [
          {
            name: 'Zone Pilote',
            tagline: 'Pour serres d’essai ou boucle unique.',
            cta: 'Choisir Zone Pilote',
            features: [
              'Jusqu’à 2 zones (450 m²)',
              'pH, nutriments, pompes et O2 auto',
              'Sécurités locales hors ligne',
            ],
          },
          {
            name: 'Ferme Complète',
            tagline: 'Autonomie intégrale pour fermes actives.',
            cta: 'Choisir Ferme Complète',
            features: [
              'Jusqu’à 12 zones (3 200 m²)',
              'Vision foliaire & prévisions incluses',
              'Alertes instantanées & onboarding',
            ],
          },
          {
            name: 'Multi-Fermes',
            tagline: 'Architecture sur mesure multi-sites.',
            cta: 'Contacter l’équipe',
            features: [
              'Zones illimitées',
              'Pilotes PLC / ERP personnalisés',
              'Accompagnement ingénierie dédié',
            ],
          },
        ],
      },
    },
  },
  de: {
    nav: {
      overview: 'Übersicht',
      whatItRuns: 'Automatisierung',
      pricing: 'Preise',
      howTo: 'Einrichtung',
      deployCta: 'KI starten',
    },
    heroLinks: {
      whatItRuns: 'Was die KI steuert',
      pricing: 'Preise',
      howTo: 'Einrichtungsguide',
      scrollPrompt: 'Nach unten scrollen, um Hydrova zu entdecken',
      pushPrompt: 'Weiter nach unten drücken für volle Übersicht',
      enteringPrompt: 'Öffne Plattform-Übersicht...',
    },
    heroStages: [
      {
        kicker: 'Hydrova Autonome Farm-KI',
        headline: 'Deine Hydroponik-Farm läuft einfach selbst.',
        description:
          'Keine 3-Uhr-Alarme. Kein pH-Raten. Hydrova steuert deine komplette Farm rund um die Uhr automatisch.',
        aiHelp: 'KI: Regelt Wasser, Nährstoffe, Pumpen & Pflanzenblick live.',
      },
      {
        kicker: '01 · Wasserfluss',
        headline: 'Smarte Zirkulation. Niedrigere Stromkosten.',
        description:
          'Pumpen passen sich automatisch dem Pflanzenbedarf an und sparen nachts spürbar Energie.',
        aiHelp: 'KI: Steuert Pumpenleistung exakt nach Echtzeitbedarf.',
      },
      {
        kicker: '02 · Nährstoffe',
        headline: 'Exakte Nährstoffdosierung ohne Raten.',
        description:
          'Hydrova dosiert Nährstoffe nach realer Aufnahme und Sauerstoffwerten statt starrer Zeitschaltuhren.',
        aiHelp: 'KI: Prüft Aufnahme und Sauerstoff vor jeder Dosierung.',
      },
      {
        kicker: '03 · Blatt-Vision',
        headline: 'Erkennt Blattstress Tage früher als das Auge.',
        description:
          'Kameras überwachen jede Kulturfläche laufend und nennen den optimalen Erntezeitpunkt.',
        aiHelp: 'KI: Meldet frühen Blattstress und plant Erntefenster.',
      },
      {
        kicker: '04 · Wurzelzone',
        headline: 'Gesunde Wurzeln ohne tägliches Messen.',
        description:
          'pH-Wert und Mineralien bleiben stabil im optimalen Aufnahmebereich deiner Pflanzen.',
        aiHelp: 'KI: Dosiert sanft nach, ohne plötzliche Schwankungen.',
      },
      {
        kicker: '05 · Wasserchemie',
        headline: 'Stoppt Wasserprobleme Stunden vor dem Ausfall.',
        description:
          'Erkennt Sauerstoff- oder Nährstoffdrifts frühzeitig, damit keine Charge über Nacht leidet.',
        aiHelp: 'KI: Prognostiziert Wasserwerte Stunden im Voraus.',
      },
      {
        kicker: '06 · Offline-Schutz',
        headline: 'WLAN weg? Deine Farm bleibt entspannt.',
        description:
          'Läuft direkt vor Ort mit lokalen Hardware-Sicherungen, auch wenn die Internetverbindung abbricht.',
        aiHelp: 'KI: Prüft Sensoren und schaltet lokale Backups sofort.',
      },
    ],
    panels: {
      labels: ['01 · Funktionen', '02 · Alltag', '03 · Hardware', '04 · Preise'],
      panel1: {
        kicker: '01 · Was Hydrova übernimmt',
        headline: 'Du baust an. Hydrova erledigt den Rest.',
        subtitle:
          'Schluss mit ständigem Tank-Check. Die KI übernimmt die tägliche Routine vollautomatisch.',
        tasks: [
          {
            code: '01',
            title: 'pH & Nährstoffe Auto',
            detail: 'Dosiert Nährlösungen exakt ohne Wurzelbrand.',
            aiNote: 'KI: Präzise Mikrodosierung ohne Überschwingen.',
          },
          {
            code: '02',
            title: 'Blattkamera 24/7',
            detail: 'Erkennt Stress früh und sagt den Erntetag voraus.',
            aiNote: 'KI: Sieht feine Farbänderungen zuerst.',
          },
          {
            code: '03',
            title: 'Pumpen & Sauerstoff',
            detail: 'Regelt Durchfluss und Belüftung passend zur Last.',
            aiNote: 'KI: Spart Strom in ruhigen Nachtphasen.',
          },
          {
            code: '04',
            title: 'Sicherheits-Backups',
            detail: 'Erkennt fehlerhafte Sonden und sichert offline vor Ort.',
            aiNote: 'KI: Lokale Hardware-Absicherung rund um die Uhr.',
          },
        ],
      },
      panel2: {
        kicker: '02 · Alltag',
        headline: 'So fühlt sich ein Farmtag mit Hydrova an.',
        cta: 'Einrichtungsguide ansehen',
        moments: [
          {
            time: '07:00 AM',
            title: 'Erst Kaffee, keine Messgeräte.',
            summary: 'Stabile pH-Werte und saubere Kulturen schon am frühen Morgen.',
          },
          {
            time: '02:00 PM',
            title: 'Gelassen bei Nachmittagshitze.',
            summary: 'Fluss, Luft und Nährstoffe passen sich automatisch an, bevor Blätter hängen.',
          },
          {
            time: '03:00 AM',
            title: 'Endlich durchschlafen.',
            summary: 'Bei Sensor- oder Pumpenstörungen greifen lokale Backups sofort.',
          },
        ],
      },
      panel3: {
        kicker: '03 · Plug & Grow',
        headline: 'Behalte deine Technik. Steck Hydrova an.',
        subtitle:
          'Kompatibel mit vorhandenen Pumpen, Relais und Industriesonden im Gewächshaus.',
        primaryCta: 'Preise ansehen',
        secondaryCta: 'Setup öffnen',
        specs: [
          {
            label: 'Pumpen & Relais',
            value: '24V & Modbus Standard',
            note: 'Passt direkt an bestehende Dosieranlagen.',
          },
          {
            label: 'Wassersensoren',
            value: 'pH · EC · O2 · Temp',
            note: 'Unterstützt gängige Industrie-Sonden.',
          },
          {
            label: 'Offline-Box',
            value: 'Läuft lokal vor Ort',
            note: 'Voll einsatzfähig ohne Cloud-Zwang.',
          },
          {
            label: 'Einrichtung',
            value: '5 klare Schritte',
            note: 'Anschließen, kalibrieren, testen, starten.',
          },
        ],
      },
      panel4: {
        kicker: '04 · Preise',
        headline: 'Klare Preise nach Anbaufläche.',
        yearlyLabel: 'Jährlich (-15%)',
        monthlyLabel: 'Monatlich',
        popularLabel: 'Beliebt',
        perMonth: '/ Mon.',
        customUnit: 'Individuell',
        scrollHint: 'Nach unten für Seitenverzeichnis',
        keepPushingHint: 'Weiter scrollen zum Verlassen',
        tiers: [
          {
            name: 'Starter Zone',
            tagline: 'Für Testflächen oder einen Kreislauf.',
            cta: 'Starter wählen',
            features: [
              'Bis zu 2 Zonen (450 m²)',
              'Auto pH, Nährstoffe, Pumpen & O2',
              'Lokaler Offline-Schutz',
            ],
          },
          {
            name: 'Full Farm',
            tagline: 'Komplette KI-Steuerung für Betriebe.',
            cta: 'Full Farm wählen',
            features: [
              'Bis zu 12 Zonen (3.200 m²)',
              'Inkl. Blattkameras & Ernte-Prognose',
              'Sofortige Warnungen & Onboarding',
            ],
          },
          {
            name: 'Multi-Farm',
            tagline: 'Maßgeschneidert für mehrere Standorte.',
            cta: 'Team kontaktieren',
            features: [
              'Unbegrenzte Zonen & Hallen',
              'Eigene SPS- & ERP-Anbindung',
              'Persönliches Technik-Onboarding',
            ],
          },
        ],
      },
    },
  },
  ja: {
    nav: {
      overview: '概要',
      whatItRuns: '自動制御',
      pricing: '料金',
      howTo: '導入手順',
      deployCta: 'AIを導入',
    },
    heroLinks: {
      whatItRuns: '自動化できること',
      pricing: '料金プラン',
      howTo: 'セットアップ手順',
      scrollPrompt: '下にスクロールしてHydrovaの制御を見る',
      pushPrompt: 'さらに下にスクロールして詳細へ',
      enteringPrompt: '自動化スタックへ移動中...',
    },
    heroStages: [
      {
        kicker: 'Hydrova 自律農場AI',
        headline: '水耕栽培の作業は、ほぼ全自動へ。',
        description:
          '深夜3時の警報も、毎日のpH手測りも不要。Hydrovaが24時間365日、水耕ファームを自動で最適化します。',
        aiHelp: 'AI: 水質・養液・ポンプ・葉の状態をリアルタイムで統合制御。',
      },
      {
        kicker: '01 · 水循環と電力',
        headline: '賢い循環制御で、電気代をしっかり削減。',
        description:
          '作物の吸水量に合わせてポンプ出力を自動調整。夜は省エネ運転し、淀みのない水流を保ちます。',
        aiHelp: 'AI: 流量に応じてポンプ回転数を自動最適化。',
      },
      {
        kicker: '02 · 養液配合',
        headline: '勘に頼らない、正確な養液フィード。',
        description:
          '複雑な配合表は不要。溶存酸素と吸収速度を見ながら、その時必要な濃度へ自動調整します。',
        aiHelp: 'AI: 吸収量と酸素余裕度を確認して微少添加。',
      },
      {
        kicker: '03 · 葉の画像監視',
        headline: '異変に気づく前に、AIカメラが先に見つける。',
        description:
          '天井カメラがトレイを常時監視し、初期ストレスの検知から最適な収穫日の予測まで自動化します。',
        aiHelp: 'AI: 初期の葉色変化を捉え、収穫適期を予測。',
      },
      {
        kicker: '04 · 根圏バランス',
        headline: '健康な根が、安定した収穫量をつくる。',
        description:
          'pHとミネラルを作物の最適帯にキープし、手作業の試薬チェックなしで吸収効率を高めます。',
        aiHelp: 'AI: 急変を起こさず穏やかにpHと養分を補正。',
      },
      {
        kicker: '05 · 水質安定化',
        headline: '水質トラブルを起きる数時間前にブロック。',
        description:
          '酸素低下やアンモニア変動の予兆を数時間前に検知し、夜間の生育ストップを防ぎます。',
        aiHelp: 'AI: 水質ドリフトの兆候を数時間前に予測。',
      },
      {
        kicker: '06 · オフライン保護',
        headline: 'ネットが切れても、農場は安全運転。',
        description:
          '農場のローカル機器上で動くため、通信障害時でもセンサー検証と非常用バックアップが即作動します。',
        aiHelp: 'AI: センサー異常を検知しローカル安全回路を実行。',
      },
    ],
    panels: {
      labels: ['01 · 自動化機能', '02 · 1日の流れ', '03 · 既存設備連携', '04 · 料金'],
      panel1: {
        kicker: '01 · Hydrovaの自動処理',
        headline: '育てることに集中。あとはAIにお任せ。',
        subtitle:
          'タンクの見張りや配合の迷いから解放。水耕農場の毎日をHydrovaが自動で回します。',
        tasks: [
          {
            code: '01',
            title: 'pHと養液を自動調整',
            detail: '根焼けを起こさず、常に適切な濃度を維持します。',
            aiNote: 'AI: 撹拌ラグを見越した精密マイクロ添加。',
          },
          {
            code: '02',
            title: 'すべての葉を見守る',
            detail: 'カメラがストレスを早期発見し、収穫適期を案内します。',
            aiNote: 'AI: 目視より数日早く葉の変化を検知。',
          },
          {
            code: '03',
            title: '水流と酸素を最適制御',
            detail: 'ポンプとエアレーションを負荷に合わせて無駄なく運転。',
            aiNote: 'AI: 夜間は省エネ、日中はしっかり循環。',
          },
          {
            code: '04',
            title: '24時間ローカル保護',
            detail: 'センサー誤差を見抜き、オフライン時も安全装置が作動。',
            aiNote: 'AI: 現場エッジ端末で常時フェイルセーフ。',
          },
        ],
      },
      panel2: {
        kicker: '02 · 1日の流れ',
        headline: 'AI導入で変わる、農場の毎日。',
        cta: '導入手順を見る',
        moments: [
          {
            time: '07:00 AM',
            title: '朝一番は、計測ではなくコーヒー。',
            summary: '安定したpHと整ったトレイをサマリー確認だけでスタート。',
          },
          {
            time: '02:00 PM',
            title: '午後の高温時も慌てない。',
            summary: 'しおれる前に水流・換気・養液バランスを自動で補正します。',
          },
          {
            time: '03:00 AM',
            title: '夜は安心してぐっすり。',
            summary: '夜間のポンプやセンサー異常にもローカル保護が即座に対応。',
          },
        ],
      },
      panel3: {
        kicker: '03 · 既存設備対応',
        headline: '今の設備そのまま。つなぐだけで自動化。',
        subtitle:
          '大掛かりな設備入れ替えは不要。既存のポンプやセンサーとそのまま接続できます。',
        primaryCta: '料金を見る',
        secondaryCta: 'セットアップ手順',
        specs: [
          {
            label: 'ポンプ・リレー',
            value: '24V / Modbus対応',
            note: '既存の添加ポンプや制御盤へそのまま接続。',
          },
          {
            label: '水質センサー',
            value: 'pH · EC · DO · 水温',
            note: '一般的な工業用プローブに対応。',
          },
          {
            label: 'ローカル動作',
            value: 'オフライン対応エッジ',
            note: '通信断でも自律運転を継続。',
          },
          {
            label: '導入フロー',
            value: '5ステップ導入',
            note: '配線・校正・保護テスト後すぐに稼働。',
          },
        ],
      },
      panel4: {
        kicker: '04 · 料金プラン',
        headline: '栽培規模に合わせたシンプルな料金体系。',
        yearlyLabel: '年払い (-15%)',
        monthlyLabel: '月払い',
        popularLabel: '人気プラン',
        perMonth: '/ 月',
        customUnit: '個別お見積り',
        scrollHint: '下にスクロールしてフッターへ',
        keepPushingHint: 'さらにスクロールして次へ',
        tiers: [
          {
            name: 'スターターゾーン',
            tagline: '試験ハウスや単一循環ライン向け。',
            cta: 'スターターを始める',
            features: [
              '最大2ゾーン（約450㎡まで）',
              'pH・養液・ポンプ・酸素を自動制御',
              'オフライン安全バックアップ搭載',
            ],
          },
          {
            name: 'フルファーム',
            tagline: '商用農場の完全自律運用プラン。',
            cta: 'フルファームを始める',
            features: [
              '最大12ゾーン（約3,200㎡まで）',
              '葉カメラ監視＆収穫予測つき',
              '即時アラート＆導入サポート',
            ],
          },
          {
            name: 'マルチファーム',
            tagline: '複数拠点・大型施設向けカスタム構成。',
            cta: '導入チームに相談',
            features: [
              'ゾーン・拠点数無制限',
              'PLC/ERPカスタム連携対応',
              '専任エンジニアによる導入支援',
            ],
          },
        ],
      },
    },
  },
  hi: {
    nav: {
      overview: 'मुख्य पृष्ठ',
      whatItRuns: 'क्या संभालता है',
      pricing: 'कीमत',
      howTo: 'सेटअप',
      deployCta: 'AI शुरू करें',
    },
    heroLinks: {
      whatItRuns: 'ऑटोमेशन देखें',
      pricing: 'कीमत',
      howTo: 'सेटअप गाइड',
      scrollPrompt: 'Hydrova कैसे काम करता है, देखने के लिए नीचे स्क्रॉल करें',
      pushPrompt: 'पूरा सिस्टम खोलने के लिए नीचे दबाते रहें',
      enteringPrompt: 'फार्म ऑटोमेशन खुल रहा है...',
    },
    heroStages: [
      {
        kicker: 'Hydrova स्वायत्त फार्म AI',
        headline: 'आपका हाइड्रोपोनिक्स फार्म अब खुद चलता है।',
        description:
          'न रात 3 बजे के अलार्म, न pH का अंदाज़ा। Hydrova आपका पूरा फार्म 24/7 ऑटोपायलट पर चलाता है।',
        aiHelp: 'AI: पानी, पोषक तत्व, पंप और फसल की जांच लाइव संभालता है।',
      },
      {
        kicker: '01 · पानी और बहाव',
        headline: 'स्मार्ट वाटर फ्लो, कम बिजली बिल।',
        description:
          'पौधों की जरूरत के हिसाब से पंप की स्पीड खुद बढ़ती-घटती है—रात में बिजली बचती है और पानी कभी ठहरता नहीं।',
        aiHelp: 'AI: मांग के मुताबिक पंप पावर को लाइव ट्यून करता है।',
      },
      {
        kicker: '02 · पोषक तत्व',
        headline: 'बिना अंदाज़े के सटीक न्यूट्रिएंट मिक्स।',
        description:
          'हाथ से नापने की झंझट खत्म। Hydrova हर घंटे टैंक की असली जरूरत के हिसाब से खुराक देता है।',
        aiHelp: 'AI: हर डोज़ से पहले खपत और ऑक्सीजन पढ़ता है।',
      },
      {
        kicker: '03 · पत्ती विज़न',
        headline: 'फसल में तनाव दिखने से कई दिन पहले पकड़ें।',
        description:
          'ऊपर लगे कैमरे हर ट्रे पर नज़र रखते हैं और कटाई का सबसे सही दिन पहले ही बता देते हैं।',
        aiHelp: 'AI: पत्तियों का हल्का तनाव तुरंत पकड़कर हार्वेस्ट समय बताता है।',
      },
      {
        kicker: '04 · रूट ज़ोन',
        headline: 'स्वस्थ जड़ें, बेहतर और बड़ी पैदावार।',
        description:
          'pH और मिनरल्स सही संतुलन में रहते हैं ताकि पौधे बिना हाथ से टेस्ट किए तेज़ी से पोषण लें।',
        aiHelp: 'AI: बिना अचानक बदलाव के हल्के माइक्रो-डोज़ देता है।',
      },
      {
        kicker: '05 · पानी की केमिस्ट्री',
        headline: 'पानी खराब होने से कई घंटे पहले रोकें।',
        description:
          'ऑक्सीजन या अमोनिया में गड़बड़ी के संकेत घंटों पहले पकड़कर फसल को रात भर सुरक्षित रखता है।',
        aiHelp: 'AI: केमिस्ट्री में बदलाव का कई घंटे पहले अनुमान लगाता है।',
      },
      {
        kicker: '06 · ऑफलाइन सुरक्षा',
        headline: 'वाई-फाई बंद भी हो, आपका फार्म सुरक्षित है।',
        description:
          'यह सीधे फार्म पर लगे लोकल बॉक्स से चलता है—इंटरनेट कटने पर भी बैकअप सिस्टम तुरंत संभाल लेते हैं।',
        aiHelp: 'AI: सेंसर जांचता है और लोकल हार्डवेयर बैकअप तुरंत चालू करता है।',
      },
    ],
    panels: {
      labels: ['01 · क्या संभालता है', '02 · दिन से रात', '03 · प्लग एंड ग्रो', '04 · कीमत'],
      panel1: {
        kicker: '01 · Hydrova क्या संभालता है',
        headline: 'आप उगाएं। बाकी सब Hydrova संभाल लेगा।',
        subtitle:
          'अब दिन भर टैंक चेक करने की जरूरत नहीं। रोज़ के सारे काम AI खुद करता है।',
        tasks: [
          {
            code: '01',
            title: 'pH और पोषण संतुलन',
            detail: 'बिना जड़ें जलाए हर ज़ोन में सही मात्रा में न्यूट्रिएंट्स देता है।',
            aiNote: 'AI: बिना ओवरशूट के सटीक माइक्रो-डोज़िंग।',
          },
          {
            code: '02',
            title: 'हर पत्ती पर नज़र',
            detail: 'कैमरे शुरुआती तनाव पकड़ते हैं और कटाई का सही दिन बताते हैं।',
            aiNote: 'AI: इंसान की नज़र से कई दिन पहले बदलाव देखता है।',
          },
          {
            code: '03',
            title: 'पंप और ऑक्सीजन कंट्रोल',
            detail: 'पौधों की मांग के हिसाब से पानी और हवा चलाकर बिजली बचाता है।',
            aiNote: 'AI: दिन में सक्रिय, रात में एनर्जी-सेविंग मोड।',
          },
          {
            code: '04',
            title: '24/7 लोकल सुरक्षा',
            detail: 'खराब सेंसर पहचानता है और ऑफलाइन होने पर भी बैकअप चलाता है।',
            aiNote: 'AI: फार्म पैनल पर सीधे हार्डवेयर बैकअप।',
          },
        ],
      },
      panel2: {
        kicker: '02 · दिन से रात',
        headline: 'AI के साथ फार्म चलाना कैसा लगता है।',
        cta: 'सेटअप गाइड देखें',
        moments: [
          {
            time: '07:00 AM',
            title: 'पहले कॉफ़ी, मीटर बाद में।',
            summary: 'सुबह उठते ही स्थिर pH, संतुलित टैंक और हरी-भरी ट्रे तैयार मिलेंगी।',
          },
          {
            time: '02:00 PM',
            title: 'दोपहर की गर्मी में भी निश्चिंत।',
            summary: 'तापमान बढ़ते ही पानी, हवा और डोज़िंग फसल मुरझाने से पहले एडजस्ट हो जाते हैं।',
          },
          {
            time: '03:00 AM',
            title: 'रात भर चैन की नींद।',
            summary: 'पंप या सेंसर में गड़बड़ी आने पर लोकल बैकअप सेकंडों में संभाल लेते हैं।',
          },
        ],
      },
      panel3: {
        kicker: '03 · प्लग एंड ग्रो',
        headline: 'अपना मौजूदा सेटअप रखें। बस Hydrova जोड़ें।',
        subtitle:
          'महंगे नए रैक बदलने की जरूरत नहीं—आपके मौजूदा पंप, वाल्व और प्रोब के साथ सीधा काम करता है।',
        primaryCta: 'कीमत देखें',
        secondaryCta: 'सेटअप गाइड खोलें',
        specs: [
          {
            label: 'पंप और वाल्व',
            value: 'स्टैंडर्ड 24V और Modbus',
            note: 'मौजूदा डोज़िंग पैनल से सीधे जुड़ जाता है।',
          },
          {
            label: 'वाटर प्रोब्स',
            value: 'pH · EC · O2 · तापमान',
            note: 'टैंक में लगे इंडस्ट्रियल सेंसर के साथ काम करता है।',
          },
          {
            label: 'ऑफलाइन मोड',
            value: 'लोकल फार्म बॉक्स',
            note: 'इंटरनेट न होने पर भी सुरक्षा और कंट्रोल चालू रहता है।',
          },
          {
            label: 'आसान शुरुआत',
            value: '5-स्टेप सेटअप',
            note: 'वायरिंग, कैलिब्रेशन, बैकअप टेस्ट और ऑटोपायलट ऑन।',
          },
        ],
      },
      panel4: {
        kicker: '04 · कीमत',
        headline: 'सीधी कीमत जो खुद अपनी लागत निकाल दे।',
        yearlyLabel: 'सालाना (-15%)',
        monthlyLabel: 'मासिक',
        popularLabel: 'सबसे लोकप्रिय',
        perMonth: '/ माह',
        customUnit: 'कस्टम प्लान',
        scrollHint: 'नीचे साइटमैप के लिए स्क्रॉल करें',
        keepPushingHint: 'आगे बढ़ने के लिए स्क्रॉल जारी रखें',
        tiers: [
          {
            name: 'स्टार्टर ज़ोन',
            tagline: 'टेस्ट ग्रीनहाउस या एक ग्रोइंग लूप के लिए।',
            cta: 'स्टार्टर चुनें',
            features: [
              '2 ज़ोन तक (5,000 sq ft)',
              'ऑटो pH, न्यूट्रिएंट, पंप और O2',
              'ऑफलाइन लोकल सुरक्षा बैकअप',
            ],
          },
          {
            name: 'फुल फार्म',
            tagline: 'व्यावसायिक फार्म के लिए पूरा ऑटोपायलट।',
            cta: 'फुल फार्म चुनें',
            features: [
              '12 ज़ोन तक (35,000 sq ft)',
              'स्टार्टर + पत्ती विज़न कैमरे शामिल',
              'हार्वेस्ट अनुमान और तुरंत अलर्ट',
            ],
          },
          {
            name: 'मल्टी-फार्म',
            tagline: 'कई ग्रीनहाउस और बड़े नेटवर्क के लिए।',
            cta: 'हमारी टीम से बात करें',
            features: [
              'अनलिमिटेड ज़ोन और फार्म',
              'कस्टम PLC और ERP इंटीग्रेशन',
              'डेडिकेटेड इंजीनियरिंग सपोर्ट',
            ],
          },
        ],
      },
    },
  },
};

export const VIBE_OPTIONS: { key: VibeKey; label: string; hint: string }[] = [
  { key: 'genz', label: 'Gen Z', hint: 'Punchy & chill' },
  { key: 'genalpha', label: 'Gen Alpha', hint: 'High energy' },
  { key: 'millennial', label: 'Millennial', hint: 'Warm & practical' },
  { key: 'standard', label: 'Normal', hint: 'Classic & clear' },
];

export const LANG_OPTIONS: { key: LangKey; label: string; native: string }[] = [
  { key: 'en', label: 'English', native: 'English' },
  { key: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { key: 'es', label: 'Spanish', native: 'Español' },
  { key: 'fr', label: 'French', native: 'Français' },
  { key: 'de', label: 'German', native: 'Deutsch' },
  { key: 'ja', label: 'Japanese', native: '日本語' },
];

export function getSiteCopy(lang: LangKey, vibe: VibeKey): SiteCopy {
  if (lang === 'en') {
    return EN_VIBES[vibe];
  }
  return OTHER_LANGS[lang];
}
