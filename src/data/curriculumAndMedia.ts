import {
  AcademySubject,
  HealthyHabitItem,
  OrganHabitCard,
  VideoEntry,
} from '../types/medical';

export function extractYouTubeId(raw: string): string | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '');
    let candidate = '';
    if (host === 'youtu.be') {
      candidate = url.pathname.slice(1).split('/')[0] || '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (url.pathname === '/watch') {
        candidate = url.searchParams.get('v') || '';
      } else {
        const match = url.pathname.match(/^\/(?:embed|shorts|v)\/([A-Za-z0-9_-]{11})/);
        candidate = match ? match[1] : '';
      }
    }
    return /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

export const VIDEO_LIBRARY: VideoEntry[] = [
  {
    id: 'vid-heart-anatomy',
    title: 'Flow Through the Heart & Cardiac Chambers',
    channel: 'Khan Academy Medicine',
    category: 'Cardiology',
    duration: '8:11',
    youtubeId: '7XaftdE_h60',
    description: 'Step-by-step trace of deoxygenated and oxygenated blood passing through the four heart chambers and four valves.',
    relatedOrgans: ['heart', 'cardiovascular'],
  },
  {
    id: 'vid-blood-circulation',
    title: 'The Heart & Circulatory System — How They Work',
    channel: 'CrashCourse Anatomy & Physiology',
    category: 'Cardiovascular',
    duration: '10:15',
    youtubeId: '9fxm85Fy4sQ',
    description: 'Clear visual breakdown of systemic vs pulmonary circuits, blood pressure gradients, and vascular beds.',
    relatedOrgans: ['heart', 'cardiovascular', 'blood'],
  },
  {
    id: 'vid-brain-anatomy',
    title: 'Central Nervous System & Brain Regions',
    channel: 'CrashCourse Anatomy & Physiology',
    category: 'Neurology',
    duration: '10:07',
    youtubeId: 'q8NtmDrb_qo',
    description: 'Overview of cerebral lobes, cerebellum, brainstem, and how cortical networks process cognition and movement.',
    relatedOrgans: ['brain', 'spinal-cord'],
  },
  {
    id: 'vid-nervous-system',
    title: 'How Neurons Communicate — Action Potentials & Synapses',
    channel: 'CrashCourse Anatomy & Physiology',
    category: 'Neurology',
    duration: '11:42',
    youtubeId: 'OZG8M_ldA1M',
    description: 'Explains resting membrane potential, sodium-potassium depolarization spikes, and synaptic neurotransmission.',
    relatedOrgans: ['brain', 'nerves', 'spinal-cord'],
  },
  {
    id: 'vid-breathing',
    title: 'Respiratory System — Mechanics of Breathing & Gas Exchange',
    channel: 'CrashCourse Anatomy & Physiology',
    category: 'Pulmonology',
    duration: '9:39',
    youtubeId: 'bHZsvBdUC2I',
    description: 'Demonstrates Boyle’s Law diaphragm pressure changes, alveolar diffusion, and hemoglobin oxygen transport.',
    relatedOrgans: ['lungs', 'nose', 'throat'],
  },
  {
    id: 'vid-kidney-filtration',
    title: 'Urinary System & Nephron Filtration Explained',
    channel: 'CrashCourse Anatomy & Physiology',
    category: 'Nephrology',
    duration: '10:13',
    youtubeId: 'l128tW1H5a8',
    description: 'Walks through glomerular filtration, loop of Henle countercurrent multiplication, and ADH water balance.',
    relatedOrgans: ['kidneys', 'bladder'],
  },
  {
    id: 'vid-digestive-system',
    title: 'Digestive System — Stomach, Pancreas & Intestines',
    channel: 'CrashCourse Anatomy & Physiology',
    category: 'Gastroenterology',
    duration: '11:02',
    youtubeId: 'yIoTRGfcMqM',
    description: 'Traces mechanical churning, gastric HCl, pancreatic zymogens, and small intestinal villous absorption.',
    relatedOrgans: ['stomach', 'intestines', 'pancreas', 'teeth'],
  },
  {
    id: 'vid-liver-functions',
    title: 'What Does the Liver Do? Metabolism & Bile Synthesis',
    channel: 'TED-Ed / Medical Animation',
    category: 'Hepatology',
    duration: '5:08',
    youtubeId: 'wbh3SjzydnQ',
    description: 'Illustrated guide to portal blood processing, bile production, plasma protein synthesis, and detoxification.',
    relatedOrgans: ['liver', 'gallbladder'],
  },
  {
    id: 'vid-human-skeleton',
    title: 'The Skeletal System — Bones, Osteons & Remodeling',
    channel: 'CrashCourse Anatomy & Physiology',
    category: 'Orthopedics',
    duration: '10:37',
    youtubeId: 'rDGqiKuLYNI',
    description: 'Covers axial vs appendicular skeleton, compact osteons, trabecular marrow, and osteoblast/osteoclast remodeling.',
    relatedOrgans: ['bones'],
  },
  {
    id: 'vid-muscular-system',
    title: 'Muscles & Sliding Filament Contraction',
    channel: 'CrashCourse Anatomy & Physiology',
    category: 'Myology',
    duration: '10:25',
    youtubeId: 'Ktv-CaOt6UQ',
    description: 'Zooms inside muscle fascicles down to actin, myosin, troponin, calcium ions, and ATP cross-bridge cycling.',
    relatedOrgans: ['muscles'],
  },
  {
    id: 'vid-human-development',
    title: 'Human Embryonic & Fetal Development Milestones',
    channel: 'Nucleus Medical Media',
    category: 'Embryology',
    duration: '6:12',
    youtubeId: '8bhE2sM5aQ0',
    description: 'Visual timeline from fertilization and blastocyst implantation through organogenesis and fetal growth.',
    relatedOrgans: ['reproductive', 'brain', 'heart'],
  },
];

export const DAILY_HEALTHY_HABITS: HealthyHabitItem[] = [
  {
    id: 'habit-water',
    title: 'Drink Sufficient Clean Water',
    category: 'Hydration',
    impact: 'Supports renal filtration, blood plasma volume, joint lubrication, and cognitive alertness.',
    targetOrgans: ['kidneys', 'blood', 'brain'],
    dailyGoal: '2.0 – 3.0 liters (adjusted for climate & activity)',
  },
  {
    id: 'habit-diet',
    title: 'Eat a Balanced Whole-Food Diet',
    category: 'Nutrition',
    impact: 'Provides fiber for the gut microbiome, antioxidants for endothelium, and micronutrients for immunity.',
    targetOrgans: ['intestines', 'liver', 'heart'],
    dailyGoal: '5+ servings colorful vegetables/fruits, lean protein & whole grains',
  },
  {
    id: 'habit-exercise',
    title: 'Regular Physical Activity',
    category: 'Movement',
    impact: 'Strengthens myocardial stroke volume, insulin sensitivity, bone mineral density, and BDNF brain growth.',
    targetOrgans: ['heart', 'muscles', 'bones', 'brain'],
    dailyGoal: '30+ minutes moderate aerobic + 2x/wk resistance',
  },
  {
    id: 'habit-sleep',
    title: 'Get Sufficient Restorative Sleep',
    category: 'Recovery',
    impact: 'Enables hippocampal memory consolidation, glymphatic brain clearance, and hormonal balance.',
    targetOrgans: ['brain', 'immune', 'heart'],
    dailyGoal: '7 – 9 hours on a consistent sleep-wake schedule',
  },
  {
    id: 'habit-hygiene',
    title: 'Maintain Personal Hygiene',
    category: 'Prevention',
    impact: 'Keeps skin microbiome balanced and reduces superficial bacterial and fungal colonization.',
    targetOrgans: ['skin', 'immune'],
    dailyGoal: 'Daily gentle cleansing & clean clothing',
  },
  {
    id: 'habit-dental',
    title: 'Proper Dental Care',
    category: 'Oral Health',
    impact: 'Prevents enamel caries and periodontal inflammation linked to systemic vascular health.',
    targetOrgans: ['teeth', 'heart'],
    dailyGoal: 'Brush 2× daily with fluoride + floss once daily',
  },
  {
    id: 'habit-handwash',
    title: 'Thorough Handwashing',
    category: 'Infection Control',
    impact: 'Interrupts respiratory and fecal-oral viral and bacterial transmission before mucosal entry.',
    targetOrgans: ['lungs', 'intestines', 'immune'],
    dailyGoal: '20 seconds with soap before meals & after public transit',
  },
  {
    id: 'habit-sun',
    title: 'Protect Skin From Excess Sunlight',
    category: 'Photoprotection',
    impact: 'Prevents UV-induced keratinocyte/melanocyte DNA mutations and premature collagen breakdown.',
    targetOrgans: ['skin', 'eyes'],
    dailyGoal: 'Broad-spectrum SPF 30+ & UV-400 sunglasses outdoors',
  },
  {
    id: 'habit-no-tobacco',
    title: 'Avoid Tobacco & Harmful Substances',
    category: 'Toxin Avoidance',
    impact: 'Preserves alveolar elasticity, coronary endothelium, and hepatocyte metabolic resilience.',
    targetOrgans: ['lungs', 'heart', 'liver'],
    dailyGoal: 'Zero smoking, vaping, or illicit substance exposure',
  },
  {
    id: 'habit-stress',
    title: 'Manage Stress Effectively',
    category: 'Neuro-Endocrine',
    impact: 'Prevents chronic sympathetic and cortisol overload that elevates blood pressure and impairs immunity.',
    targetOrgans: ['brain', 'adrenal-glands', 'heart'],
    dailyGoal: '10–15 min mindful breathing, nature walk, or journaling',
  },
  {
    id: 'habit-posture',
    title: 'Maintain Good Posture & Ergonomics',
    category: 'Musculoskeletal',
    impact: 'Reduces intervertebral disc shear, optimizes diaphragmatic breathing excursion, and prevents nerve entrapment.',
    targetOrgans: ['spinal-cord', 'bones', 'muscles'],
    dailyGoal: 'Screen at eye level + hourly stand & stretch breaks',
  },
  {
    id: 'habit-checkups',
    title: 'Regular Preventive Health Checkups',
    category: 'Screening',
    impact: 'Detects silent hypertension, dyslipidemia, or glycemic shifts years before organ damage.',
    targetOrgans: ['heart', 'kidneys', 'eyes'],
    dailyGoal: 'Annual/periodic blood pressure, labs, dental & vision checks',
  },
];

export const ORGAN_HABIT_CARDS: OrganHabitCard[] = [
  {
    organSlug: 'heart',
    organName: 'Heart Health',
    accent: '#F43F5E',
    keyMetric: 'Target BP < 120/80 mmHg · 150 min/wk aerobic',
    topHabits: ['Brisk walking, cycling, or swimming 5 days/week', 'Olive oil, fatty fish, leafy greens, and whole oats', 'Manage chronic stress and sleep 7–9 hours'],
    avoidList: ['Tobacco smoke and vaping', 'Excess sodium and industrial trans fats'],
  },
  {
    organSlug: 'brain',
    organName: 'Brain Health',
    accent: '#8B5CF6',
    keyMetric: '7–9 hrs sleep · Helmet protection · Lifelong learning',
    topHabits: ['Deep consistent sleep for memory consolidation', 'Continuous mental challenge (reading, languages, music)', 'Social engagement and aerobic BDNF boost'],
    avoidList: ['Unprotected cycling/contact sports without helmets', 'Chronic sleep deprivation'],
  },
  {
    organSlug: 'lungs',
    organName: 'Lung Health',
    accent: '#06B6D4',
    keyMetric: 'Normal SpO₂ 95–100% · Clean indoor ventilation',
    topHabits: ['Deep diaphragmatic breathing & cardio stamina', 'Clean indoor air & HEPA filtration when air quality drops', 'Recommended seasonal vaccinations'],
    avoidList: ['Cigarettes, hookah, e-cigarettes, and biomass smoke', 'Unmasked occupational dust or solvent inhalation'],
  },
  {
    organSlug: 'kidneys',
    organName: 'Kidney Health',
    accent: '#10B981',
    keyMetric: 'Consistent hydration · Controlled BP & glucose',
    topHabits: ['Steady water intake throughout the day', 'Moderate sodium intake to ease glomerular pressure', 'Regular blood pressure & blood glucose checks'],
    avoidList: ['Frequent unmonitored high-dose NSAID painkillers', 'Chronic dehydration during heavy heat'],
  },
  {
    organSlug: 'liver',
    organName: 'Liver Health',
    accent: '#EAB308',
    keyMetric: 'Zero hepatotoxins · Balanced metabolic weight',
    topHabits: ['Whole-food Mediterranean-style nutrition', 'Daily physical movement to prevent steatosis', 'Hepatitis A & B vaccination'],
    avoidList: ['Excess alcohol consumption', 'Exceeding safe medication/acetaminophen limits'],
  },
  {
    organSlug: 'eyes',
    organName: 'Eye Health',
    accent: '#38BDF8',
    keyMetric: '20-20-20 screen rule · UV-400 protection',
    topHabits: ['Look 20 ft away for 20 sec every 20 min of screen work', 'Wear UV-blocking sunglasses outdoors', 'Eat leafy greens rich in lutein and zeaxanthin'],
    avoidList: ['Sleeping in daily contact lenses', 'Rubbing eyes vigorously or staring at unprotected UV'],
  },
  {
    organSlug: 'bones',
    organName: 'Bone Health',
    accent: '#CBD5E1',
    keyMetric: 'Weight-bearing resistance · Calcium + Vitamin D',
    topHabits: ['Resistance strength training and brisk walking', 'Calcium-rich foods (dairy, tofu, greens) + Vitamin D', 'Good spinal posture when lifting'],
    avoidList: ['Sedentary prolonged immobilization', 'Smoking (accelerates bone resorption)'],
  },
  {
    organSlug: 'skin',
    organName: 'Skin Health',
    accent: '#F59E0B',
    keyMetric: 'SPF 30+ daily · Barrier hydration',
    topHabits: ['Broad-spectrum sunscreen on exposed skin', 'Gentle pH-balanced cleansing and ceramide moisturizing', 'Annual skin checks for changing moles'],
    avoidList: ['Peak-hour UV tanning beds or sunburns', 'Harsh abrasive scrubs stripping the lipid barrier'],
  },
  {
    organSlug: 'intestines',
    organName: 'Digestive Health',
    accent: '#14B8A6',
    keyMetric: '25–38 g dietary fiber/day · Microbiome diversity',
    topHabits: ['Diverse vegetables, legumes, fruits, and fermented foods', 'Thorough chewing and unhurried meal times', 'Daily hydration and walking for motility'],
    avoidList: ['Chronic ultra-processed low-fiber diets', 'Unnecessary antibiotic overuse'],
  },
];

export const ACADEMY_SUBJECTS: AcademySubject[] = [
  {
    slug: 'anatomy',
    name: 'Anatomy',
    accent: '#06B6D4',
    summary: 'Gross regional, systemic, and surface structural organization of the human body.',
    chapters: [
      {
        id: 'anat-1',
        title: 'Anatomical Planes, Axes & Thoracic Mediastinum',
        notes: [
          'Standard anatomical position: standing upright, palms facing anteriorly, thumbs lateral.',
          'Sagittal plane divides left/right; coronal (frontal) divides anterior/posterior; transverse divides superior/inferior.',
          'Middle mediastinum houses the pericardial sac, heart, and roots of the great vessels flanked by pleural cavities.',
        ],
        keyDefinitions: [
          { term: 'Proximal vs Distal', meaning: 'Closer to vs farther from the trunk attachment of a limb.' },
          { term: 'Retroperitoneal', meaning: 'Organs lying posterior to the parietal peritoneum (kidneys, pancreas head/body, aorta, IVC).' },
        ],
      },
    ],
    flashcards: [
      { id: 'fc-anat-1', front: 'Which plane divides the body into anterior (front) and posterior (back) halves?', back: 'Coronal (Frontal) plane', difficulty: 'School' },
      { id: 'fc-anat-2', front: 'Name the three retroperitoneal digestive/urinary structures summarized in "SAD PUCKER".', back: 'Suprarenal (adrenal) glands, Aorta/IVC, Duodenum (2nd-4th parts), Pancreas, Ureters, Colon (asc/desc), Kidneys, Esophagus, Rectum', difficulty: 'MBBS' },
    ],
    mcqs: [
      {
        id: 'acad-anat-q1',
        difficulty: 'School',
        question: 'In standard anatomical position, how are the palms oriented?',
        options: ['Facing backward', 'Facing forward (anteriorly)', 'Facing inward toward thighs', 'Closed in fists'],
        correctIndex: 1,
        explanation: 'Anatomical position places the upper limbs at the sides with palms supinated facing anteriorly.',
      },
      {
        id: 'acad-anat-q2',
        difficulty: 'MBBS',
        question: 'Which vertebral level marks the bifurcation of the trachea (carina) and the sternal angle of Louis?',
        options: ['C6', 'T2', 'T4–T5', 'T12'],
        correctIndex: 2,
        explanation: 'The sternal angle (manubriosternal joint) corresponds posteriorly to the T4–T5 intervertebral disc, marking the carina and aortic arch boundary.',
      },
    ],
  },
  {
    slug: 'physiology',
    name: 'Physiology',
    accent: '#F43F5E',
    summary: 'Cellular transport, excitable membranes, cardiac output, respiration, and renal homeostasis.',
    chapters: [
      {
        id: 'phys-1',
        title: 'Homeostasis, Membrane Potentials & Cardiac Output',
        notes: [
          'Na⁺/K⁺-ATPase pumps 3 Na⁺ out and 2 K⁺ in per ATP hydrolyzed, maintaining negative resting membrane potential (~ -70 mV).',
          'Cardiac Output (CO) = Heart Rate (HR) × Stroke Volume (SV); stroke volume depends on preload, afterload, and contractility.',
          'Fick principle and Starling forces govern capillary fluid and gas exchange.',
        ],
        keyDefinitions: [
          { term: 'Frank-Starling Law', meaning: 'Greater end-diastolic ventricular stretch increases actin-myosin overlap and stroke volume up to physiological limits.' },
          { term: 'Mean Arterial Pressure (MAP)', meaning: 'Approx. Diastolic BP + 1/3 (Systolic BP − Diastolic BP), normally 70–100 mmHg.' },
        ],
      },
    ],
    flashcards: [
      { id: 'fc-phys-1', front: 'Formula for Cardiac Output (CO)?', back: 'CO = Heart Rate (bpm) × Stroke Volume (mL/beat) ≈ 5 L/min at rest', difficulty: 'Pre-Med' },
      { id: 'fc-phys-2', front: 'How many Na⁺ and K⁺ ions does the Na⁺/K⁺-ATPase pump move per cycle?', back: '3 Na⁺ out of the cell, 2 K⁺ into the cell (electrogenic active transport)', difficulty: 'MBBS' },
    ],
    mcqs: [
      {
        id: 'acad-phys-q1',
        difficulty: 'Pre-Med',
        question: 'If resting heart rate is 70 bpm and stroke volume is 70 mL, what is the cardiac output?',
        options: ['1.4 L/min', '4.9 L/min', '7.0 L/min', '14.0 L/min'],
        correctIndex: 1,
        explanation: '70 bpm × 70 mL = 4,900 mL/min = 4.9 L/min.',
      },
    ],
  },
  {
    slug: 'biochemistry',
    name: 'Biochemistry',
    accent: '#EAB308',
    summary: 'Enzymes, glycolysis, Krebs cycle, oxidative phosphorylation, and metabolic pathways.',
    chapters: [
      {
        id: 'bioc-1',
        title: 'Cellular Energetics & Fed vs Fasting Metabolism',
        notes: [
          'Glycolysis occurs in the cytosol, yielding 2 pyruvate, 2 net ATP, and 2 NADH per glucose.',
          'Mitochondrial Pyruvate Dehydrogenase, Citric Acid Cycle, and Electron Transport Chain generate ~30–32 ATP per glucose aerobically.',
          'Insulin activates glycogen synthase and glycolysis in the fed state; glucagon activates glycogenolysis and gluconeogenesis during fasting.',
        ],
        keyDefinitions: [
          { term: 'Rate-Limiting Enzyme of Glycolysis', meaning: 'Phosphofructokinase-1 (PFK-1), inhibited by high ATP/citrate and activated by AMP / F-2,6-BP.' },
        ],
      },
    ],
    flashcards: [
      { id: 'fc-bioc-1', front: 'Where in the cell do glycolysis and the Krebs (TCA) cycle take place?', back: 'Glycolysis: Cytosol; Krebs cycle: Mitochondrial matrix', difficulty: 'Pre-Med' },
    ],
    mcqs: [
      {
        id: 'acad-bioc-q1',
        difficulty: 'MBBS',
        question: 'Which enzyme catalyzes the committed rate-limiting step of glycolysis?',
        options: ['Hexokinase', 'Phosphofructokinase-1 (PFK-1)', 'Pyruvate kinase', 'Lactate dehydrogenase'],
        correctIndex: 1,
        explanation: 'PFK-1 converts fructose-6-phosphate to fructose-1,6-bisphosphate and is tightly regulated by cellular energy status.',
      },
    ],
  },
  {
    slug: 'pathology',
    name: 'Pathology',
    accent: '#EC4899',
    summary: 'Cellular adaptation, inflammation, hemodynamic injury, and neoplastic mechanisms.',
    chapters: [
      {
        id: 'path-1',
        title: 'Cellular Injury, Apoptosis vs Necrosis & Inflammation',
        notes: [
          'Cells adapt to stress via hypertrophy (larger cells), hyperplasia (more cells), atrophy (shrinkage), or metaplasia (cell-type switch).',
          'Apoptosis is programmed caspase-mediated cell death without membrane rupture; necrosis causes cell swelling, rupture, and inflammation.',
        ],
        keyDefinitions: [
          { term: 'Metaplasia', meaning: 'Reversible replacement of one mature differentiated cell type by another better suited to chronic stress (e.g., bronchial epithelium in smokers).' },
        ],
      },
    ],
    flashcards: [
      { id: 'fc-path-1', front: 'Key difference between Apoptosis and Necrosis?', back: 'Apoptosis is ATP-dependent programmed death with intact membranes and no inflammation; necrosis causes membrane lysis and inflammatory cascade.', difficulty: 'Pre-Med' },
    ],
    mcqs: [
      {
        id: 'acad-path-q1',
        difficulty: 'Pre-Med',
        question: 'Left ventricular wall thickening in response to chronic high blood pressure is an example of:',
        options: ['Atrophy', 'Hypertrophy', 'Metaplasia', 'Apoptosis'],
        correctIndex: 1,
        explanation: 'Adult cardiomyocytes cannot divide significantly, so they enlarge (hypertrophy) by adding sarcomeres in parallel.',
      },
    ],
  },
  {
    slug: 'pharmacology',
    name: 'Pharmacology',
    accent: '#8B5CF6',
    summary: 'Pharmacokinetics (ADME), pharmacodynamics, receptor agonists/antagonists, and autonomic drugs.',
    chapters: [
      {
        id: 'pharm-1',
        title: 'ADME Principles & Therapeutic Index',
        notes: [
          'Pharmacokinetics tracks Absorption, Distribution, Metabolism (hepatic Phase I/II), and Excretion (renal/biliary).',
          'Pharmacodynamics studies how drugs bind receptors (agonists, competitive antagonists, allosteric modulators) to produce cellular effects.',
        ],
        keyDefinitions: [
          { term: 'First-Pass Metabolism', meaning: 'Oral drugs absorbed into the portal vein undergo hepatic metabolism before reaching systemic circulation.' },
        ],
      },
    ],
    flashcards: [
      { id: 'fc-pharm-1', front: 'What does ADME stand for in pharmacokinetics?', back: 'Absorption, Distribution, Metabolism, Excretion', difficulty: 'School' },
    ],
    mcqs: [
      {
        id: 'acad-pharm-q1',
        difficulty: 'MBBS',
        question: 'Which parameter compares a drug’s median toxic dose (TD₅₀) to its median effective dose (ED₅₀)?',
        options: ['Bioavailability', 'Therapeutic Index', 'Half-life', 'Volume of distribution'],
        correctIndex: 1,
        explanation: 'Therapeutic Index = TD₅₀ / ED₅₀; a wider index indicates a greater safety margin.',
      },
    ],
  },
  {
    slug: 'microbiology',
    name: 'Microbiology',
    accent: '#10B981',
    summary: 'Bacteriology, virology, mycology, parasitology, and host-pathogen interactions.',
    chapters: [
      {
        id: 'micro-1',
        title: 'Gram-Positive vs Gram-Negative Cell Walls & Viral Replication',
        notes: [
          'Gram-positive bacteria possess a thick peptidoglycan layer retaining crystal violet stain; Gram-negative bacteria have a thin peptidoglycan layer plus an outer lipopolysaccharide (LPS) membrane.',
          'Viruses require host ribosomes to translate viral mRNA into capsid and polymerase proteins.',
        ],
        keyDefinitions: [
          { term: 'Peptidoglycan', meaning: 'Cross-linked sugar-peptide polymer forming bacterial cell walls, targeted by beta-lactam antibiotics.' },
        ],
      },
    ],
    flashcards: [
      { id: 'fc-micro-1', front: 'Why do Gram-negative bacteria stain pink/red on Gram stain?', back: 'Their thin peptidoglycan wall cannot retain crystal violet after alcohol decolorization, so they take up safranin counterstain.', difficulty: 'Pre-Med' },
    ],
    mcqs: [
      {
        id: 'acad-micro-q1',
        difficulty: 'School',
        question: 'Which bacterial cell structure is the target of penicillin and cephalosporin antibiotics?',
        options: ['Ribosomes only', 'Peptidoglycan cell wall synthesis', 'Mitochondria', 'Golgi apparatus'],
        correctIndex: 1,
        explanation: 'Beta-lactam antibiotics inhibit penicillin-binding proteins (transpeptidases) that cross-link bacterial peptidoglycan.',
      },
    ],
  },
  {
    slug: 'community-medicine',
    name: 'Community Medicine',
    accent: '#14B8A6',
    summary: 'Epidemiology, biostatistics, preventive levels, immunization, and public health.',
    chapters: [
      {
        id: 'comm-1',
        title: 'Incidence vs Prevalence & Levels of Prevention',
        notes: [
          'Incidence measures NEW cases over time (risk); Prevalence measures TOTAL existing cases at a point/period in time.',
          'Primary prevention stops disease before onset (vaccines, clean water); Secondary detects early disease (screening); Tertiary limits disability (rehabilitation).',
        ],
        keyDefinitions: [
          { term: 'Sensitivity vs Specificity', meaning: 'Sensitivity: true-positive rate (rules OUT when negative); Specificity: true-negative rate (rules IN when positive).' },
        ],
      },
    ],
    flashcards: [
      { id: 'fc-comm-1', front: 'Distinguish Primary, Secondary, and Tertiary prevention.', back: 'Primary: prevent occurrence (immunization); Secondary: early detection (screening); Tertiary: reduce complications (rehab).', difficulty: 'Pre-Med' },
    ],
    mcqs: [
      {
        id: 'acad-comm-q1',
        difficulty: 'Pre-Med',
        question: 'Routine mammography or Pap screening in asymptomatic individuals represents which level of prevention?',
        options: ['Primordial', 'Primary', 'Secondary', 'Tertiary'],
        correctIndex: 2,
        explanation: 'Screening detects subclinical disease early to enable prompt intervention—the hallmark of secondary prevention.',
      },
    ],
  },
  {
    slug: 'medical-terminology',
    name: 'Medical Terminology',
    accent: '#38BDF8',
    summary: 'Greek and Latin anatomical roots, prefixes, and diagnostic/surgical suffixes.',
    chapters: [
      {
        id: 'term-1',
        title: 'Decoding Roots, Prefixes & Suffixes',
        notes: [
          'Roots name the organ: cardi- (heart), neuro- (nerve), nephr-/ren- (kidney), hepat- (liver), pulmon-/pneum- (lung), gastr- (stomach).',
          'Suffixes name the condition or procedure: -itis (inflammation), -ectomy (surgical removal), -scopy (visual exam), -pathy (disease), -megaly (enlargement).',
          'Prefixes indicate degree or location: hyper- (excess), hypo- (deficient), brady- (slow), tachy- (fast), peri- (around).',
        ],
        keyDefinitions: [
          { term: 'Bradycardia vs Tachycardia', meaning: 'Slow resting heart rate (<60 bpm) vs fast resting heart rate (>100 bpm).' },
        ],
      },
    ],
    flashcards: [
      { id: 'fc-term-1', front: 'Decode: Nephrolithiasis', back: 'Nephr/o (kidney) + lith (stone) + -iasis (condition) = kidney stone formation', difficulty: 'School' },
      { id: 'fc-term-2', front: 'Decode: Hepatomegaly', back: 'Hepat/o (liver) + -megaly (enlargement) = enlarged liver', difficulty: 'School' },
    ],
    mcqs: [
      {
        id: 'acad-term-q1',
        difficulty: 'School',
        question: 'What does the medical suffix "-itis" always signify?',
        options: ['Surgical removal', 'Inflammation', 'Tumor', 'Visual imaging'],
        correctIndex: 1,
        explanation: 'For example, gastritis = stomach inflammation; hepatitis = liver inflammation; nephritis = kidney inflammation.',
      },
    ],
  },
  {
    slug: 'clinical-examination',
    name: 'Basic Clinical Examination',
    accent: '#F59E0B',
    summary: 'Core bedside diagnostic workflow: inspection, palpation, percussion, auscultation, and vital signs.',
    chapters: [
      {
        id: 'clin-1',
        title: 'The Four Pillars & Vital Signs Baseline',
        notes: [
          'Standard exam sequence: Inspection → Palpation → Percussion → Auscultation (exception: Abdomen uses Inspection → Auscultation → Percussion → Palpation so palpation does not alter bowel sounds).',
          'Core adult vital signs: Temperature (~36.5–37.5 °C), Pulse (60–100 bpm), Respiratory Rate (12–20/min), Blood Pressure (<120/80 mmHg), SpO₂ (95–100%).',
        ],
        keyDefinitions: [
          { term: 'Auscultation', meaning: 'Listening to internal heart, lung, vascular, or bowel sounds using a stethoscope.' },
        ],
      },
    ],
    flashcards: [
      { id: 'fc-clin-1', front: 'Why is auscultation performed BEFORE palpation during an abdominal exam?', back: 'Palpation can stimulate or alter bowel peristalsis sounds or cause guarding before baseline sounds are heard.', difficulty: 'MBBS' },
    ],
    mcqs: [
      {
        id: 'acad-clin-q1',
        difficulty: 'Pre-Med',
        question: 'Which normal adult vital sign range corresponds to resting respiratory rate?',
        options: ['4–8 breaths/min', '12–20 breaths/min', '35–45 breaths/min', '60–100 breaths/min'],
        correctIndex: 1,
        explanation: 'A healthy resting adult typically breathes 12 to 20 times per minute.',
      },
    ],
  },
  {
    slug: 'medical-imaging',
    name: 'Medical Imaging Basics',
    accent: '#A855F7',
    summary: 'How X-ray, CT, MRI, Ultrasound, and PET visualize internal human anatomy non-invasively.',
    chapters: [
      {
        id: 'img-1',
        title: 'Choosing the Right Modality: Density, Hydrogen Spin & Sound Waves',
        notes: [
          'X-ray & CT rely on differential X-ray attenuation: air appears black, soft tissue gray, bone/calcium bright white.',
          'Ultrasound uses high-frequency sound waves with zero ionizing radiation—ideal for pregnancy, gallbladder, heart (echo), and kidneys.',
          'MRI aligns hydrogen protons in a strong magnetic field—delivering superior soft-tissue contrast for brain, spinal cord, and joint cartilage without ionizing radiation.',
        ],
        keyDefinitions: [
          { term: 'Hounsfield Unit (HU)', meaning: 'Quantitative CT radiodensity scale (Air = -1000, Water = 0, Cortical Bone ≈ +1000).' },
        ],
      },
    ],
    flashcards: [
      { id: 'fc-img-1', front: 'Which common imaging modalities use ZERO ionizing radiation?', back: 'Ultrasound (sound waves) and MRI (magnetic fields + radiofrequency pulses)', difficulty: 'School' },
    ],
    mcqs: [
      {
        id: 'acad-img-q1',
        difficulty: 'Pre-Med',
        question: 'Which imaging modality offers the highest soft-tissue contrast for evaluating brain parenchyma and spinal discs without ionizing radiation?',
        options: ['Plain X-ray', 'MRI', 'Fluoroscopy', 'Bone scan'],
        correctIndex: 1,
        explanation: 'MRI distinguishes gray matter, white matter, CSF, and intervertebral discs via T1/T2 proton relaxation without X-rays.',
      },
    ],
  },
];
