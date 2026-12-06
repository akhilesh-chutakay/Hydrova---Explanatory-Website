import type { PublicationCategory } from './researchAreas';

export type PublicationType =
  | 'Peer-reviewed journal article'
  | 'Scientific review'
  | 'Experimental study'
  | 'Technical paper'
  | 'Industry & practitioner survey'
  | 'Institutional monograph'
  | 'Open research dataset';

export type EvidenceType =
  | 'Experimental finding'
  | 'Commercial farm observation'
  | 'Literature review'
  | 'Model-generated estimate';

export interface Publication {
  id: string;
  title: string;
  authors: string[];
  journalOrInstitution: string;
  year: number;
  volumePages?: string;
  category: PublicationCategory;
  publicationType: PublicationType;
  evidenceType: EvidenceType;
  abstract: string;
  keyFindings: string[];
  doi?: string;
  sourceUrl: string;
  openAccess: boolean;
  openAccessNote?: string;
  featuredTier?: 'lead' | 'secondary' | 'curated';
  bibtexKey: string;
}

export const PUBLICATIONS: Publication[] = [
  {
    id: 'goddek-2019',
    title: 'Aquaponics Food Production Systems: Combined Aquaculture and Hydroponic Production Technologies for the Future',
    authors: ['Simon Goddek', 'Alyssa Joyce', 'Benz Kotzen', 'Gavin M. Burnell'],
    journalOrInstitution: 'Springer Nature (Cham) · Wageningen UR & University of Greenwich',
    year: 2019,
    volumePages: '619 pp.',
    category: 'Biological systems',
    publicationType: 'Institutional monograph',
    evidenceType: 'Literature review',
    abstract:
      'Comprehensive open-access scientific reference synthesizing biological nutrient cycling, microbial ecology, decoupled system engineering (DRAPS), pest management, and commercial business modelling across integrated aquaculture-hydroponic food production.',
    keyFindings: [
      'Decoupled multi-loop aquaponic architectures resolve the pH conflict between nitrifying bacteria (pH 7.0–7.5) and hydroponic plant nutrient bioavailability (pH 5.5–6.2).',
      'Mineralization of organic aquaculture sludge recovers bound phosphorus and trace elements while lowering effluent disposal loads.',
      'Integrated pest management (IPM) relies on biological control agents rather than synthetic pesticides toxic to fish stocks.',
    ],
    doi: '10.1007/978-3-030-15943-6',
    sourceUrl: 'https://doi.org/10.1007/978-3-030-15943-6',
    openAccess: true,
    openAccessNote: 'Open Access (CC BY 4.0)',
    featuredTier: 'lead',
    bibtexKey: 'goddek2019aquaponics',
  },
  {
    id: 'love-2015',
    title: 'Commercial aquaponics production and profitability: Findings from an international survey',
    authors: [
      'David C. Love',
      'Jill P. Fry',
      'Ximin Li',
      'Elizabeth S. Hill',
      'Laura Genello',
      'Kenneth Semmens',
      'Richard E. Thompson',
    ],
    journalOrInstitution: 'Aquaculture · Johns Hopkins Center for a Livable Future',
    year: 2015,
    volumePages: 'Vol. 435, pp. 67–74',
    category: 'Economics',
    publicationType: 'Industry & practitioner survey',
    evidenceType: 'Commercial farm observation',
    abstract:
      'An international empirical survey of 257 commercial aquaponics producers evaluating facility scale, crop and fish harvest volumes, capital investment, operating revenues, and multivariable predictors of commercial profitability.',
    keyFindings: [
      'Only 31% of surveyed commercial aquaponics operations reported being profitable over the prior 12-month period.',
      'Median annual harvests were modest: 50–99 lbs (23–45 kg) of fish and 100–499 lbs (45–226 kg) of plants, reflecting a predominance of small-scale operators.',
      'Profitability correlated significantly with milder climate locations (USDA hardiness zones 7–13), aquaponics as primary income, gross sales >= $5,000, and non-food revenue diversification.',
    ],
    doi: '10.1016/j.aquaculture.2014.09.023',
    sourceUrl: 'https://doi.org/10.1016/j.aquaculture.2014.09.023',
    openAccess: false,
    featuredTier: 'secondary',
    bibtexKey: 'love2015commercial',
  },
  {
    id: 'wongkiew-2017',
    title: 'Nitrogen transformations in aquaponic systems: A review',
    authors: ['Sumeth Wongkiew', 'Zhanao Hu', 'Kartik Chandran', 'Samir Kumar Khanal'],
    journalOrInstitution: 'Aquacultural Engineering · University of Hawaii & Columbia University',
    year: 2017,
    volumePages: 'Vol. 76, pp. 9–19',
    category: 'Biological systems',
    publicationType: 'Scientific review',
    evidenceType: 'Literature review',
    abstract:
      'Mechanistic review of nitrogen pathways across coupled aquaponic loops, examining ammonia excretion kinetics, ammonia-oxidizing bacteria/archaea (AOB/AOA), nitrite-oxidizing bacteria (NOB), denitrification risks, and plant assimilation.',
    keyFindings: [
      'Typically only 25–35% of fish feed nitrogen is assimilated into fish biomass; the remaining dissolved and particulate nitrogen drives plant nutrition or waste loss.',
      'Operating pH, dissolved oxygen (>5 mg/L), and C/N ratio directly govern whether Nitrosomonas and Nitrospira outcompete heterotrophic bacteria.',
      'Sub-optimal dissolved oxygen zones trigger unintended denitrification, converting bioavailable nitrate into lost nitrogen gas (N2) or nitrous oxide (N2O).',
    ],
    doi: '10.1016/j.aquaeng.2017.01.004',
    sourceUrl: 'https://doi.org/10.1016/j.aquaeng.2017.01.004',
    openAccess: false,
    featuredTier: 'secondary',
    bibtexKey: 'wongkiew2017nitrogen',
  },
  {
    id: 'reyes-yanes-2020',
    title: 'Towards automated aquaponics: A review on monitoring, IoT, and smart systems',
    authors: ['A. Reyes Yanes', 'P. Martinez', 'R. Ahmad'],
    journalOrInstitution: 'Journal of Cleaner Production · University of Alberta',
    year: 2020,
    volumePages: 'Vol. 263, 121571',
    category: 'AI and automation',
    publicationType: 'Scientific review',
    evidenceType: 'Literature review',
    abstract:
      'Systematic review evaluating Internet of Things (IoT) sensor architectures, water-quality telemetry pipelines, computer vision crop/fish inspection, and automated control algorithms for closed-loop aquaponics.',
    keyFindings: [
      'Most published automated aquaponics prototypes remain confined to basic threshold alerts for pH, DO, and temperature rather than closed-loop predictive control.',
      'Sensor biofouling and frequent re-calibration requirements remain major barriers to autonomous long-duration operation.',
      'Integrating non-invasive computer vision for plant growth and fish feeding behavior bridges gaps left by point water-quality probes.',
    ],
    doi: '10.1016/j.jclepro.2020.121571',
    sourceUrl: 'https://doi.org/10.1016/j.jclepro.2020.121571',
    openAccess: false,
    featuredTier: 'secondary',
    bibtexKey: 'reyesyanes2020towards',
  },
  {
    id: 'somerville-2014',
    title: 'Small-scale aquaponic food production: Integrated fish and plant farming',
    authors: ['Christopher Somerville', 'Moti Cohen', 'Edoardo Pantanella', 'Austin Stankus', 'Alessandro Lovatelli'],
    journalOrInstitution: 'Food and Agriculture Organization of the United Nations (FAO) · Fisheries Technical Paper No. 589',
    year: 2014,
    volumePages: '262 pp. · ISBN 978-92-5-108532-5',
    category: 'Crop science',
    publicationType: 'Technical paper',
    evidenceType: 'Literature review',
    abstract:
      'Foundational FAO engineering and husbandry manual detailing water chemistry, nitrifying biofiltration, feeding rate ratio sizing (40–50 g/m2/day for leafy greens; 50–80 g/m2/day for fruiting crops), and media-bed, NFT, and DWC system layouts.',
    keyFindings: [
      'Establishes the standard feeding rate ratio benchmark linking daily fish feed input directly to hydroponic plant growing area.',
      'Documents optimal coupled water quality boundaries: DO 5–8 mg/L, pH 6.8–7.0, TAN < 1 mg/L, and NO2- < 1 mg/L.',
      'Demonstrates over 90–98% water conservation relative to conventional soil agriculture due to closed recirculation.',
    ],
    sourceUrl: 'https://www.fao.org/3/a-i4021e/index.html',
    openAccess: true,
    openAccessNote: 'Open Access (FAO Repository)',
    featuredTier: 'curated',
    bibtexKey: 'somerville2014small',
  },
  {
    id: 'kloas-2015',
    title: 'A new concept for aquaponic systems to improve sustainability, increase productivity, and reduce environmental impacts',
    authors: [
      'Werner Kloas',
      'Roman Groß',
      'Daniela Baganz',
      'Johannes Graupner',
      'Henrik Monsees',
      'Uwe Schmidt',
      'Georg Staaks',
      'Johanna Suhl',
      'Martin Tschirner',
      'Bernd Wittstock',
      'Sven Wuertz',
      'Andrea Zikova',
      'Bernhard Rennert',
    ],
    journalOrInstitution: 'Aquaculture Environment Interactions · Leibniz-Institute of Freshwater Ecology (IGB)',
    year: 2015,
    volumePages: 'Vol. 7, pp. 179–192',
    category: 'Environmental engineering',
    publicationType: 'Experimental study',
    evidenceType: 'Experimental finding',
    abstract:
      'Introduces the ASTAF-PRO Double Recirculating Aquaponic System (DRAPS), decoupling tilapia RAS water circulation from greenhouse tomato hydroponics via one-way nutrient transfer and evapotranspiration condensate recovery.',
    keyFindings: [
      'Decoupling permits optimal fish pH (~7.2–7.5) simultaneously with optimal hydroponic nutrient pH (~5.8–6.0) without biological trade-offs.',
      'One-way nutrient transfer allows targeted mineral fertilizer balancing for high-demand fruiting crops like tomatoes.',
      'Condensate water recovery from greenhouse cooling coils closes atmospheric evapotranspiration losses back into the fish tanks.',
    ],
    doi: '10.3354/aei00146',
    sourceUrl: 'https://doi.org/10.3354/aei00146',
    openAccess: true,
    openAccessNote: 'Open Access (Inter-Research)',
    featuredTier: 'curated',
    bibtexKey: 'kloas2015new',
  },
  {
    id: 'rakocy-2004',
    title: 'Update on tilapia and vegetable production in the UVI aquaponic system',
    authors: ['James E. Rakocy', 'Donald S. Bailey', 'R. Charlie Shultz', 'Eric S. Thoman'],
    journalOrInstitution: 'Sixth International Symposium on Tilapia in Aquaculture · University of the Virgin Islands',
    year: 2004,
    volumePages: 'pp. 676–690',
    category: 'Aquaculture',
    publicationType: 'Experimental study',
    evidenceType: 'Experimental finding',
    abstract:
      'Long-running commercial-scale experimental benchmark of the University of the Virgin Islands (UVI) coupled deep-water culture raft system combining four 7.8 m3 tilapia rearing tanks with 214 m2 of hydroponic raceways.',
    keyFindings: [
      'Demonstrated projected annual output of ~4.4–5.0 metric tons of Nile tilapia alongside ~5.0 metric tons of basil or ~1,400 cases of leaf lettuce.',
      'Maintained an average daily makeup water requirement of just 1.5% of total system volume (110 m3) via clarifier sludge loss and evapotranspiration.',
      'Established staggered 6-week fish cohort stocking/harvesting to preserve continuous nutrient flux for hydroponic beds.',
    ],
    sourceUrl: 'https://www.fao.org/3/a-i4021e/index.html',
    openAccess: true,
    openAccessNote: 'Open Proceedings / FAO Referenced',
    featuredTier: 'curated',
    bibtexKey: 'rakocy2004update',
  },
  {
    id: 'boxman-2017',
    title: 'Life cycle assessment of a commercial-scale freshwater aquaponic system',
    authors: ['Suzanne E. Boxman', 'Qiong Zhang', 'Donald Bailey', 'Maya A. Trotz'],
    journalOrInstitution: 'Environmental Engineering Science · University of South Florida & UVI',
    year: 2017,
    volumePages: 'Vol. 34, Issue 5, pp. 299–311',
    category: 'Sustainability',
    publicationType: 'Peer-reviewed journal article',
    evidenceType: 'Model-generated estimate',
    abstract:
      'Cradle-to-gate Life Cycle Assessment (LCA) modeling global warming potential, eutrophication, acidification, and cumulative energy demand of a commercial-scale freshwater aquaponic facility producing tilapia and leafy crops.',
    keyFindings: [
      'Grid electricity consumption for water pumping, aeration, and facility climate control accounted for the dominant share of global warming potential and acidification impacts.',
      'Fish feed manufacturing represented the second largest environmental burden driver across aquatic ecotoxicity and land/energy categories.',
      'Transitioning pumping and aeration energy supply toward low-carbon renewables yields the steepest single reduction in aquaponic LCA footprint.',
    ],
    doi: '10.1089/ees.2015.0510',
    sourceUrl: 'https://doi.org/10.1089/ees.2015.0510',
    openAccess: false,
    featuredTier: 'curated',
    bibtexKey: 'boxman2017life',
  },
  {
    id: 'forchino-2017',
    title: 'Aquaponics and sustainability: The comparison of two different aquaponic techniques using the Life Cycle Assessment (LCA)',
    authors: ['A. A. Forchino', 'H. Lourguioui', 'D. Brigolin', 'R. Pastres'],
    journalOrInstitution: 'Aquacultural Engineering · Ca’ Foscari University of Venice',
    year: 2017,
    volumePages: 'Vol. 77, pp. 80–88',
    category: 'Sustainability',
    publicationType: 'Peer-reviewed journal article',
    evidenceType: 'Model-generated estimate',
    abstract:
      'Comparative Life Cycle Assessment contrasting Media-Based versus Deep Water Culture (raft) aquaponic production configurations across material infrastructure, pumping energy, feed inputs, and nutrient emissions.',
    keyFindings: [
      'Operational electricity usage consistently outweighed structural tank and grow-bed materials across almost all environmental impact categories.',
      'DWC raft systems showed lower structural embodied energy per square metre of cultivation area compared with heavy expanded-clay media beds.',
      'Energy efficiency of blowers and circulation pumps emerges as the primary engineering lever for sustainable scaling.',
    ],
    doi: '10.1016/j.aquaeng.2017.03.002',
    sourceUrl: 'https://doi.org/10.1016/j.aquaeng.2017.03.002',
    openAccess: false,
    bibtexKey: 'forchino2017aquaponics',
  },
  {
    id: 'yang-2020',
    title: 'Deep learning for smart fish farming: applications, opportunities and challenges',
    authors: ['Xinting Yang', 'Song Zhang', 'Jintao Liu', 'Qinfeng Gao', 'Shuanglin Dong', 'Chao Zhou'],
    journalOrInstitution: 'Reviews in Aquaculture · Beijing Research Center for Information Technology in Agriculture',
    year: 2020,
    volumePages: 'Vol. 13, Issue 1, pp. 66–90',
    category: 'AI and automation',
    publicationType: 'Scientific review',
    evidenceType: 'Literature review',
    abstract:
      'Evaluates deep convolutional and computer-vision architectures applied to live fish identification, non-contact biomass sizing, behavioral anomaly tracking, and appetite-driven feeding control in intensive aquaculture.',
    keyFindings: [
      'Vision-based feeding behavior classifiers enable demand-adaptive pellet dispensing, curbing feed waste and nitrogenous ammonia spikes.',
      'Non-invasive optical length-to-weight estimation reduces physical handling stress and injury compared with manual netting.',
      'Turbidity, uneven underwater illumination, and fish occlusion remain core technical challenges requiring domain-specific training corpora.',
    ],
    doi: '10.1111/raq.12464',
    sourceUrl: 'https://doi.org/10.1111/raq.12464',
    openAccess: true,
    openAccessNote: 'Open Preprint (arXiv:2004.11848)',
    bibtexKey: 'yang2020deep',
  },
  {
    id: 'yep-zheng-2019',
    title: 'Aquaponic trends and challenges – A review',
    authors: ['Brandon Yep', 'Youbin Zheng'],
    journalOrInstitution: 'Journal of Cleaner Production · University of Guelph',
    year: 2019,
    volumePages: 'Vol. 228, pp. 1586–1599',
    category: 'Crop science',
    publicationType: 'Scientific review',
    evidenceType: 'Literature review',
    abstract:
      'Critical synthesis of global aquaponics literature examining biological nutrient imbalances, coupled versus decoupled system economics, pathogen control without copper/pesticides, and research gaps slowing commercial adoption.',
    keyFindings: [
      'Iron, potassium, and calcium deficiencies frequently limit plant yield in coupled systems without targeted mineral supplementation.',
      'Standardized reporting of water-use efficiency, FCR, and yield per square metre is lacking across many small experimental studies.',
      'Automated sensing and decoupled nutrient management represent high-priority research pathways for commercial reliability.',
    ],
    doi: '10.1016/j.jclepro.2019.04.290',
    sourceUrl: 'https://doi.org/10.1016/j.jclepro.2019.04.290',
    openAccess: false,
    bibtexKey: 'yep2019aquaponic',
  },
  {
    id: 'goddek-2015',
    title: 'Challenges of Sustainable and Commercial Aquaponics',
    authors: [
      'Simon Goddek',
      'Boris Delaide',
      'Utra Mankasingh',
      'Kristín Vala Ragnarsdóttir',
      'M. Haïssam Jijakli',
      'Ragnheiður I. Thorarinsdóttir',
    ],
    journalOrInstitution: 'Sustainability · Wageningen UR & University of Liège',
    year: 2015,
    volumePages: 'Vol. 7, Issue 4, pp. 4199–4224',
    category: 'Economics',
    publicationType: 'Scientific review',
    evidenceType: 'Literature review',
    abstract:
      'Open-access synthesis identifying the primary biological, technical, and socio-economic bottlenecks constraining commercial-scale aquaponics—spanning pH stabilization, nutrient mass balances, energy demand, and regulatory clarity.',
    keyFindings: [
      'Single-loop coupled designs force sub-optimal compromises between fish, microbial nitrifiers, and root nutrient availability.',
      'Techno-economic viability depends heavily on minimizing pumping head, optimizing heating demand, and targeting high-value crops.',
      'Calls for multi-disciplinary standardization combining aquaculture engineering, plant physiology, and automated control.',
    ],
    doi: '10.3390/su7044199',
    sourceUrl: 'https://doi.org/10.3390/su7044199',
    openAccess: true,
    openAccessNote: 'Open Access (MDPI)',
    bibtexKey: 'goddek2015challenges',
  },
  {
    id: 'palm-2018',
    title: 'Towards commercial aquaponics: a review of systems, designs, scales and nomenclature',
    authors: [
      'Harry Wilhelm Palm',
      'Ulrich Knaus',
      'Samuel Appelbaum',
      'Simon Goddek',
      'Sebastian Marcus Strauch',
      'Tycho Vermeulen',
      'M. Haïssam Jijakli',
      'Benz Kotzen',
    ],
    journalOrInstitution: 'Aquaculture International · University of Rostock & European Aquaponics Hub',
    year: 2018,
    volumePages: 'Vol. 26, pp. 813–842',
    category: 'Aquaculture',
    publicationType: 'Scientific review',
    evidenceType: 'Literature review',
    abstract:
      'Establishes standardized engineering nomenclature distinguishing domestic, demonstration, and commercial aquaponic scales, coupled versus decoupled designs, and multi-loop on-demand nutrient balancing.',
    keyFindings: [
      'Clarifies unambiguous classification across domestic (<50 m2), semi-commercial, and commercial (>200–1,000+ m2) aquaponics facilities.',
      'Demonstrates why decoupled systems (sRAS + hydroponics) allow independent optimization of RAS water chemistry and plant fertilization.',
      'Highlights the absence of unified yield-per-unit-input reporting across early commercial claims.',
    ],
    doi: '10.1007/s10499-018-0249-z',
    sourceUrl: 'https://doi.org/10.1007/s10499-018-0249-z',
    openAccess: true,
    openAccessNote: 'Open Access (Springer)',
    bibtexKey: 'palm2018towards',
  },
  {
    id: 'maucieri-2018',
    title: 'Life cycle assessment of a micro aquaponic system for educational purposes built using recovered material',
    authors: [
      'Carmelo Maucieri',
      'Andrea A. Forchino',
      'Carlo Nicoletto',
      'Ranka Junge',
      'Roberto Pastres',
      'Paolo Sambo',
      'Maurizio Borin',
    ],
    journalOrInstitution: 'Journal of Cleaner Production · University of Padova & ZHAW',
    year: 2018,
    volumePages: 'Vol. 172, pp. 3119–3127',
    category: 'Environmental engineering',
    publicationType: 'Experimental study',
    evidenceType: 'Experimental finding',
    abstract:
      'Evaluates embodied vs. operational environmental burdens of a small-scale aquaponics system built from recovered/reused materials, quantifying electricity dominance relative to material reuse.',
    keyFindings: [
      'Recovering structural tank and frame materials cuts upfront embodied construction impacts meaningfully at micro/educational scale.',
      'Continuous pump electricity rapidly dominates cumulative lifecycle impacts over multi-year operation if pump sizing is unoptimized.',
      'Supports circular-economy framing only when paired with energy-efficient hydraulic components.',
    ],
    doi: '10.1016/j.jclepro.2017.11.097',
    sourceUrl: 'https://doi.org/10.1016/j.jclepro.2017.11.097',
    openAccess: false,
    bibtexKey: 'maucieri2018life',
  },
  {
    id: 'love-2014',
    title: 'An International Survey of Aquaponics Practitioners',
    authors: ['David C. Love', 'Jill P. Fry', 'Laura Genello', 'Elizabeth S. Hill', 'J. Adam Frederick', 'Ximin Li', 'Ken Semmens'],
    journalOrInstitution: 'PLOS ONE · Johns Hopkins University',
    year: 2014,
    volumePages: '9(7): e102662',
    category: 'Economics',
    publicationType: 'Open research dataset',
    evidenceType: 'Commercial farm observation',
    abstract:
      'Open-access empirical dataset and survey covering 809 aquaponics practitioners across 43 countries, documenting species choices (tilapia 69%, leafy greens/herbs), media preferences, and system configurations.',
    keyFindings: [
      'Tilapia was the most commonly cultured species (69% of respondents), followed by ornamental fish, catfish, and trout.',
      'Basil (81%), salad greens (76%), and tomatoes (68%) dominated cultivated plant guilds.',
      'Media beds (86%) and floating raft DWC (46%) were the most widely deployed hydroponic subsystems among practitioners.',
    ],
    doi: '10.1371/journal.pone.0102662',
    sourceUrl: 'https://doi.org/10.1371/journal.pone.0102662',
    openAccess: true,
    openAccessNote: 'Open Access + Survey Dataset (PLOS ONE)',
    bibtexKey: 'love2014international',
  },
];

export function formatBibtex(pub: Publication): string {
  const authorStr = pub.authors.join(' and ');
  const isBook = pub.publicationType === 'Institutional monograph';
  const entryType = isBook ? 'book' : 'article';
  const containerField = isBook ? 'publisher' : 'journal';
  return `@${entryType}{${pub.bibtexKey},
  title = {${pub.title}},
  author = {${authorStr}},
  ${containerField} = {${pub.journalOrInstitution}},
  year = {${pub.year}},${pub.doi ? `\n  doi = {${pub.doi}},` : ''}
  url = {${pub.sourceUrl}}
}`;
}

export function formatApaCitation(pub: Publication): string {
  const authors =
    pub.authors.length > 3
      ? `${pub.authors[0]}, et al.`
      : pub.authors.join(', ');
  const doiSuffix = pub.doi ? ` https://doi.org/${pub.doi}` : ` ${pub.sourceUrl}`;
  return `${authors} (${pub.year}). ${pub.title}. ${pub.journalOrInstitution}${pub.volumePages ? `, ${pub.volumePages}` : ''}.${doiSuffix}`;
}
