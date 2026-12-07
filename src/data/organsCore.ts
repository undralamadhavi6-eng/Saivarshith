import { OrganData } from '../types/medical';

export const ORGANS_CORE: OrganData[] = [
  {
    slug: 'heart',
    name: 'Heart',
    specialty: 'Cardiology',
    specialtySlug: 'cardiology',
    system: 'Cardiovascular System',
    systemSlug: 'cardiovascular',
    modelType: 'heart',
    imageUrl: '/src/assets/images/cardiology_heart_anatomy_1796224177792.jpg',
    theme: {
      primary: '#F43F5E',
      secondary: '#FB7185',
      glow: 'rgba(244, 63, 94, 0.38)',
      gradientFrom: '#4C0519',
      gradientTo: '#090D16',
      badgeText: '#FDA4AF',
    },
    tagline: 'Four-chambered muscular pump driving systemic and pulmonary circulation.',
    introduction:
      'The human heart is a hollow, fist-sized fibromuscular organ that contracts continuously—roughly 100,000 times per day—to propel oxygenated blood to every cell and return deoxygenated blood to the lungs for gas exchange.',
    location: {
      region: 'Middle mediastinum of the thoracic cavity',
      cavity: 'Pericardial sac between the left and right lungs',
      landmarks: 'Posterior to the sternum and costal cartilages of ribs 2–6; apex points inferiorly, anteriorly, and to the left (5th intercostal space, midclavicular line).',
      xPct: 53,
      yPct: 30,
      view: 'front',
    },
    detailedAnatomy:
      'Enclosed within a double-walled fibrous and serous pericardium, the heart wall consists of three layers: the outer epicardium, thick contractile myocardium (cardiac muscle arranged in helical bundles), and inner smooth endocardium. Internally, an interatrial and interventricular septum separates oxygen-poor blood on the right from oxygen-rich blood on the left, while four unidirectional valves prevent regurgitation during pressure changes.',
    mainParts: [
      {
        name: 'Right Atrium & Right Ventricle',
        latinName: 'Atrium dextrum / Ventriculus dexter',
        role: 'Pulmonary Pump',
        details: 'Receives venous blood via the superior and inferior vena cava and pumps it through the pulmonary valve into the lungs at lower pressure (~25 mmHg systolic).',
      },
      {
        name: 'Left Atrium & Left Ventricle',
        latinName: 'Atrium sinistrum / Ventriculus sinister',
        role: 'Systemic Pump',
        details: 'Receives freshly oxygenated blood from four pulmonary veins; the thick-walled left ventricle generates ~120 mmHg systolic pressure to eject blood through the aorta.',
      },
      {
        name: 'Four Cardiac Valves',
        latinName: 'Valvae tricuspidalis, pulmonalis, mitralis, aortica',
        role: 'Unidirectional Flow Control',
        details: 'Atrioventricular valves (tricuspid and mitral/bicuspid) are anchored by chordae tendineae and papillary muscles; semilunar valves (pulmonary and aortic) close passively against backflow.',
      },
      {
        name: 'Electrical Conduction System',
        latinName: 'Nodus sinuatrialis → Fasciculus atrioventricularis',
        role: 'Pacemaker & Synchronization',
        details: 'SA node initiates impulses (~60–100 bpm), pauses briefly at the AV node for ventricular filling, then conducts rapidly via the Bundle of His and Purkinje fibers.',
      },
      {
        name: 'Great Vessels & Coronary Arteries',
        latinName: 'Aorta, Venae cavae, Arteriae coronariae',
        role: 'Conduits & Myocardial Perfusion',
        details: 'Right and left coronary arteries branch from the aortic root right above the aortic valve to perfuse heart muscle predominantly during diastole.',
      },
    ],
    functions: [
      'Generates systemic arterial blood pressure to perfuse organs and tissues.',
      'Routes deoxygenated venous blood to the pulmonary capillary bed for CO₂ removal and O₂ uptake.',
      'Maintains one-way blood flow across four pressure gradients via synchronized valve closure.',
      'Adjusts cardiac output (Heart Rate × Stroke Volume) dynamically via autonomic nerves and hormones.',
      'Secretes Atrial Natriuretic Peptide (ANP) when stretched to help regulate blood volume and sodium.',
    ],
    howItWorksSteps: [
      {
        step: 1,
        title: 'SA Node Firing & Atrial Contraction (Late Diastole)',
        detail: 'The sinoatrial node fires an action potential across both atria, topping off ventricular filling through open tricuspid and mitral valves.',
      },
      {
        step: 2,
        title: 'Isovolumetric Contraction & S1 ("Lub")',
        detail: 'Purkinje fibers depolarize both ventricles from apex upward; rising pressure snaps AV valves shut, producing the first heart sound (S1).',
      },
      {
        step: 3,
        title: 'Ventricular Ejection (Systole)',
        detail: 'Right ventricle ejects blood through the pulmonary valve to the lungs (pulmonary circulation); left ventricle ejects through the aortic valve to the body (systemic circulation).',
      },
      {
        step: 4,
        title: 'Isovolumetric Relaxation & S2 ("Dub")',
        detail: 'As ventricles repolarize and pressure drops below aortic/pulmonary pressure, semilunar valves snap shut (S2) and passive filling begins anew.',
      },
    ],
    connectedOrgans: [
      { slug: 'lungs', name: 'Lungs', relationship: 'Pulmonary circulation exchanges CO₂ for O₂ before returning blood to the left atrium.' },
      { slug: 'kidneys', name: 'Kidneys', relationship: 'Receive ~20–25% of cardiac output and regulate blood volume and arterial pressure via renin-angiotensin.' },
      { slug: 'brain', name: 'Brain', relationship: 'Medulla oblongata modulates heart rate and contractility; relies on continuous cerebral perfusion.' },
      { slug: 'cardiovascular', name: 'Blood Vessels', relationship: 'Arteries, capillaries, and veins complete the closed vascular circuit.' },
    ],
    diseases: [
      {
        name: 'Coronary Artery Disease (CAD)',
        category: 'Vascular Pathology',
        mechanism: 'Atherosclerotic plaque narrows coronary arteries, reducing myocardial oxygen supply during exertion or triggering acute thrombosis (myocardial infarction).',
      },
      {
        name: 'Cardiac Arrhythmias (e.g., Atrial Fibrillation)',
        category: 'Electrical Pathology',
        mechanism: 'Disorganized electrical firing replaces coordinated SA-node pacing, reducing atrial kick and increasing stasis risk.',
      },
      {
        name: 'Heart Failure',
        category: 'Pump Dysfunction',
        mechanism: 'Impaired ventricular ejection (HFrEF) or impaired relaxation/filling (HFpEF) prevents cardiac output from meeting metabolic demand.',
      },
      {
        name: 'Valvular Heart Disease',
        category: 'Structural Pathology',
        mechanism: 'Calcific stenosis narrows valve opening or regurgitation allows backward leakage, increasing chamber workload.',
      },
    ],
    symptomsExplained: [
      {
        symptom: 'Exertional Chest Discomfort (Angina)',
        physiologicalCause: 'Transient myocardial ischemia stimulates cardiac nociceptors when oxygen demand exceeds narrowed coronary supply.',
      },
      {
        symptom: 'Shortness of Breath (Dyspnea)',
        physiologicalCause: 'Elevated left atrial pressure backs up into pulmonary capillaries, stiffening lung tissue and impairing gas transfer.',
      },
      {
        symptom: 'Palpitations',
        physiologicalCause: 'Heightened awareness of premature beats, rapid heart rates, or irregular rhythm intervals.',
      },
    ],
    diagnosisMethods: [
      'Cardiac auscultation for S1/S2 splitting, murmurs, and gallops',
      'Blood pressure measurement across systemic vascular beds (normal resting <120/80 mmHg)',
      '12-lead Surface Electrocardiography (ECG) to map depolarization/repolarization vectors',
      'Transthoracic Echocardiography (ultrasound) for ejection fraction and valve motion',
    ],
    medicalTests: [
      { test: '12-Lead ECG', purpose: 'Measures P wave (atrial), QRS complex (ventricular depolarization), and T wave (repolarization).' },
      { test: 'Echocardiogram', purpose: 'Quantifies left ventricular ejection fraction (normal ~55–70%) and valve gradients.' },
      { test: 'Cardiac Troponin I/T', purpose: 'Sensitive blood biomarker released during cardiomyocyte injury.' },
      { test: 'Coronary Angiography / CTCA', purpose: 'Visualizes luminal narrowing inside the coronary arterial tree.' },
    ],
    preventionHabits: [
      '150+ minutes per week of moderate aerobic physical activity to strengthen stroke volume.',
      'Diet rich in vegetables, whole grains, legumes, and unsaturated fats while limiting trans fats and excess sodium.',
      'Complete avoidance of tobacco smoke and vaping aerosols that injure vascular endothelium.',
      'Periodic monitoring of blood pressure, fasting lipids, and blood glucose.',
    ],
    interestingFacts: [
      'A healthy adult heart pumps approximately 7,000–7,500 liters of blood every single day.',
      'Cardiac muscle cells contain extraordinarily dense mitochondria (~30–35% of cell volume) to sustain lifelong aerobic contraction without fatigue.',
      'Normal resting heart rate spans 60–100 bpm; endurance athletes often have resting rates around 40–55 bpm due to increased stroke volume.',
    ],
    terminology: [
      { term: 'Systole', pronunciation: 'SIS-tuh-lee', definition: 'Phase of cardiac muscle contraction and chamber blood ejection.' },
      { term: 'Diastole', pronunciation: 'dy-AS-tuh-lee', definition: 'Phase of myocardial relaxation and passive/active chamber refilling.' },
      { term: 'Cardiac Output', pronunciation: 'KAR-dee-ak OUT-put', definition: 'Total blood volume pumped per minute (Heart Rate × Stroke Volume, ~5 L/min at rest).' },
      { term: 'Myocardium', pronunciation: 'my-oh-KAR-dee-um', definition: 'Middle striated involuntary muscle wall responsible for heart contraction.' },
    ],
    relatedVideoIds: ['vid-heart-anatomy', 'vid-blood-circulation'],
    quiz: [
      {
        id: 'heart-q1',
        difficulty: 'School',
        question: 'Which heart chamber has the thickest muscular wall because it pumps blood to the entire body?',
        options: ['Right Atrium', 'Right Ventricle', 'Left Atrium', 'Left Ventricle'],
        correctIndex: 3,
        explanation: 'The left ventricle generates ~120 mmHg pressure to overcome high systemic vascular resistance through the aorta.',
      },
      {
        id: 'heart-q2',
        difficulty: 'Pre-Med',
        question: 'Where does the normal physiological electrical impulse of the heart originate?',
        options: ['AV Node', 'Sinoatrial (SA) Node', 'Purkinje Fibers', 'Bundle of His'],
        correctIndex: 1,
        explanation: 'The SA node in the upper right atrium has the fastest intrinsic automaticity (~60–100 bpm), acting as the natural pacemaker.',
      },
      {
        id: 'heart-q3',
        difficulty: 'MBBS',
        question: 'During which phase of the cardiac cycle do the coronary arteries receive the majority of left ventricular myocardial blood flow?',
        options: ['Isovolumetric contraction', 'Rapid ventricular ejection', 'Ventricular diastole', 'Atrial systole only'],
        correctIndex: 2,
        explanation: 'During systole, intramural ventricular pressure compresses subendocardial coronary vessels; relaxation during diastole restores forward coronary perfusion.',
      },
    ],
    relatedSpecialties: [
      { slug: 'cardiology', name: 'Cardiology' },
      { slug: 'radiology', name: 'Radiology' },
    ],
    references: [
      { source: 'NIH / NHLBI', title: 'How the Heart Works', url: 'https://www.nhlbi.nih.gov/health/heart' },
      { source: 'MedlinePlus', title: 'Heart Anatomy & Cardiovascular Health', url: 'https://medlineplus.gov/heartdiseases.html' },
      { source: 'NCBI Bookshelf', title: 'Anatomy, Thorax, Heart', url: 'https://www.ncbi.nlm.nih.gov/books/NBK470256/' },
    ],
  },
  {
    slug: 'brain',
    name: 'Brain',
    specialty: 'Neurology',
    specialtySlug: 'neurology',
    system: 'Nervous System',
    systemSlug: 'nervous',
    modelType: 'brain',
    imageUrl: '/assets/aistudio/file_00000000175c8208833983c6bdfd0b39_c1a960fa.webp',
    theme: {
      primary: '#8B5CF6',
      secondary: '#38BDF8',
      glow: 'rgba(139, 92, 246, 0.38)',
      gradientFrom: '#2E1065',
      gradientTo: '#090D16',
      badgeText: '#DDD6FE',
    },
    tagline: 'Command center of cognition, sensory integration, emotion, memory, and autonomic survival.',
    introduction:
      'Containing roughly 86 billion neurons interconnected by trillions of synapses, the human brain integrates sensory inputs, coordinates movement, regulates vital involuntary rhythms, and enables consciousness, language, memory, and emotion.',
    location: {
      region: 'Cranial cavity inside the neurocranium',
      cavity: 'Protected by skull bones, three meningeal layers, and cerebrospinal fluid (CSF)',
      landmarks: 'Superior to the foramen magnum where the brainstem continues into the spinal cord.',
      xPct: 50,
      yPct: 8,
      view: 'front',
    },
    detailedAnatomy:
      'The brain divides into three major structural regions: the cerebrum (two folded hemispheres joined by the corpus callosum), the cerebellum tucked beneath the occipital lobes, and the brainstem (midbrain, pons, medulla oblongata). Gray matter (neuronal cell bodies) forms the outer cerebral cortex and deep basal nuclei, while myelinated white matter tracts link distant cortical regions at high speed.',
    mainParts: [
      {
        name: 'Frontal Lobe',
        latinName: 'Lobus frontalis',
        role: 'Executive Function & Motor Control',
        details: 'Governs planning, decision-making, impulse control, working memory, Broca speech production, and voluntary movement via the primary motor cortex.',
      },
      {
        name: 'Parietal Lobe',
        latinName: 'Lobus parietalis',
        role: 'Somatosensory Processing & Spatial Awareness',
        details: 'Integrates touch, temperature, pain, proprioception, spatial orientation, and mathematical reasoning.',
      },
      {
        name: 'Temporal Lobe',
        latinName: 'Lobus temporalis',
        role: 'Auditory Processing & Memory',
        details: 'Houses primary auditory cortex, Wernicke language comprehension area, and deep medial structures (hippocampus, amygdala) vital for memory and emotion.',
      },
      {
        name: 'Occipital Lobe',
        latinName: 'Lobus occipitalis',
        role: 'Visual Processing',
        details: 'Receives optic radiation signals from the thalamus to decode shape, motion, depth, and color.',
      },
      {
        name: 'Cerebellum & Brainstem',
        latinName: 'Cerebellum & Truncus encephali',
        role: 'Balance, Coordination & Vital Autonomic Control',
        details: 'Cerebellum fine-tunes posture and motor precision; midbrain, pons, and medulla regulate breathing, heart rate, blood pressure, and sleep-wake arousal.',
      },
    ],
    functions: [
      'Processes multisensory information (vision, hearing, touch, taste, smell, balance).',
      'Executes voluntary skilled motor commands and subconscious postural balance.',
      'Consolidates short-term experiences into long-term declarative and procedural memory during sleep.',
      'Generates emotional appraisal and social cognition via limbic-prefrontal networks.',
      'Maintains homeostasis (temperature, thirst, circadian rhythms, respiration) via hypothalamus and brainstem.',
    ],
    howItWorksSteps: [
      {
        step: 1,
        title: 'Action Potential Generation',
        detail: 'Voltage-gated sodium channels open in a neuron axon hillock when excitatory inputs cross threshold (-55 mV), propagating an electrical spike.',
      },
      {
        step: 2,
        title: 'Synaptic Neurotransmission',
        detail: 'Calcium influx at the axon terminal releases neurotransmitters (e.g., glutamate, GABA, dopamine) across the 20–40 nm synaptic cleft.',
      },
      {
        step: 3,
        title: 'Network Integration & Plasticity',
        detail: 'Cortical columns and thalamic relay circuits filter signals; repeated co-activation strengthens synapses (Long-Term Potentiation) to encode learning.',
      },
      {
        step: 4,
        title: 'Sleep Glymphatic Clearance & Consolidation',
        detail: 'During slow-wave and REM sleep, neural networks replay memory traces and CSF flow clears metabolic byproducts.',
      },
    ],
    connectedOrgans: [
      { slug: 'spinal-cord', name: 'Spinal Cord', relationship: 'Conveys ascending sensory tracts and descending motor commands between brain and body.' },
      { slug: 'eyes', name: 'Eyes', relationship: 'Optic nerves project directly to the lateral geniculate nucleus and occipital cortex.' },
      { slug: 'ears', name: 'Ears', relationship: 'Vestibulocochlear nerve carries hearing and balance signals to brainstem and temporal lobe.' },
      { slug: 'heart', name: 'Heart', relationship: 'Brainstem autonomic centers regulate heart rate while consuming ~15–20% of resting cardiac output.' },
    ],
    diseases: [
      {
        name: 'Ischemic & Hemorrhagic Stroke',
        category: 'Cerebrovascular',
        mechanism: 'Arterial occlusion or vessel rupture interrupts oxygen and glucose delivery, causing focal neurological deficits.',
      },
      {
        name: 'Epilepsy',
        category: 'Network Excitability',
        mechanism: 'Abnormal hypersynchronous cortical neuronal firing produces recurrent seizures.',
      },
      {
        name: 'Neurodegenerative Disorders (Alzheimer / Parkinson)',
        category: 'Progressive Neuronal Loss',
        mechanism: 'Misfolded protein accumulation and progressive loss of cholinergic hippocampal or dopaminergic nigral neurons.',
      },
      {
        name: 'Migraine',
        category: 'Neurovascular',
        mechanism: 'Cortical spreading depression and trigeminovascular sensory sensitization cause pulsatile headache and aura.',
      },
    ],
    symptomsExplained: [
      {
        symptom: 'Unilateral Weakness or Facial Droop',
        physiologicalCause: 'Interruption of contralateral primary motor cortex or corticospinal tract fibers.',
      },
      {
        symptom: 'Memory Consolidation Impairment',
        physiologicalCause: 'Disruption of hippocampal-neocortical encoding circuits or severe chronic sleep deprivation.',
      },
      {
        symptom: 'Ataxia (Unsteady Gait)',
        physiologicalCause: 'Cerebellar or vestibular pathway dysfunction impairing real-time motor error correction.',
      },
    ],
    diagnosisMethods: [
      'Systematic cranial nerve, motor strength, reflex, sensory, and cerebellar neurological exam',
      'Non-contrast CT scan for rapid acute hemorrhage triage',
      'Magnetic Resonance Imaging (MRI) for high-resolution soft-tissue and white-matter detail',
      'Electroencephalography (EEG) to record cortical electrical rhythms',
    ],
    medicalTests: [
      { test: 'Brain MRI / MRA', purpose: 'Visualizes cortical anatomy, demyelination, ischemia, and cerebral vasculature.' },
      { test: 'Electroencephalogram (EEG)', purpose: 'Detects epileptiform spikes and sleep architecture stages.' },
      { test: 'Lumbar Puncture (CSF Analysis)', purpose: 'Evaluates cerebrospinal fluid pressure, infection, or inflammatory markers.' },
    ],
    preventionHabits: [
      'Prioritize 7–9 hours of consistent restorative sleep for memory and metabolic clearance.',
      'Regular aerobic exercise increases Brain-Derived Neurotrophic Factor (BDNF) and hippocampal perfusion.',
      'Protect cranial health by wearing helmets during cycling/contact sports and managing blood pressure.',
      'Engage in lifelong cognitive learning, social connection, and omega-3 rich nutrition.',
    ],
    interestingFacts: [
      'Despite accounting for only ~2% of body mass, the brain consumes ~20% of total resting oxygen and glucose.',
      'Brain tissue itself has no pain receptors; headaches arise from meninges, scalp muscles, and intracranial blood vessels.',
      'Rapid neural myelination continues through adolescence and prefrontal maturation into the mid-twenties.',
    ],
    terminology: [
      { term: 'Neuron', pronunciation: 'NYOOR-on', definition: 'Electrically excitable nerve cell specialized for rapid signal transmission.' },
      { term: 'Synapse', pronunciation: 'SIN-aps', definition: 'Specialized junction where chemical or electrical signals pass from one neuron to another.' },
      { term: 'Neuroplasticity', pronunciation: 'nyoor-oh-plas-TIS-ih-tee', definition: 'Lifelong capacity of the brain to reorganize synaptic connections with experience or recovery.' },
      { term: 'Blood-Brain Barrier', pronunciation: 'blud brayn BAIR-ee-er', definition: 'Selective endothelial tight-junction interface shielding brain parenchyma from circulating toxins.' },
    ],
    relatedVideoIds: ['vid-brain-anatomy', 'vid-nervous-system'],
    quiz: [
      {
        id: 'brain-q1',
        difficulty: 'School',
        question: 'Which cerebral lobe is primarily responsible for processing visual information?',
        options: ['Frontal Lobe', 'Temporal Lobe', 'Occipital Lobe', 'Parietal Lobe'],
        correctIndex: 2,
        explanation: 'The occipital lobe at the posterior pole of the cerebrum contains the primary and associative visual cortices.',
      },
      {
        id: 'brain-q2',
        difficulty: 'Pre-Med',
        question: 'Which structure coordinates motor precision, posture, and balance?',
        options: ['Cerebellum', 'Corpus Callosum', 'Amygdala', 'Pituitary Gland'],
        correctIndex: 0,
        explanation: 'The cerebellum compares intended motor commands with proprioceptive feedback to smooth out movement and maintain balance.',
      },
      {
        id: 'brain-q3',
        difficulty: 'MBBS',
        question: 'Which deep temporal lobe structure is essential for consolidating new episodic declarative memories?',
        options: ['Substantia nigra', 'Hippocampus', 'Pons', 'Pineal gland'],
        correctIndex: 1,
        explanation: 'Bilateral hippocampal damage prevents the consolidation of new long-term declarative memories while preserving older memories.',
      },
    ],
    relatedSpecialties: [
      { slug: 'neurology', name: 'Neurology' },
      { slug: 'radiology', name: 'Radiology' },
    ],
    references: [
      { source: 'NIH / NINDS', title: 'Brain Basics: Know Your Brain', url: 'https://www.ninds.nih.gov/health-information/public-education/brain-basics/brain-basics-know-your-brain' },
      { source: 'MedlinePlus', title: 'Brain and Nerves', url: 'https://medlineplus.gov/brainandnerves.html' },
      { source: 'NCBI Bookshelf', title: 'Neuroanatomy, Cerebral Cortex', url: 'https://www.ncbi.nlm.nih.gov/books/NBK537247/' },
    ],
  },
  {
    slug: 'lungs',
    name: 'Lungs',
    specialty: 'Pulmonology',
    specialtySlug: 'pulmonology',
    system: 'Respiratory System',
    systemSlug: 'respiratory',
    modelType: 'lungs',
    imageUrl: '/src/assets/images/pulmonology_lungs_alveoli_1796224178417.jpg',
    theme: {
      primary: '#06B6D4',
      secondary: '#2DD4BF',
      glow: 'rgba(6, 182, 212, 0.38)',
      gradientFrom: '#083344',
      gradientTo: '#090D16',
      badgeText: '#A5F3FC',
    },
    tagline: 'Paired spongy gas-exchange organs delivering oxygen to blood and clearing carbon dioxide.',
    introduction:
      'The lungs form the central exchange interface of the respiratory system, drawing air across ~300–500 million microscopic alveoli so oxygen diffuses into red blood cells while carbon dioxide exits with every exhalation.',
    location: {
      region: 'Lateral compartments of the thoracic cavity',
      cavity: 'Enclosed within double-layered pleural membranes on either side of the mediastinum',
      landmarks: 'Extend from just above the first rib (apex) down to the dome of the diaphragm (base).',
      xPct: 44,
      yPct: 28,
      view: 'front',
    },
    detailedAnatomy:
      'The right lung has three lobes (superior, middle, inferior) separated by horizontal and oblique fissures, whereas the slightly smaller left lung has two lobes and a cardiac notch accommodating the heart. Conducting airways branch dichotomously from the trachea into primary bronchi, lobar bronchi, bronchioles, and terminal respiratory bronchioles ending in alveolar sacs wrapped in dense pulmonary capillaries.',
    mainParts: [
      {
        name: 'Right & Left Lungs (Lobes & Pleura)',
        latinName: 'Pulmo dexter et sinister',
        role: 'Ventilation Housing',
        details: 'Right lung (3 lobes) handles ~55% of ventilation; left lung (2 lobes) creates space for the left cardiac border.',
      },
      {
        name: 'Trachea, Bronchi & Bronchioles',
        latinName: 'Trachea et Bronchi',
        role: 'Conducting Airway Tree',
        details: 'C-shaped hyaline cartilage rings keep the trachea patent; smooth muscle in bronchioles regulates airway resistance.',
      },
      {
        name: 'Alveoli & Respiratory Membrane',
        latinName: 'Alveoli pulmonis',
        role: 'Gas Exchange Interface',
        details: 'Type I pneumocytes form a 0.5-µm diffusion barrier with capillaries; Type II pneumocytes secrete surfactant to prevent alveolar collapse.',
      },
      {
        name: 'Diaphragm & Intercostal Muscles',
        latinName: 'Diaphragma',
        role: 'Ventilatory Bellows',
        details: 'Dome-shaped skeletal muscle innervated by the phrenic nerve (C3–C5) whose contraction lowers intrathoracic pressure.',
      },
    ],
    functions: [
      'External respiration: diffuses atmospheric O₂ into pulmonary venous blood and eliminates metabolic CO₂.',
      'Acid-base balance: rapidly adjusts arterial PCO₂ to stabilize blood pH around 7.35–7.45.',
      'Mucociliary escalator & alveolar macrophages trap and clear inhaled particulates and microbes.',
      'Converts angiotensin I to angiotensin II via pulmonary endothelial ACE.',
      'Provides controlled expiratory airflow across vocal folds for speech.',
    ],
    howItWorksSteps: [
      {
        step: 1,
        title: 'Inspiration (Negative Pressure Draw)',
        detail: 'Diaphragm contracts downward and external intercostals elevate ribs, expanding thoracic volume and dropping alveolar pressure below atmospheric pressure.',
      },
      {
        step: 2,
        title: 'Airway Conduction & Conditioning',
        detail: 'Air travels down the trachea, bronchi, and bronchioles, becoming warmed, humidified, and filtered by ciliated epithelium.',
      },
      {
        step: 3,
        title: 'Alveolar-Capillary Gas Diffusion',
        detail: 'Across the ultra-thin respiratory membrane, O₂ diffuses along its partial pressure gradient into hemoglobin while CO₂ diffuses out into alveoli.',
      },
      {
        step: 4,
        title: 'Passive Expiration',
        detail: 'Diaphragm relaxes and elastic recoil of lung parenchyma compresses alveoli, expelling CO₂-rich air.',
      },
    ],
    connectedOrgans: [
      { slug: 'heart', name: 'Heart', relationship: 'Right ventricle pumps venous blood through pulmonary capillaries; pulmonary veins return oxygenated blood.' },
      { slug: 'nose', name: 'Nose & Throat', relationship: 'Upper airways filter, humidify, and warm air before reaching the trachea.' },
      { slug: 'blood', name: 'Blood', relationship: 'Red blood cell hemoglobin binds 98.5% of transported oxygen.' },
      { slug: 'brain', name: 'Brain', relationship: 'Medullary chemoreceptors sense blood CO₂/pH to set respiratory rate.' },
    ],
    diseases: [
      {
        name: 'Asthma',
        category: 'Reversible Airway Inflammation',
        mechanism: 'Bronchial smooth muscle hyperreactivity, mucosal edema, and mucus hypersecretion narrow bronchioles episodically.',
      },
      {
        name: 'COPD (Emphysema & Chronic Bronchitis)',
        category: 'Chronic Airflow Limitation',
        mechanism: 'Alveolar wall destruction reduces elastic recoil and surface area while chronic airway inflammation traps air.',
      },
      {
        name: 'Pneumonia',
        category: 'Pulmonary Infection',
        mechanism: 'Bacterial or viral pathogens fill alveolar spaces with inflammatory exudate, impairing oxygenation.',
      },
    ],
    symptomsExplained: [
      {
        symptom: 'Wheezing',
        physiologicalCause: 'Turbulent airflow vibrating through narrowed, constricted bronchiolar walls.',
      },
      {
        symptom: 'Productive Cough',
        physiologicalCause: 'Vagal sensory reflex forcefully clearing excess mucus, microbes, or irritants from the bronchial tree.',
      },
      {
        symptom: 'Hypoxemia / Cyanosis',
        physiologicalCause: 'Ventilation-perfusion mismatch or diffusion barrier lowers arterial hemoglobin oxygen saturation.',
      },
    ],
    diagnosisMethods: [
      'Pulse oximetry (normal SpO₂ 95–100%) and arterial blood gas (ABG) analysis',
      'Spirometry pulmonary function testing (FEV₁/FVC ratio)',
      'Chest auscultation for vesicular breath sounds, wheezes, or crackles',
      'Chest X-ray and high-resolution thoracic CT',
    ],
    medicalTests: [
      { test: 'Spirometry', purpose: 'Differentiates obstructive (low FEV₁/FVC) from restrictive ventilatory defects.' },
      { test: 'Pulse Oximetry', purpose: 'Non-invasive continuous estimation of arterial oxyhemoglobin saturation.' },
      { test: 'Chest Radiograph / CT', purpose: 'Detects infiltrates, pneumothorax, effusions, or interstitial remodeling.' },
    ],
    preventionHabits: [
      'Avoid smoking, secondhand smoke, and occupational dust/fume exposure.',
      'Practice diaphragmatic breathing and regular cardiovascular conditioning.',
      'Stay up to date with recommended respiratory vaccinations and clean indoor air ventilation.',
    ],
    interestingFacts: [
      'Unfolded, the combined alveolar surface area of both adult lungs spans roughly 70 square meters—comparable to half a tennis court.',
      'Left lung is slightly smaller than the right lung solely to make anatomical room for the heart.',
      'At rest, an adult moves about 7–8 liters of air per minute, scaling past 100 liters/min during intense exercise.',
    ],
    terminology: [
      { term: 'Alveolus', pronunciation: 'al-VEE-oh-lus', definition: 'Microscopic thin-walled air sac where O₂ and CO₂ diffuse across capillary membranes.' },
      { term: 'Surfactant', pronunciation: 'ser-FAK-tant', definition: 'Lipoprotein fluid secreted by Type II pneumocytes that lowers surface tension and prevents alveolar collapse.' },
      { term: 'Tidal Volume', pronunciation: 'TY-dul VOL-yoom', definition: 'Air volume inhaled or exhaled in a normal quiet breath (~500 mL).' },
    ],
    relatedVideoIds: ['vid-breathing', 'vid-blood-circulation'],
    quiz: [
      {
        id: 'lungs-q1',
        difficulty: 'School',
        question: 'How many lobes does the right human lung have compared to the left lung?',
        options: ['2 right, 3 left', '3 right, 2 left', '3 right, 3 left', '2 right, 2 left'],
        correctIndex: 1,
        explanation: 'The right lung has 3 lobes (superior, middle, inferior), while the left lung has 2 lobes to accommodate the cardiac notch.',
      },
      {
        id: 'lungs-q2',
        difficulty: 'Pre-Med',
        question: 'Which substance produced by Type II alveolar cells prevents small alveoli from collapsing?',
        options: ['Hemoglobin', 'Bile salts', 'Pulmonary surfactant', 'Pepsinogen'],
        correctIndex: 2,
        explanation: 'Surfactant reduces alveolar surface tension, stabilizing alveoli across varying volumes during expiration.',
      },
      {
        id: 'lungs-q3',
        difficulty: 'MBBS',
        question: 'Which nerve provides the sole motor innervation to the diaphragm?',
        options: ['Vagus nerve (CN X)', 'Phrenic nerve (C3–C5)', 'Thoracodorsal nerve', 'Recurrent laryngeal nerve'],
        correctIndex: 1,
        explanation: 'The phrenic nerve arising from spinal roots C3, C4, and C5 ("C3, 4, 5 keeps the diaphragm alive") drives diaphragmatic contraction.',
      },
    ],
    relatedSpecialties: [
      { slug: 'pulmonology', name: 'Pulmonology' },
      { slug: 'cardiology', name: 'Cardiology' },
    ],
    references: [
      { source: 'NIH / NHLBI', title: 'How the Lungs Work', url: 'https://www.nhlbi.nih.gov/health/lungs' },
      { source: 'Cleveland Clinic', title: 'Lungs: Location, Anatomy & Function', url: 'https://my.clevelandclinic.org/health/body/8960-lungs' },
    ],
  },
  {
    slug: 'kidneys',
    name: 'Kidneys',
    specialty: 'Nephrology',
    specialtySlug: 'nephrology',
    system: 'Renal / Urinary System',
    systemSlug: 'renal',
    modelType: 'kidneys',
    theme: {
      primary: '#10B981',
      secondary: '#14B8A6',
      glow: 'rgba(16, 185, 129, 0.38)',
      gradientFrom: '#064E3B',
      gradientTo: '#090D16',
      badgeText: '#A7F3D0',
    },
    tagline: 'Paired retroperitoneal filtration organs regulating fluid, electrolytes, blood pressure, and metabolic waste.',
    introduction:
      'Each kidney contains roughly one million microscopic nephrons that filter ~180 liters of blood plasma daily, reclaiming vital water, glucose, and electrolytes while excreting urea, creatinine, and excess acids as ~1.5 liters of urine.',
    location: {
      region: 'Posterior abdominal wall (retroperitoneal space)',
      cavity: 'Flanking the T12–L3 vertebrae behind the peritoneum',
      landmarks: 'Right kidney sits slightly lower than the left kidney due to the overlying right lobe of the liver.',
      xPct: 58,
      yPct: 44,
      view: 'back',
    },
    detailedAnatomy:
      'Protected by a fibrous capsule and perirenal fat pad, each bean-shaped kidney exhibits an outer granular renal cortex (housing glomeruli and convoluted tubules) and an inner striated renal medulla arranged into cone-shaped renal pyramids. Urine drains from pyramid papillae into minor and major calyces, the funnel-shaped renal pelvis, and down the ureters.',
    mainParts: [
      {
        name: 'Renal Cortex',
        latinName: 'Cortex renalis',
        role: 'Glomerular Filtration Zone',
        details: 'Outer region containing renal corpuscles (glomerulus + Bowman capsule) and proximal/distal convoluted tubules.',
      },
      {
        name: 'Renal Medulla & Pyramids',
        latinName: 'Medulla renalis',
        role: 'Urine Concentration Gradient',
        details: 'Houses loops of Henle and collecting ducts running through a hyperosmolar interstitium to concentrate or dilute urine.',
      },
      {
        name: 'Nephron (Functional Unit)',
        latinName: 'Nephronum',
        role: 'Filtration, Reabsorption & Secretion',
        details: 'Each nephron executes glomerular filtration, tubular reabsorption (~99% of filtrate), and active tubular secretion.',
      },
      {
        name: 'Renal Pelvis & Ureters',
        latinName: 'Pelvis renalis et Ureter',
        role: 'Collection & Transport',
        details: 'Smooth-muscle peristaltic tubes propelling urine from each kidney into the urinary bladder.',
      },
    ],
    functions: [
      'Filters nitrogenous waste products (urea, uric acid, creatinine) from blood plasma.',
      'Maintains extracellular fluid volume and electrolyte balance (Na⁺, K⁺, Ca²⁺, PO₄³⁻).',
      'Regulates long-term systemic arterial blood pressure via the Renin-Angiotensin-Aldosterone System (RAAS).',
      'Balances blood pH by excreting H⁺ ions and regenerating bicarbonate (HCO₃⁻).',
      'Secretes erythropoietin (EPO) to stimulate red blood cell production and activates vitamin D (calcitriol).',
    ],
    howItWorksSteps: [
      {
        step: 1,
        title: 'Glomerular Filtration',
        detail: 'High hydrostatic pressure inside glomerular capillaries pushes water and small solutes across the three-layer filtration membrane into Bowman capsule while retaining blood cells and large proteins.',
      },
      {
        step: 2,
        title: 'Tubular Reabsorption (PCT & Loop of Henle)',
        detail: 'Proximal convoluted tubule reabsorbs 100% of filtered glucose/amino acids and ~65% of water and sodium; the loop of Henle establishes a medullary osmotic gradient.',
      },
      {
        step: 3,
        title: 'Fine Tuning & Tubular Secretion',
        detail: 'Distal tubule and collecting duct respond to aldosterone and ADH (vasopressin) to adjust final sodium, potassium, and water retention while secreting H⁺ and drug metabolites.',
      },
      {
        step: 4,
        title: 'Urine Drainage via Ureters',
        detail: 'Concentrated filtrate exits papillary ducts into the renal pelvis and moves via ureteral peristalsis to the bladder.',
      },
    ],
    connectedOrgans: [
      { slug: 'bladder', name: 'Urinary Bladder', relationship: 'Stores urine delivered by both ureters until voluntary micturition.' },
      { slug: 'heart', name: 'Heart', relationship: 'Renal blood flow depends on systemic cardiac output; RAAS modulates blood volume and preload.' },
      { slug: 'bones', name: 'Bones', relationship: 'Renal calcitriol activation enables intestinal calcium absorption for skeletal mineralization.' },
      { slug: 'blood', name: 'Blood', relationship: 'Renal EPO stimulates bone marrow erythropoiesis.' },
    ],
    diseases: [
      {
        name: 'Chronic Kidney Disease (CKD)',
        category: 'Progressive Nephron Loss',
        mechanism: 'Long-standing diabetes or hypertension damages glomerular capillaries, gradually lowering Glomerular Filtration Rate (GFR).',
      },
      {
        name: 'Nephrolithiasis (Kidney Stones)',
        category: 'Crystal Deposition',
        mechanism: 'Supersaturation of calcium oxalate or uric acid in concentrated urine forms calculi that obstruct ureteral flow.',
      },
      {
        name: 'Acute Kidney Injury (AKI)',
        category: 'Rapid Filtration Decline',
        mechanism: 'Sudden hypoperfusion, nephrotoxins, or urinary obstruction causes rapid accumulation of creatinine and electrolytes.',
      },
    ],
    symptomsExplained: [
      {
        symptom: 'Periorbital or Ankle Edema',
        physiologicalCause: 'Impaired sodium/water excretion or urinary protein loss (low plasma oncotic pressure) shifts fluid into interstitial spaces.',
      },
      {
        symptom: 'Flank Colic Pain',
        physiologicalCause: 'Distension of the renal capsule or hyperperistalsis of a ureter attempting to pass a stone.',
      },
    ],
    diagnosisMethods: [
      'Estimated Glomerular Filtration Rate (eGFR) calculated from serum creatinine',
      'Urinalysis (dipstick + microscopy for protein, blood, glucose, casts)',
      'Renal ultrasound to assess cortex thickness and detect hydronephrosis or stones',
    ],
    medicalTests: [
      { test: 'Basic Metabolic Panel (Creatinine / BUN)', purpose: 'Evaluates waste clearance and serum electrolyte homeostasis.' },
      { test: 'Urine Albumin-to-Creatinine Ratio', purpose: 'Early sensitive marker of glomerular filtration barrier injury.' },
      { test: 'Renal Doppler Ultrasound', purpose: 'Visualizes kidney size, stones, and renal artery blood flow.' },
    ],
    preventionHabits: [
      'Maintain steady daily hydration adjusted to climate and activity level.',
      'Keep blood pressure and blood sugar within healthy target ranges.',
      'Avoid unnecessary chronic overuse of nephrotoxic NSAID pain relievers without medical guidance.',
    ],
    interestingFacts: [
      'Despite weighing only ~150 grams each, both kidneys receive 20–25% of the heart’s entire resting blood output.',
      'Of the ~180 liters of filtrate produced each day, ~99% is reclaimed—leaving ~1.5 liters excreted as urine.',
    ],
    terminology: [
      { term: 'Nephron', pronunciation: 'NEF-ron', definition: 'Microscopic structural and functional filtration unit of the kidney.' },
      { term: 'Glomerulus', pronunciation: 'gloh-MER-yoo-lus', definition: 'Tuft of fenestrated capillaries inside Bowman capsule where filtration begins.' },
      { term: 'GFR', pronunciation: 'jee-ef-AR', definition: 'Glomerular Filtration Rate; volume of fluid filtered per minute (~90–120 mL/min in healthy young adults).' },
    ],
    relatedVideoIds: ['vid-kidney-filtration'],
    quiz: [
      {
        id: 'kidneys-q1',
        difficulty: 'School',
        question: 'What is the microscopic functional filtration unit of the kidney?',
        options: ['Alveolus', 'Nephron', 'Sarcomere', 'Hepatocyte'],
        correctIndex: 1,
        explanation: 'Each kidney contains roughly 1 million nephrons responsible for filtering plasma and forming urine.',
      },
      {
        id: 'kidneys-q2',
        difficulty: 'Pre-Med',
        question: 'In a healthy individual, where is nearly 100% of filtered glucose reabsorbed?',
        options: ['Collecting duct', 'Proximal convoluted tubule', 'Distal convoluted tubule', 'Renal pelvis'],
        correctIndex: 1,
        explanation: 'SGLT2 and SGLT1 cotransporters in the proximal convoluted tubule reclaim virtually all filtered glucose.',
      },
      {
        id: 'kidneys-q3',
        difficulty: 'MBBS',
        question: 'Which hormone increases aquaporin-2 water channel insertion in the renal collecting duct?',
        options: ['Insulin', 'Antidiuretic hormone (ADH / Vasopressin)', 'Calcitonin', 'Erythropoietin'],
        correctIndex: 1,
        explanation: 'ADH binds V2 receptors on principal cells of the collecting duct, triggering aquaporin-2 translocation to conserve free water.',
      },
    ],
    relatedSpecialties: [
      { slug: 'nephrology', name: 'Nephrology' },
      { slug: 'endocrinology', name: 'Endocrinology' },
    ],
    references: [
      { source: 'NIH / NIDDK', title: 'Your Kidneys & How They Work', url: 'https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work' },
      { source: 'MedlinePlus', title: 'Kidneys and Urinary System', url: 'https://medlineplus.gov/kidneysandurinarysystem.html' },
    ],
  },
  {
    slug: 'stomach',
    name: 'Stomach',
    specialty: 'Gastroenterology',
    specialtySlug: 'gastroenterology',
    system: 'Digestive System',
    systemSlug: 'digestive',
    modelType: 'stomach',
    theme: {
      primary: '#F97316',
      secondary: '#F59E0B',
      glow: 'rgba(249, 115, 22, 0.38)',
      gradientFrom: '#431407',
      gradientTo: '#090D16',
      badgeText: '#FED7AA',
    },
    tagline: 'J-shaped muscular reservoir mixing food with gastric acid and enzymes to form chyme.',
    introduction:
      'Situated in the upper left abdomen between the esophagus and duodenum, the stomach stores swallowed meals, sterilizes ingested microbes with hydrochloric acid (pH 1.5–2.0), initiates protein digestion via pepsin, and meters chyme smoothly into the small intestine.',
    location: {
      region: 'Left upper quadrant and epigastric region of the abdomen',
      cavity: 'Intraperitoneal cavity inferior to the left hemidiaphragm and liver',
      landmarks: 'Spans from the gastroesophageal junction (T11) to the pyloric sphincter (L1).',
      xPct: 55,
      yPct: 41,
      view: 'front',
    },
    detailedAnatomy:
      'The stomach has four anatomical regions—cardia, dome-shaped fundus, large central body, and funnel-like pyloric antrum ending at the pyloric sphincter. Its muscularis externa uniquely possesses three smooth muscle layers (oblique, circular, longitudinal) for multidirectional churning, while mucosal folds called rugae allow dramatic expansion.',
    mainParts: [
      {
        name: 'Cardia & Fundus',
        latinName: 'Pars cardiaca et Fundus gastricus',
        role: 'Entry & Gas/Food Reservoir',
        details: 'Cardia surrounds the lower esophageal sphincter; fundus relaxes via receptive relaxation to accommodate meals.',
      },
      {
        name: 'Gastric Body & Rugae',
        latinName: 'Corpus gastricum',
        role: 'Acid & Enzyme Secretion',
        details: 'Gastric pits house parietal cells (HCl & intrinsic factor), chief cells (pepsinogen), and mucus neck cells.',
      },
      {
        name: 'Pyloric Antrum & Pyloric Sphincter',
        latinName: 'Antrum pyloricum et Sphincter pylori',
        role: 'Mechanical Grinding & Controlled Emptying',
        details: 'Propels mixed chyme in regulated 3 mL squirts into the duodenum while G-cells secrete gastrin.',
      },
    ],
    functions: [
      'Temporary storage and volume accommodation of chewed food.',
      'Secretes hydrochloric acid to denature proteins, activate pepsinogen, and kill pathogens.',
      'Releases intrinsic factor, essential for vitamin B12 absorption in the distal ileum.',
      'Mechanically churns food into semi-liquid chyme via three muscular layers.',
      'Produces ghrelin (hunger hormone) and gastrin (acid-stimulating hormone).',
    ],
    howItWorksSteps: [
      {
        step: 1,
        title: 'Cephalic & Gastric Phase Activation',
        detail: 'Sight, smell, and stomach distension activate the vagus nerve and gastrin release, stimulating parietal HCl and chief-cell pepsinogen secretion.',
      },
      {
        step: 2,
        title: 'Acid Denaturation & Pepsin Proteolysis',
        detail: 'Low pH unfolds food proteins and cleaves pepsinogen into active pepsin, breaking peptide chains.',
      },
      {
        step: 3,
        title: 'Three-Layer Peristaltic Churning',
        detail: 'Oblique, circular, and longitudinal waves grind solids against the closed pylorus until particles are <2 mm.',
      },
      {
        step: 4,
        title: 'Regulated Duodenal Emptying',
        detail: 'Pyloric sphincter releases chyme gradually into the duodenum, paced by duodenal cholecystokinin (CCK) and secretin feedback.',
      },
    ],
    connectedOrgans: [
      { slug: 'intestines', name: 'Small Intestine', relationship: 'Duodenum receives acidic chyme and neutralizes it with bicarbonate before nutrient absorption.' },
      { slug: 'throat', name: 'Esophagus & Throat', relationship: 'Lower esophageal sphincter prevents acidic reflux upward.' },
      { slug: 'pancreas', name: 'Pancreas', relationship: 'Secretes alkaline bicarbonate and digestive enzymes triggered by gastric chyme.' },
    ],
    diseases: [
      {
        name: 'Gastritis & Peptic Ulcer Disease',
        category: 'Mucosal Barrier Injury',
        mechanism: 'Helicobacter pylori infection or NSAID inhibition of prostaglandins weakens the protective bicarbonate-mucus barrier against acid.',
      },
      {
        name: 'Gastroesophageal Reflux Disease (GERD)',
        category: 'Sphincter Dysfunction',
        mechanism: 'Transient relaxation of the lower esophageal sphincter permits gastric acid to irritate esophageal mucosa.',
      },
      {
        name: 'Gastroparesis',
        category: 'Motility Disorder',
        mechanism: 'Delayed gastric emptying without mechanical obstruction, often linked to vagal neuropathy.',
      },
    ],
    symptomsExplained: [
      {
        symptom: 'Epigastric Burning Pain',
        physiologicalCause: 'Acid exposure contacting exposed submucosal nerve endings when mucosal mucus protection is thinned.',
      },
      {
        symptom: 'Early Satiety & Bloating',
        physiologicalCause: 'Impaired fundic accommodation or slowed antral emptying.',
      },
    ],
    diagnosisMethods: [
      'Upper Gastrointestinal Endoscopy (EGD) with direct mucosal visualization and biopsy',
      'Urea breath test or stool antigen test for Helicobacter pylori',
      'Gastric emptying scintigraphy for motility assessment',
    ],
    medicalTests: [
      { test: 'Esophagogastroduodenoscopy (EGD)', purpose: 'Directly inspects esophagus, stomach, and duodenum for ulcers or inflammation.' },
      { test: 'H. pylori Urea Breath Test', purpose: 'Detects bacterial urease activity non-invasively.' },
    ],
    preventionHabits: [
      'Eat balanced, moderate-sized meals and avoid lying flat immediately after eating.',
      'Limit chronic NSAID overuse, excess alcohol, and smoking which erode mucosal protection.',
      'Include dietary fiber and fermented foods supporting healthy gastric/intestinal flora.',
    ],
    interestingFacts: [
      'Gastric parietal cells secrete acid strong enough to dissolve zinc metal, yet a constantly renewed alkaline mucus-bicarbonate layer prevents autodigestion.',
      'The stomach lining replaces its surface epithelial cells roughly every 3–5 days.',
    ],
    terminology: [
      { term: 'Chyme', pronunciation: 'KYME', definition: 'Semi-fluid acidic mixture of partially digested food and gastric secretions.' },
      { term: 'Rugae', pronunciation: 'ROO-jee', definition: 'Accordion-like internal mucosal folds allowing the empty stomach to expand several-fold.' },
      { term: 'Intrinsic Factor', pronunciation: 'in-TRIN-zik FAK-ter', definition: 'Glycoprotein secreted by gastric parietal cells required for vitamin B12 absorption.' },
    ],
    relatedVideoIds: ['vid-digestive-system'],
    quiz: [
      {
        id: 'stomach-q1',
        difficulty: 'School',
        question: 'Which enzyme activated by stomach acid begins breaking down dietary proteins?',
        options: ['Amylase', 'Pepsin', 'Lipase', 'Lactase'],
        correctIndex: 1,
        explanation: 'HCl converts inactive pepsinogen into active pepsin, which cleaves protein chains into shorter peptides.',
      },
      {
        id: 'stomach-q2',
        difficulty: 'Pre-Med',
        question: 'Which gastric cell type produces both hydrochloric acid and intrinsic factor?',
        options: ['Chief cells', 'Parietal cells', 'G cells', 'Goblet cells'],
        correctIndex: 1,
        explanation: 'Parietal cells in the oxyntic glands pump H⁺ ions via H⁺/K⁺ ATPase and secrete intrinsic factor for B12 uptake.',
      },
      {
        id: 'stomach-q3',
        difficulty: 'MBBS',
        question: 'Why does the stomach smooth muscle wall contain an extra third oblique layer?',
        options: ['To speed up glucose absorption', 'To enable multi-directional churning of solid food into chyme', 'To secrete bile salts', 'To produce red blood cells'],
        correctIndex: 1,
        explanation: 'Unlike the rest of the GI tract (2 layers), the inner oblique muscle layer assists vigorous mechanical mixing.',
      },
    ],
    relatedSpecialties: [
      { slug: 'gastroenterology', name: 'Gastroenterology' },
    ],
    references: [
      { source: 'NIH / NIDDK', title: 'Your Digestive System & How It Works', url: 'https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works' },
      { source: 'MSD Manual', title: 'Stomach & Gastric Physiology', url: 'https://www.msdmanuals.com/home/digestive-disorders/biology-of-the-digestive-system/stomach' },
    ],
  },
  {
    slug: 'liver',
    name: 'Liver',
    specialty: 'Hepatology',
    specialtySlug: 'hepatology',
    system: 'Digestive System',
    systemSlug: 'digestive',
    modelType: 'liver',
    theme: {
      primary: '#EAB308',
      secondary: '#F59E0B',
      glow: 'rgba(234, 179, 8, 0.36)',
      gradientFrom: '#422006',
      gradientTo: '#090D16',
      badgeText: '#FEF08A',
    },
    tagline: 'Master metabolic, biosynthetic, bile-producing, and biochemical detoxification organ.',
    introduction:
      'Weighing roughly 1.4–1.6 kg, the liver is the largest internal solid organ and gland. Positioned at the crossroads of intestinal venous blood (portal vein) and oxygenated arterial blood, it processes nutrients, synthesizes essential plasma proteins, produces bile, and biochemically neutralizes drugs and toxins.',
    location: {
      region: 'Right upper quadrant (RUQ) of the abdomen',
      cavity: 'Directly beneath the right dome of the diaphragm, shielded by ribs 7–11',
      landmarks: 'Extends slightly across the midline into the left upper quadrant.',
      xPct: 43,
      yPct: 40,
      view: 'front',
    },
    detailedAnatomy:
      'Divided superficially by the falciform ligament into a large right lobe and smaller left lobe (plus caudate and quadrate lobes inferiorly), the liver’s microscopic architecture consists of ~100,000 hexagonal hepatic lobules. Blood flows from portal triads (portal vein, hepatic artery, bile duct) through sinusoidal plates of hepatocytes toward a central vein.',
    mainParts: [
      {
        name: 'Right & Left Hepatic Lobes',
        latinName: 'Lobus hepatis dexter et sinister',
        role: 'Macroscopic Functional Divisions',
        details: 'Organized surgically into eight Couinaud vascular segments, each with independent portal inflow and biliary drainage.',
      },
      {
        name: 'Hepatic Lobules & Hepatocytes',
        latinName: 'Lobuli hepatis',
        role: 'Metabolic Factories',
        details: 'Polarized epithelial cells performing glycogen storage, gluconeogenesis, lipid packaging, and Phase I/II enzymatic biotransformation.',
      },
      {
        name: 'Kupffer Cells & Sinusoids',
        latinName: 'Macrophagocyti stellati',
        role: 'Immune Filtration',
        details: 'Resident macrophages lining leaky hepatic sinusoids that engulf gut-derived bacteria and senescent blood cells.',
      },
      {
        name: 'Hepatic Portal System & Biliary Tree',
        latinName: 'Vena portae hepatis et Ductus hepatici',
        role: 'Dual Blood Supply & Bile Drainage',
        details: '75% of inflow arrives via the nutrient-rich portal vein from intestines; bile drains via hepatic ducts to the gallbladder and duodenum.',
      },
    ],
    functions: [
      'Maintains fasting blood glucose via glycogenolysis and gluconeogenesis.',
      'Produces bile salts to emulsify dietary fats and absorb fat-soluble vitamins (A, D, E, K).',
      'Synthesizes albumin, clotting factors (I, II, V, VII, IX, X), and lipoproteins.',
      'Detoxifies ammonia into urea (urea cycle) and metabolizes medications/alcohol via Cytochrome P450 and conjugation enzymes.',
      'Stores iron (ferritin), copper, and vitamins A, D, and B12.',
    ],
    howItWorksSteps: [
      {
        step: 1,
        title: 'Dual Vascular Inflow',
        detail: 'Oxygenated hepatic arterial blood mixes with nutrient-rich portal venous blood from the GI tract inside permeable hepatic sinusoids.',
      },
      {
        step: 2,
        title: 'Nutrient Sorting & Protein Synthesis',
        detail: 'Hepatocytes absorb glucose, amino acids, and chylomicron remnants, storing glycogen and exporting albumin and clotting factors.',
      },
      {
        step: 3,
        title: 'Phase I & Phase II Biotransformation',
        detail: 'Cytochrome P450 oxidizes lipophilic compounds (Phase I), then glucuronidation/sulfation makes them water-soluble (Phase II) for renal or biliary excretion.',
      },
      {
        step: 4,
        title: 'Bile Canalicular Secretion',
        detail: 'Bile salts, bilirubin, and cholesterol are secreted into tiny canaliculi flowing opposite blood toward bile ducts.',
      },
    ],
    connectedOrgans: [
      { slug: 'gallbladder', name: 'Gallbladder', relationship: 'Stores and concentrates hepatic bile between meals.' },
      { slug: 'intestines', name: 'Intestines', relationship: 'Portal vein delivers absorbed nutrients directly to the liver before systemic circulation.' },
      { slug: 'spleen', name: 'Spleen', relationship: 'Splenic vein drains hemoglobin breakdown products (bilirubin) into the portal vein.' },
    ],
    diseases: [
      {
        name: 'Metabolic Dysfunction-Associated Steatotic Liver Disease (MASLD)',
        category: 'Metabolic',
        mechanism: 'Excess triglyceride accumulation within hepatocytes can progress to steatohepatitis and fibrosis.',
      },
      {
        name: 'Viral Hepatitis (A, B, C)',
        category: 'Infectious',
        mechanism: 'Hepatotropic viruses trigger immune-mediated hepatocyte inflammation and injury.',
      },
      {
        name: 'Cirrhosis',
        category: 'Chronic Fibrosis',
        mechanism: 'Irreversible nodular scarring disrupts sinusoidal architecture, raising portal vein pressure and impairing synthetic function.',
      },
    ],
    symptomsExplained: [
      {
        symptom: 'Jaundice (Yellow Sclera & Skin)',
        physiologicalCause: 'Accumulation of bilirubin when hepatocytes cannot conjugate it or bile ducts are obstructed.',
      },
      {
        symptom: 'Easy Bruising',
        physiologicalCause: 'Reduced hepatic synthesis of vitamin K-dependent blood coagulation factors.',
      },
    ],
    diagnosisMethods: [
      'Serum Liver Function Tests (ALT, AST, ALP, Bilirubin, Albumin, PT/INR)',
      'Abdominal ultrasound and transient elastography (FibroScan) for stiffness/steatosis',
      'Viral serology panels',
    ],
    medicalTests: [
      { test: 'Hepatic Panel (ALT/AST/ALP/Bilirubin)', purpose: 'Distinguishes hepatocellular injury from cholestatic bile obstruction.' },
      { test: 'Albumin & INR', purpose: 'Measures true hepatic protein synthetic capacity.' },
      { test: 'Liver Ultrasound / Elastography', purpose: 'Non-invasively evaluates liver texture, fat content, and fibrosis.' },
    ],
    preventionHabits: [
      'Maintain healthy metabolic weight through regular physical activity and whole-food nutrition.',
      'Limit or avoid alcohol; never exceed recommended acetaminophen doses.',
      'Get vaccinated against Hepatitis A and Hepatitis B when recommended.',
    ],
    interestingFacts: [
      'The liver is the only human visceral organ capable of full functional regeneration—even after losing up to 70% of its mass.',
      'True physiological detoxification happens biochemically inside hepatocytes—not via commercial juice cleanses.',
    ],
    terminology: [
      { term: 'Hepatocyte', pronunciation: 'heh-PAT-oh-site', definition: 'Primary parenchymal cell of the liver (~80% of liver volume).' },
      { term: 'Portal Triad', pronunciation: 'POR-tul TRY-ad', definition: 'Microscopic bundle of hepatic artery branch, portal vein branch, and bile ductule.' },
      { term: 'Bilirubin', pronunciation: 'bil-ih-ROO-bin', definition: 'Yellow heme-breakdown pigment conjugated by the liver and excreted in bile.' },
    ],
    relatedVideoIds: ['vid-liver-functions'],
    quiz: [
      {
        id: 'liver-q1',
        difficulty: 'School',
        question: 'Which digestive fluid produced by the liver emulsifies dietary fats?',
        options: ['Hydrochloric acid', 'Bile', 'Amylase', 'Insulin'],
        correctIndex: 1,
        explanation: 'Hepatocytes synthesize bile salts that break large fat droplets into microscopic micelles for pancreatic lipase digestion.',
      },
      {
        id: 'liver-q2',
        difficulty: 'Pre-Med',
        question: 'Which vessel delivers ~75% of the liver’s blood supply directly from the gastrointestinal tract?',
        options: ['Inferior vena cava', 'Hepatic portal vein', 'Aorta', 'Pulmonary vein'],
        correctIndex: 1,
        explanation: 'The hepatic portal vein carries nutrient-rich blood from the stomach, intestines, spleen, and pancreas for first-pass processing.',
      },
      {
        id: 'liver-q3',
        difficulty: 'MBBS',
        question: 'In liver biochemical detoxification, what is the primary purpose of Phase II conjugation reactions?',
        options: ['To store fat in adipocytes', 'To increase water solubility for biliary or renal excretion', 'To convert glycogen into glucose', 'To activate trypsinogen'],
        correctIndex: 1,
        explanation: 'Phase II conjugation attaches polar groups (glucuronide, sulfate, glutathione) so metabolites can be excreted safely.',
      },
    ],
    relatedSpecialties: [
      { slug: 'hepatology', name: 'Hepatology' },
      { slug: 'gastroenterology', name: 'Gastroenterology' },
    ],
    references: [
      { source: 'NCBI Bookshelf', title: 'Anatomy, Abdomen and Pelvis, Liver', url: 'https://www.ncbi.nlm.nih.gov/books/NBK470565/' },
      { source: 'MedlinePlus', title: 'Liver Diseases', url: 'https://medlineplus.gov/liverdiseases.html' },
    ],
  },
  {
    slug: 'pancreas',
    name: 'Pancreas',
    specialty: 'Endocrinology',
    specialtySlug: 'endocrinology',
    system: 'Endocrine & Digestive Systems',
    systemSlug: 'endocrine',
    modelType: 'pancreas',
    theme: {
      primary: '#EC4899',
      secondary: '#A855F7',
      glow: 'rgba(236, 72, 153, 0.38)',
      gradientFrom: '#500724',
      gradientTo: '#090D16',
      badgeText: '#FBCFE8',
    },
    tagline: 'Dual-function retroperitoneal gland balancing blood glucose and secreting digestive enzymes.',
    introduction:
      'Tucked horizontally behind the stomach, the pancreas performs two indispensable roles: its exocrine acinar tissue produces powerful digestive enzymes and alkaline bicarbonate (~98% of mass), while its endocrine Islets of Langerhans secrete insulin and glucagon directly into the bloodstream to hold blood glucose in tight homeostasis.',
    location: {
      region: 'Epigastric and left hypochondriac retroperitoneum',
      cavity: 'Posterior to the stomach, cradled by the C-loop of the duodenum on the right and spleen on the left',
      landmarks: 'Crosses anteriorly over L1–L2 vertebrae and the aorta.',
      xPct: 52,
      yPct: 45,
      view: 'front',
    },
    detailedAnatomy:
      'Macroscopically shaped like a tapered feather, the pancreas consists of a head (nestled in the duodenal curve), uncinate process, neck, body, and tail touching the splenic hilum. The main pancreatic duct (of Wirsung) joins the common bile duct at the hepatopancreatic ampulla of Vater.',
    mainParts: [
      {
        name: 'Head, Body & Tail',
        latinName: 'Caput, Corpus et Cauda pancreatis',
        role: 'Anatomical Regions',
        details: 'Head shares blood supply with the duodenum; tail extends toward the left upper quadrant and contains the highest density of islets.',
      },
      {
        name: 'Exocrine Acini & Ductal Cells',
        latinName: 'Acini pancreatici',
        role: 'Digestive Secretion',
        details: 'Acinar cells secrete amylase, lipase, and inactive zymogens (trypsinogen); ductal cells secrete neutralizing NaHCO₃.',
      },
      {
        name: 'Islets of Langerhans (Endocrine)',
        latinName: 'Insulae pancreaticae',
        role: 'Glucose Hormonal Regulation',
        details: 'Beta cells secrete insulin (lowers blood glucose); alpha cells secrete glucagon (raises blood glucose); delta cells secrete somatostatin.',
      },
    ],
    functions: [
      'Insulin secretion promotes glucose uptake into skeletal muscle and adipose tissue via GLUT4 translocation.',
      'Glucagon secretion stimulates hepatic glycogenolysis and gluconeogenesis during fasting.',
      'Exocrine enzymes digest carbohydrates (amylase), triglycerides (lipase), and proteins (trypsin, chymotrypsin).',
      'Bicarbonate-rich pancreatic juice neutralizes acidic gastric chyme in the duodenum.',
    ],
    howItWorksSteps: [
      {
        step: 1,
        title: 'Post-Meal Blood Glucose Rise',
        detail: 'Carbohydrate absorption raises blood glucose; pancreatic beta cells take up glucose via GLUT2, generating ATP that closes K⁺ channels and triggers insulin exocytosis.',
      },
      {
        step: 2,
        title: 'Cellular Glucose Uptake',
        detail: 'Insulin binds target cell receptors, signaling GLUT4 vesicles to move to muscle/fat membranes and shifting metabolism toward glycogen and protein synthesis.',
      },
      {
        step: 3,
        title: 'Fasting Counter-Regulation',
        detail: 'When blood glucose drops between meals, alpha cells release glucagon, instructing the liver to release stored glucose.',
      },
      {
        step: 4,
        title: 'Exocrine Zymogen Activation',
        detail: 'Secretin and CCK trigger pancreatic juice release into the duodenum, where enteropeptidase safely activates trypsinogen into trypsin.',
      },
    ],
    connectedOrgans: [
      { slug: 'intestines', name: 'Duodenum / Intestines', relationship: 'Receives pancreatic enzymes and bicarbonate at the ampulla of Vater.' },
      { slug: 'liver', name: 'Liver', relationship: 'Primary target of portal-vein insulin and glucagon for glycogen balance.' },
      { slug: 'stomach', name: 'Stomach', relationship: 'Gastric acid emptying triggers duodenal secretin release.' },
    ],
    diseases: [
      {
        name: 'Diabetes Mellitus (Type 1 & Type 2)',
        category: 'Endocrine Metabolic',
        mechanism: 'Autoimmune beta-cell destruction (Type 1) or peripheral insulin resistance with progressive beta-cell fatigue (Type 2) causes chronic hyperglycemia.',
      },
      {
        name: 'Acute & Chronic Pancreatitis',
        category: 'Exocrine Inflammatory',
        mechanism: 'Premature intra-pancreatic activation of trypsinogen causes autodigestion and severe inflammation.',
      },
    ],
    symptomsExplained: [
      {
        symptom: 'Polyuria & Polydipsia (Excess Thirst/Urination)',
        physiologicalCause: 'When blood glucose exceeds ~180 mg/dL, renal SGLT transporters saturate, causing osmotic diuresis in urine.',
      },
      {
        symptom: 'Steatorrhea (Fatty Stools)',
        physiologicalCause: 'Insufficient pancreatic lipase delivery prevents triglyceride breakdown and absorption.',
      },
    ],
    diagnosisMethods: [
      'Fasting plasma glucose, Oral Glucose Tolerance Test, and HbA1c (3-month glycemic average)',
      'Serum amylase and lipase during suspected acute inflammation',
      'Abdominal CT / MRI / Endoscopic Ultrasound',
    ],
    medicalTests: [
      { test: 'Hemoglobin A1c (HbA1c)', purpose: 'Measures average blood glucose over ~8–12 weeks (normal <5.7%).' },
      { test: 'Serum Lipase', purpose: 'Specific enzymatic marker elevated in acute pancreatitis.' },
    ],
    preventionHabits: [
      'Pair high-fiber whole foods with regular physical activity to preserve insulin sensitivity.',
      'Avoid smoking and heavy alcohol consumption, both major drivers of pancreatitis.',
    ],
    interestingFacts: [
      'Only 1–2% of pancreatic mass consists of endocrine Islets of Langerhans, yet they receive ~15% of pancreatic blood flow.',
      'Digestive proteases leave the pancreas in inactive "zymogen" form so they do not digest the pancreas itself.',
    ],
    terminology: [
      { term: 'Insulin', pronunciation: 'IN-suh-lin', definition: 'Anabolic peptide hormone secreted by beta cells that lowers blood glucose.' },
      { term: 'Glucagon', pronunciation: 'GLOO-kuh-gon', definition: 'Catabolic peptide hormone secreted by alpha cells that raises blood glucose.' },
      { term: 'Exocrine', pronunciation: 'EK-soh-krin', definition: 'Secretion released through ducts onto an epithelial surface (e.g., duodenal lumen).' },
    ],
    relatedVideoIds: ['vid-digestive-system'],
    quiz: [
      {
        id: 'pancreas-q1',
        difficulty: 'School',
        question: 'Which two antagonistic hormones produced by the pancreas regulate blood sugar?',
        options: ['Adrenaline and Cortisol', 'Insulin and Glucagon', 'Thyroxine and Melatonin', 'Estrogen and Testosterone'],
        correctIndex: 1,
        explanation: 'Beta cells secrete insulin to lower blood glucose; alpha cells secrete glucagon to raise it during fasting.',
      },
      {
        id: 'pancreas-q2',
        difficulty: 'Pre-Med',
        question: 'Why does the exocrine pancreas secrete bicarbonate alongside digestive enzymes?',
        options: ['To break down cellulose', 'To neutralize acidic chyme arriving from the stomach', 'To absorb vitamin B12', 'To trigger peristalsis'],
        correctIndex: 1,
        explanation: 'Pancreatic enzymes function optimally near neutral pH (~7.5–8.0), requiring neutralization of gastric HCl.',
      },
      {
        id: 'pancreas-q3',
        difficulty: 'MBBS',
        question: 'Which brush-border enzyme in the duodenum initiates the pancreatic protease activation cascade?',
        options: ['Amylase', 'Enteropeptidase (Enterokinase)', 'Pepsin', 'Chymotrypsin'],
        correctIndex: 1,
        explanation: 'Duodenal enteropeptidase cleaves trypsinogen into active trypsin, which then activates all other zymogens.',
      },
    ],
    relatedSpecialties: [
      { slug: 'endocrinology', name: 'Endocrinology' },
      { slug: 'gastroenterology', name: 'Gastroenterology' },
    ],
    references: [
      { source: 'NIH / NIDDK', title: 'Pancreas & Diabetes Overview', url: 'https://www.niddk.nih.gov/health-information/diabetes' },
      { source: 'Cleveland Clinic', title: 'Pancreas: Functions & Disorders', url: 'https://my.clevelandclinic.org/health/body/21743-pancreas' },
    ],
  },
  {
    slug: 'intestines',
    name: 'Intestines',
    specialty: 'Gastroenterology',
    specialtySlug: 'gastroenterology',
    system: 'Digestive System',
    systemSlug: 'digestive',
    modelType: 'intestines',
    theme: {
      primary: '#14B8A6',
      secondary: '#22C55E',
      glow: 'rgba(20, 184, 166, 0.38)',
      gradientFrom: '#042F2E',
      gradientTo: '#090D16',
      badgeText: '#99F6E4',
    },
    tagline: 'Coiled small and large intestinal tract absorbing nutrients, water, electrolytes, and hosting the gut microbiome.',
    introduction:
      'Stretching roughly 7.5 meters in total length, the intestinal tract finishes enzymatic digestion and absorbs nearly all dietary carbohydrates, amino acids, lipids, vitamins, and water across a vast villous surface area while housing trillions of symbiotic gut microbes.',
    location: {
      region: 'Central and peripheral abdominal and pelvic cavities',
      cavity: 'Suspended by mesentery and framed around the umbilicus',
      landmarks: 'Extends from the pyloric sphincter (duodenum) through the colon to the rectum and anal canal.',
      xPct: 50,
      yPct: 54,
      view: 'front',
    },
    detailedAnatomy:
      'The small intestine (~6 m) comprises three segments: the C-shaped duodenum (chemical mixing), highly vascular jejunum (primary nutrient absorption), and ileum (vitamin B12 & bile salt reabsorption, rich in Peyer patches). The ileocecal valve opens into the large intestine (~1.5 m): cecum (with appendix), ascending, transverse, descending, and sigmoid colon, rectum, and anal canal.',
    mainParts: [
      {
        name: 'Duodenum, Jejunum & Ileum',
        latinName: 'Intestinum tenue',
        role: 'Small Intestinal Digestion & Absorption',
        details: 'Circular folds, villi, and microvilli ("brush border") amplify absorptive surface area over 600-fold.',
      },
      {
        name: 'Colon (Ascending, Transverse, Descending, Sigmoid)',
        latinName: 'Colon',
        role: 'Water Reclamation & Microbiome Fermentation',
        details: 'Characterized by taeniae coli and haustra; absorbs remaining water/electrolytes and bacterial short-chain fatty acids.',
      },
      {
        name: 'Rectum & Enteric Nervous System',
        latinName: 'Rectum et Plexus myentericus',
        role: 'Storage & Autonomous Motility',
        details: 'Contains over 100 million enteric neurons coordinating peristalsis and segmentation independently of conscious thought.',
      },
    ],
    functions: [
      'Final brush-border enzymatic cleavage and transport of monosaccharides, amino acids, and fatty acids.',
      'Reabsorbs ~8–9 liters of ingested plus secreted gastrointestinal fluids daily.',
      'Synthesizes vitamin K and short-chain fatty acids (butyrate) via beneficial colonic microbiota.',
      'Coordinates gut-associated lymphoid tissue (GALT) immune surveillance.',
    ],
    howItWorksSteps: [
      {
        step: 1,
        title: 'Duodenal Mixing & Emulsification',
        detail: 'Bile salts and pancreatic enzymes mix with chyme in the duodenum.',
      },
      {
        step: 2,
        title: 'Jejunal Villous Absorption',
        detail: 'Sugars and amino acids enter capillaries to the portal vein; long-chain fats package into chylomicrons entering lymphatic lacteals.',
      },
      {
        step: 3,
        title: 'Ileal Bile & B12 Recovery',
        detail: 'Terminal ileum recycles ~95% of bile salts back to the liver (enterohepatic circulation) and absorbs B12-intrinsic factor.',
      },
      {
        step: 4,
        title: 'Colonic Water Consolidation',
        detail: 'Large intestine compacts indigestible fiber, absorbs water and electrolytes, and propels stool toward the rectum.',
      },
    ],
    connectedOrgans: [
      { slug: 'stomach', name: 'Stomach', relationship: 'Meters chyme through the pylorus into the duodenum.' },
      { slug: 'liver', name: 'Liver', relationship: 'Portal vein delivers all water-soluble absorbed nutrients directly to hepatocytes.' },
      { slug: 'pancreas', name: 'Pancreas', relationship: 'Supplies primary amylolytic, proteolytic, and lipolytic enzymes.' },
      { slug: 'immune', name: 'Immune System', relationship: 'Over 70% of mucosal immune cells reside in gut-associated lymphoid tissue.' },
    ],
    diseases: [
      {
        name: 'Celiac Disease',
        category: 'Autoimmune Enteropathy',
        mechanism: 'Gluten triggers immune-mediated villous atrophy in the small intestine, causing malabsorption.',
      },
      {
        name: 'Inflammatory Bowel Disease (Crohn / Ulcerative Colitis)',
        category: 'Chronic Immune Inflammation',
        mechanism: 'Dysregulated mucosal immune response causes persistent intestinal ulceration and barrier dysfunction.',
      },
      {
        name: 'Irritable Bowel Syndrome (IBS)',
        category: 'Gut-Brain Motility Disorder',
        mechanism: 'Altered visceral sensitivity and gut-brain axis motility signaling without structural tissue injury.',
      },
    ],
    symptomsExplained: [
      {
        symptom: 'Osmotic Diarrhea',
        physiologicalCause: 'Unabsorbed solutes (e.g., lactose in lactase deficiency) draw water osmotically into the intestinal lumen.',
      },
      {
        symptom: 'Cramping Abdominal Pain',
        physiologicalCause: 'Stretch of intestinal smooth muscle walls or vigorous peristalsis against gas/obstruction.',
      },
    ],
    diagnosisMethods: [
      'Colonoscopy and capsule endoscopy for mucosal visualization',
      'Stool calprotectin, occult blood, and microbiome/pathogen testing',
      'Hydrogen breath tests and celiac serology',
    ],
    medicalTests: [
      { test: 'Colonoscopy', purpose: 'Direct visual screening of colon and terminal ileum for polyps, bleeding, or inflammation.' },
      { test: 'Fecal Calprotectin', purpose: 'Non-invasive marker distinguishing inflammatory bowel disease from functional syndromes.' },
    ],
    preventionHabits: [
      'Consume diverse plant fibers (25–38 g/day) and fermented foods to nourish beneficial colonic bacteria.',
      'Stay well hydrated and physically active to support healthy intestinal peristalsis.',
      'Follow age-appropriate colorectal screening guidelines.',
    ],
    interestingFacts: [
      'Microscopic villi and microvilli give the small intestine an absorptive surface area roughly the size of a studio apartment (~30–40 m² when accounting for microvilli, ~200 m² by classic estimates).',
      'The gut’s Enteric Nervous System contains roughly as many neurons as the entire spinal cord.',
    ],
    terminology: [
      { term: 'Villi', pronunciation: 'VIL-eye', definition: 'Finger-like mucosal projections containing capillaries and a central lacteal for nutrient uptake.' },
      { term: 'Peristalsis', pronunciation: 'per-ih-STAWL-sis', definition: 'Coordinated wave-like smooth muscle contractions propelling luminal contents forward.' },
      { term: 'Microbiome', pronunciation: 'my-kroh-BY-ohm', definition: 'Ecological community of trillions of commensal bacteria, fungi, and viruses inhabiting the gut.' },
    ],
    relatedVideoIds: ['vid-digestive-system'],
    quiz: [
      {
        id: 'intestines-q1',
        difficulty: 'School',
        question: 'In which part of the digestive tract does most nutrient absorption occur?',
        options: ['Stomach', 'Small intestine', 'Esophagus', 'Rectum'],
        correctIndex: 1,
        explanation: 'The small intestine (duodenum, jejunum, ileum) uses villi and microvilli to absorb nearly all macronutrients and micronutrients.',
      },
      {
        id: 'intestines-q2',
        difficulty: 'Pre-Med',
        question: 'Into which specialized vessel inside intestinal villi are large dietary fat chylomicrons absorbed?',
        options: ['Hepatic artery', 'Central lymphatic lacteal', 'Renal vein', 'Coronary sinus'],
        correctIndex: 1,
        explanation: 'Chylomicrons are too large for capillary fenestrations and enter lymphatic lacteals before reaching venous blood via the thoracic duct.',
      },
      {
        id: 'intestines-q3',
        difficulty: 'MBBS',
        question: 'Which segment of the small intestine is the exclusive site for Vitamin B12-intrinsic factor and bile salt reabsorption?',
        options: ['Proximal duodenum', 'Mid-jejunum', 'Terminal ileum', 'Cecum'],
        correctIndex: 2,
        explanation: 'Cubilin receptors in the terminal ileum mediate B12-IF uptake, and ASBT transporters reclaim bile salts.',
      },
    ],
    relatedSpecialties: [
      { slug: 'gastroenterology', name: 'Gastroenterology' },
    ],
    references: [
      { source: 'NIH / NIDDK', title: 'Digestive System Anatomy & Physiology', url: 'https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works' },
      { source: 'NCBI Bookshelf', title: 'Anatomy, Abdomen and Pelvis, Small Intestine', url: 'https://www.ncbi.nlm.nih.gov/books/NBK459366/' },
    ],
  },
  {
    slug: 'eyes',
    name: 'Eyes',
    specialty: 'Ophthalmology',
    specialtySlug: 'ophthalmology',
    system: 'Nervous / Sensory System',
    systemSlug: 'nervous',
    modelType: 'eyes',
    theme: {
      primary: '#38BDF8',
      secondary: '#94A3B8',
      glow: 'rgba(56, 189, 248, 0.38)',
      gradientFrom: '#0C4A6E',
      gradientTo: '#090D16',
      badgeText: '#BAE6FD',
    },
    tagline: 'Precision biological optical cameras converting light photons into high-resolution neural vision.',
    introduction:
      'The human eye refracts incoming light through a transparent cornea and adjustable crystalline lens onto the light-sensitive retina, where over 120 million photoreceptors transduce photons into electrical signals carried to the brain by the optic nerve.',
    location: {
      region: 'Bony orbital cavities of the anterior skull',
      cavity: 'Cushioned by orbital fat and moved by six extraocular muscles',
      landmarks: 'Optic nerve exits posteriorly through the optic canal to the optic chiasm.',
      xPct: 47,
      yPct: 9,
      view: 'front',
    },
    detailedAnatomy:
      'Three concentric tunics form the eyeball: the fibrous outer tunic (clear cornea anteriorly, tough white sclera posteriorly), the vascular middle uvea (choroid, ciliary body, and pigmented iris), and the inner neural retina featuring the high-acuity fovea centralis inside the macula.',
    mainParts: [
      {
        name: 'Cornea',
        latinName: 'Cornea',
        role: 'Primary Refractive Window',
        details: 'Avascular transparent dome responsible for roughly two-thirds of the eye’s total optical focusing power.',
      },
      {
        name: 'Iris & Pupil',
        latinName: 'Iris et Pupilla',
        role: 'Aperture Control',
        details: 'Pigmented smooth muscle diaphragm that constricts (parasympathetic) in bright light or dilates (sympathetic) in dim light.',
      },
      {
        name: 'Crystalline Lens',
        latinName: 'Lens',
        role: 'Dynamic Accommodation',
        details: 'Flexible biconvex lens suspended by zonular fibers; ciliary muscle contraction rounds the lens to focus on near objects.',
      },
      {
        name: 'Retina (Rods, Cones & Macula)',
        latinName: 'Retina',
        role: 'Phototransduction',
        details: 'Rods enable low-light peripheral vision; three cone types (S, M, L) provide sharp trichromatic color vision centered at the fovea.',
      },
      {
        name: 'Optic Nerve (CN II)',
        latinName: 'Nervus opticus',
        role: 'Neural Transmission',
        details: 'Bundle of ~1.2 million retinal ganglion cell axons transmitting visual maps to the brain.',
      },
    ],
    functions: [
      'Refracts light cleanly onto the fovea across near and distant focal planes.',
      'Regulates retinal illumination automatically via pupillary light reflexes.',
      'Converts electromagnetic light energy into graded potentials and action potentials (phototransduction).',
      'Encodes trichromatic color vision (blue, green, red cone opsins) and binocular depth perception.',
    ],
    howItWorksSteps: [
      {
        step: 1,
        title: 'Refraction & Aperture Control',
        detail: 'Light enters through the cornea, passes the aqueous humor and iris pupil aperture, and is fine-focused by the crystalline lens.',
      },
      {
        step: 2,
        title: 'Phototransduction in Rods & Cones',
        detail: 'Photons isomerize 11-cis-retinal inside photoreceptor discs, hyperpolarizing cells and modulating glutamate release.',
      },
      {
        step: 3,
        title: 'Retinal Signal Processing',
        detail: 'Bipolar and ganglion cells compute contrast, edges, and color opponency before firing action potentials down the optic nerve.',
      },
      {
        step: 4,
        title: 'Cortical Visual Assembly',
        detail: 'Optic chiasm routes hemifields to the thalamus (LGN) and occipital cortex to construct unified 3D vision.',
      },
    ],
    connectedOrgans: [
      { slug: 'brain', name: 'Brain (Occipital Lobe)', relationship: 'Decodes optic nerve streams into conscious visual perception.' },
      { slug: 'nerves', name: 'Cranial Nerves', relationship: 'CN III, IV, and VI coordinate binocular eye tracking; CN II carries sight.' },
    ],
    diseases: [
      {
        name: 'Refractive Errors (Myopia, Hyperopia, Astigmatism)',
        category: 'Optical Alignment',
        mechanism: 'Corneal curvature or eyeball axial length focuses light in front of or behind the retina.',
      },
      {
        name: 'Cataract',
        category: 'Lens Opacity',
        mechanism: 'Progressive aggregation of lens crystallin proteins scatters incoming light, clouding vision.',
      },
      {
        name: 'Glaucoma',
        category: 'Optic Neuropathy',
        mechanism: 'Elevated intraocular pressure or vascular vulnerability progressively damages optic nerve fibers.',
      },
    ],
    symptomsExplained: [
      {
        symptom: 'Halos & Glare at Night',
        physiologicalCause: 'Light scattering through early lens clouding or corneal edema.',
      },
      {
        symptom: 'Gradual Peripheral Vision Loss',
        physiologicalCause: 'Compression or ischemia of peripheral optic nerve head axons in chronic glaucoma.',
      },
    ],
    diagnosisMethods: [
      'Snellen visual acuity and manifest refraction testing',
      'Slit-lamp biomicroscopy and intraocular pressure tonometry',
      'Dilated fundoscopy & Optical Coherence Tomography (OCT)',
    ],
    medicalTests: [
      { test: 'Optical Coherence Tomography (OCT)', purpose: 'Cross-sectional micron-resolution imaging of retinal layers and optic nerve fiber thickness.' },
      { test: 'Tonometry', purpose: 'Measures intraocular pressure (typical normal ~10–21 mmHg).' },
    ],
    preventionHabits: [
      'Wear UV-400 sunglasses outdoors to protect lens proteins and retina from ultraviolet damage.',
      'Follow the 20-20-20 screen rule (every 20 min, look 20 feet away for 20 sec) to ease accommodative fatigue.',
      'Never sleep in daily contact lenses unless specifically prescribed; schedule routine eye exams.',
    ],
    interestingFacts: [
      'The human eye can distinguish roughly 10 million distinct color hues using just three cone opsin sensitivities.',
      'Images actually project upside-down and inverted onto the retina; the visual cortex flips them seamlessly.',
    ],
    terminology: [
      { term: 'Accommodation', pronunciation: 'uh-kom-oh-DAY-shun', definition: 'Lens curvature adjustment enabling sharp focus on close objects.' },
      { term: 'Fovea Centralis', pronunciation: 'FOH-vee-uh sen-TRAY-lis', definition: 'Cone-dense central retinal pit responsible for sharpest reading vision.' },
    ],
    relatedVideoIds: ['vid-brain-anatomy'],
    quiz: [
      {
        id: 'eyes-q1',
        difficulty: 'School',
        question: 'Which photoreceptors in the retina are responsible for high-acuity color vision in bright light?',
        options: ['Rods', 'Cones', 'Bipolar cells', 'Ciliary fibers'],
        correctIndex: 1,
        explanation: 'Cones (short, medium, and long wavelength) mediate sharp trichromatic color vision, peaking in the fovea.',
      },
      {
        id: 'eyes-q2',
        difficulty: 'Pre-Med',
        question: 'Which eye structure provides the majority (~two-thirds) of static optical refraction?',
        options: ['Iris', 'Retina', 'Cornea', 'Vitreous humor'],
        correctIndex: 2,
        explanation: 'Because of the large refractive index jump between air and cornea, the cornea provides ~43 diopters of focusing power.',
      },
      {
        id: 'eyes-q3',
        difficulty: 'MBBS',
        question: 'During near accommodation, how do the ciliary muscle and zonular fibers change?',
        options: ['Ciliary muscle relaxes, zonules tighten, lens flattens', 'Ciliary muscle contracts, zonular tension relaxes, lens thickens', 'Iris dilates maximally', 'Cornea thickens'],
        correctIndex: 1,
        explanation: 'Parasympathetic ciliary muscle contraction reduces ring diameter, slackening zonular fibers so the elastic lens rounds.',
      },
    ],
    relatedSpecialties: [
      { slug: 'ophthalmology', name: 'Ophthalmology' },
      { slug: 'neurology', name: 'Neurology' },
    ],
    references: [
      { source: 'NIH / NEI', title: 'How the Eyes Work', url: 'https://www.nei.nih.gov/learn-about-eye-health/healthy-vision/how-eyes-work' },
      { source: 'MedlinePlus', title: 'Eye Diseases & Vision', url: 'https://medlineplus.gov/eyediseases.html' },
    ],
  },
  {
    slug: 'ears',
    name: 'Ears',
    specialty: 'Otology & ENT',
    specialtySlug: 'neurology',
    system: 'Nervous / Sensory System',
    systemSlug: 'nervous',
    modelType: 'ears',
    theme: {
      primary: '#A855F7',
      secondary: '#06B6D4',
      glow: 'rgba(168, 85, 247, 0.38)',
      gradientFrom: '#3B0764',
      gradientTo: '#090D16',
      badgeText: '#E9D5FF',
    },
    tagline: 'Dual sensory organ transforming airborne sound waves into hearing and head motion into balance.',
    introduction:
      'Beyond capturing acoustic vibrations for speech and music, the ear houses the vestibular labyrinth—three fluid-filled semicircular canals and otolith organs that continuously inform the brain of head rotation, gravity, and linear acceleration.',
    location: {
      region: 'Lateral temporal regions of the skull',
      cavity: 'Middle and inner ear lie safely embedded inside the dense petrous temporal bone',
      landmarks: 'External auricle frames the external acoustic meatus lateral to the TMJ.',
      xPct: 58,
      yPct: 10,
      view: 'front',
    },
    detailedAnatomy:
      'The ear divides into three compartments: the outer ear (auricle/pinna and ear canal), air-filled middle ear (tympanic membrane, ossicles—malleus, incus, stapes—and Eustachian tube), and fluid-filled inner ear (spiral cochlea for hearing, vestibule and semicircular canals for equilibrium).',
    mainParts: [
      {
        name: 'Outer Ear & Tympanic Membrane',
        latinName: 'Auris externa et Membrana tympani',
        role: 'Acoustic Funneling',
        details: 'Pinna directs sound waves down the auditory canal to vibrate the taut, cone-shaped eardrum.',
      },
      {
        name: 'Middle Ear Ossicles',
        latinName: 'Malleus, Incus, Stapes',
        role: 'Impedance Matching Amplifier',
        details: 'Smallest bones in the body; amplify mechanical vibrations ~20-fold from air to cochlear fluid.',
      },
      {
        name: 'Cochlea & Organ of Corti',
        latinName: 'Cochlea',
        role: 'Frequency-Mapped Hearing',
        details: 'Snail-shaped spiral containing basilar membrane hair cells tuned from high frequencies at the base to low frequencies at the apex.',
      },
      {
        name: 'Semicircular Canals & Vestibule',
        latinName: 'Canales semicirculares',
        role: 'Equilibrium & Motion Sensing',
        details: 'Three orthogonal canals sense angular head rotation; utricle and saccule sense gravity and linear acceleration.',
      },
    ],
    functions: [
      'Captures and amplifies acoustic pressure waves across 20 Hz to 20,000 Hz.',
      'Transduces fluid mechanical shear on cochlear stereocilia into auditory nerve spikes.',
      'Maintains gaze stability (vestibulo-ocular reflex) and upright posture via vestibular signals.',
      'Equalizes middle ear air pressure with atmospheric pressure via the Eustachian tube.',
    ],
    howItWorksSteps: [
      {
        step: 1,
        title: 'Air Vibration to Eardrum Motion',
        detail: 'Sound waves funnel through the external auditory canal and oscillate the tympanic membrane.',
      },
      {
        step: 2,
        title: 'Ossicular Mechanical Amplification',
        detail: 'Malleus, incus, and stapes transmit vibrations through the oval window into cochlear perilymph.',
      },
      {
        step: 3,
        title: 'Cochlear Hair Cell Mechanotransduction',
        detail: 'Traveling waves displace the basilar membrane at frequency-specific locations, bending hair-cell stereocilia to open K⁺ channels.',
      },
      {
        step: 4,
        title: 'Vestibular Balance Integration',
        detail: 'Simultaneously, endolymph inertia in semicircular canals bends cupula hair cells during head turns, guiding eye and postural reflexes.',
      },
    ],
    connectedOrgans: [
      { slug: 'brain', name: 'Brain (Temporal Lobe & Cerebellum)', relationship: 'CN VIII transmits auditory signals to the temporal cortex and balance signals to vestibular nuclei.' },
      { slug: 'throat', name: 'Throat (Nasopharynx)', relationship: 'Eustachian tube connects middle ear to nasopharynx for pressure equalization.' },
    ],
    diseases: [
      {
        name: 'Otitis Media',
        category: 'Middle Ear Infection',
        mechanism: 'Eustachian tube congestion traps fluid behind the eardrum, allowing viral or bacterial proliferation.',
      },
      {
        name: 'Noise-Induced Sensorineural Hearing Loss',
        category: 'Inner Ear Injury',
        mechanism: 'Excessive decibel exposure permanently shears delicate outer hair cell stereocilia.',
      },
      {
        name: 'Benign Paroxysmal Positional Vertigo (BPPV)',
        category: 'Vestibular',
        mechanism: 'Dislodged calcium carbonate otoconia float into a semicircular canal, triggering brief spinning dizziness on head turns.',
      },
    ],
    symptomsExplained: [
      {
        symptom: 'Tinnitus (Ringing in Ears)',
        physiologicalCause: 'Abnormal spontaneous auditory pathway firing following cochlear hair-cell stress or acoustic trauma.',
      },
      {
        symptom: 'True Vertigo',
        physiologicalCause: 'Asymmetric neural signaling between left and right semicircular canals creating an illusion of motion.',
      },
    ],
    diagnosisMethods: [
      'Otoscopy inspection of ear canal and tympanic membrane',
      'Pure-tone audiometry & tympanometry',
      'Dix-Hallpike positional maneuver for vertigo',
    ],
    medicalTests: [
      { test: 'Pure-Tone Audiogram', purpose: 'Maps hearing thresholds across frequencies (250–8000 Hz) to distinguish conductive vs sensorineural loss.' },
      { test: 'Tympanometry', purpose: 'Measures eardrum compliance and middle ear pressure.' },
    ],
    preventionHabits: [
      'Keep headphone audio below 60% volume and use ear protection in >85 dB environments.',
      'Never insert cotton swabs deep into the ear canal; earwax naturally migrates outward.',
    ],
    interestingFacts: [
      'The stapes (stirrup bone) measures only ~3 mm, making it the smallest bone in the human skeleton.',
      'Unlike bone, cochlear hair cells in humans do not regenerate once destroyed by severe noise trauma.',
    ],
    terminology: [
      { term: 'Cochlea', pronunciation: 'KOK-lee-uh', definition: 'Spiral fluid-filled inner-ear organ converting sound waves into nerve impulses.' },
      { term: 'Ossicles', pronunciation: 'OS-ih-kulz', definition: 'Chain of three middle-ear bones (malleus, incus, stapes) bridging eardrum to oval window.' },
    ],
    relatedVideoIds: ['vid-nervous-system'],
    quiz: [
      {
        id: 'ears-q1',
        difficulty: 'School',
        question: 'Which inner ear structure converts sound vibrations into electrical signals for hearing?',
        options: ['Semicircular canals', 'Cochlea', 'Eustachian tube', 'Pinna'],
        correctIndex: 1,
        explanation: 'The cochlea houses the Organ of Corti whose hair cells convert acoustic waves into auditory nerve impulses.',
      },
      {
        id: 'ears-q2',
        difficulty: 'Pre-Med',
        question: 'What is the primary mechanical function of the three middle ear ossicles?',
        options: ['To produce earwax', 'To equalize atmospheric pressure', 'To amplify and transfer vibrations from air to inner-ear fluid', 'To detect gravity'],
        correctIndex: 2,
        explanation: 'The ossicular lever system overcomes the impedance mismatch between air and dense cochlear perilymph.',
      },
      {
        id: 'ears-q3',
        difficulty: 'MBBS',
        question: 'Which inner ear components detect angular (rotational) acceleration of the head?',
        options: ['Utricle and saccule', 'Three semicircular canals', 'Tympanic membrane', 'Organ of Corti'],
        correctIndex: 1,
        explanation: 'Anterior, posterior, and horizontal semicircular canals lie in perpendicular planes to sense 3D rotational acceleration.',
      },
    ],
    relatedSpecialties: [
      { slug: 'neurology', name: 'Neurology' },
      { slug: 'pediatrics', name: 'Pediatrics' },
    ],
    references: [
      { source: 'NIH / NIDCD', title: 'How Do We Hear?', url: 'https://www.nidcd.nih.gov/health/how-do-we-hear' },
      { source: 'MedlinePlus', title: 'Ear Disorders & Balance', url: 'https://medlineplus.gov/eardisorders.html' },
    ],
  },
];
