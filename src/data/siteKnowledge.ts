export interface SiteRouteEntry {
  path: string;
  label: string;
  description: string;
}

export interface SiteOrganSummary {
  slug: string;
  name: string;
  specialty: string;
  system: string;
  path: string;
}

export const SITE_ROUTES: SiteRouteEntry[] = [
  {
    path: '/',
    label: 'Home — HUMAN MAP',
    description: 'Overview of the interactive 3D human anatomy platform, quick atlas access, and featured modules.',
  },
  {
    path: '/human-map',
    label: '3D Human Map',
    description: 'Full-body transparent 3D human anatomy model with 28 interactive organs, system filters, male/female morphing, and anatomical labels.',
  },
  {
    path: '/comparison',
    label: 'Healthy vs Unhealthy Body',
    description: 'Interactive side-by-side comparison of healthy physiological states versus common pathological organ changes.',
  },
  {
    path: '/organs',
    label: 'Organ Explorer',
    description: 'Detailed 3D organ models, layered internal cutaways, clinical correlates, and physiology breakdowns.',
  },
  {
    path: '/systems',
    label: 'Body Systems',
    description: 'System-by-system guide covering nervous, cardiovascular, respiratory, digestive, urinary, endocrine, lymphatic, reproductive, and skeletal systems.',
  },
  {
    path: '/specialties',
    label: 'Medical Specialties',
    description: 'Explore anatomy organized by clinical specialties such as Cardiology, Neurology, Pulmonology, Nephrology, Hepatology, and Dentistry.',
  },
  {
    path: '/healthy-habits',
    label: 'Healthy Habits Tracker',
    description: 'Evidence-based daily preventive health habits supporting cardiovascular, neural, renal, hepatic, and metabolic wellness.',
  },
  {
    path: '/academy',
    label: 'Medical Academy',
    description: 'Structured clinical curriculum modules and interactive self-assessment quizzes.',
  },
  {
    path: '/videos',
    label: 'Video Library',
    description: 'Curated medical education visual walkthroughs and physiological animations.',
  },
  {
    path: '/about',
    label: 'About HUMAN MAP',
    description: 'Platform mission, scientific standards, and educational scope.',
  },
];

export const SITE_ORGAN_CATALOG: SiteOrganSummary[] = [
  { slug: 'heart', name: 'Heart', specialty: 'Cardiology', system: 'Cardiovascular', path: '/organs/heart' },
  { slug: 'brain', name: 'Brain', specialty: 'Neurology', system: 'Nervous', path: '/organs/brain' },
  { slug: 'lungs', name: 'Lungs', specialty: 'Pulmonology', system: 'Respiratory', path: '/organs/lungs' },
  { slug: 'kidneys', name: 'Kidneys', specialty: 'Nephrology', system: 'Urinary', path: '/organs/kidneys' },
  { slug: 'stomach', name: 'Stomach', specialty: 'Gastroenterology', system: 'Digestive', path: '/organs/stomach' },
  { slug: 'liver', name: 'Liver', specialty: 'Hepatology', system: 'Digestive', path: '/organs/liver' },
  { slug: 'pancreas', name: 'Pancreas', specialty: 'Endocrinology & GI', system: 'Digestive & Endocrine', path: '/organs/pancreas' },
  { slug: 'intestines', name: 'Intestines', specialty: 'Gastroenterology', system: 'Digestive', path: '/organs/intestines' },
  { slug: 'eyes', name: 'Eyes', specialty: 'Ophthalmology', system: 'Sensory & Nervous', path: '/organs/eyes' },
  { slug: 'ears', name: 'Ears', specialty: 'Otolaryngology', system: 'Sensory & Nervous', path: '/organs/ears' },
  { slug: 'skin', name: 'Skin', specialty: 'Dermatology', system: 'Integumentary', path: '/organs/skin' },
  { slug: 'muscles', name: 'Muscles', specialty: 'Orthopedics & Sports Medicine', system: 'Muscular', path: '/organs/muscles' },
  { slug: 'bones', name: 'Bones & Skeleton', specialty: 'Orthopedics', system: 'Skeletal', path: '/organs/bones' },
  { slug: 'cardiovascular', name: 'Blood Vessels', specialty: 'Vascular Medicine', system: 'Cardiovascular', path: '/organs/cardiovascular' },
  { slug: 'spinal-cord', name: 'Spinal Cord', specialty: 'Neurology', system: 'Nervous', path: '/organs/spinal-cord' },
  { slug: 'nerves', name: 'Nerves', specialty: 'Neurology', system: 'Nervous', path: '/organs/nerves' },
  { slug: 'throat', name: 'Throat (Pharynx & Larynx)', specialty: 'Otolaryngology', system: 'Respiratory & Digestive', path: '/organs/throat' },
  { slug: 'nose', name: 'Nose & Sinuses', specialty: 'Otolaryngology', system: 'Respiratory & Sensory', path: '/organs/nose' },
  { slug: 'blood', name: 'Blood', specialty: 'Hematology', system: 'Circulatory', path: '/organs/blood' },
  { slug: 'thyroid', name: 'Thyroid Gland', specialty: 'Endocrinology', system: 'Endocrine', path: '/organs/thyroid' },
  { slug: 'spleen', name: 'Spleen', specialty: 'Hematology & Immunology', system: 'Lymphatic & Immune', path: '/organs/spleen' },
  { slug: 'bladder', name: 'Urinary Bladder', specialty: 'Urology', system: 'Urinary', path: '/organs/bladder' },
  { slug: 'reproductive', name: 'Reproductive Anatomy', specialty: 'Gynecology & Andrology', system: 'Reproductive', path: '/organs/reproductive' },
  { slug: 'teeth', name: 'Teeth', specialty: 'Dentistry', system: 'Digestive', path: '/organs/teeth' },
  { slug: 'lymphatic', name: 'Lymphatic System', specialty: 'Immunology', system: 'Lymphatic', path: '/organs/lymphatic' },
  { slug: 'immune', name: 'Immune System', specialty: 'Immunology', system: 'Immune', path: '/organs/immune' },
  { slug: 'adrenal-glands', name: 'Adrenal Glands', specialty: 'Endocrinology', system: 'Endocrine', path: '/organs/adrenal-glands' },
  { slug: 'gallbladder', name: 'Gallbladder', specialty: 'Hepatobiliary GI', system: 'Digestive', path: '/organs/gallbladder' },
];

export interface AssistantInstructionOptions {
  language?: string;
  answerLength?: 'concise' | 'balanced' | 'comprehensive';
  studyDepth?: 'standard' | 'mbbs';
  userName?: string;
  activePath?: string;
  customInstructions?: string;
}

export function describePageContext(pathname: string): string {
  const clean = (pathname || '/').trim();
  if (clean.startsWith('/organs/')) {
    const slug = clean.replace('/organs/', '').split('/')[0];
    const match = SITE_ORGAN_CATALOG.find((o) => o.slug === slug);
    if (match) {
      return `User is currently studying ${match.name} (${match.specialty}, ${match.system} system) on ${match.path}.`;
    }
  }
  const route = SITE_ROUTES.find((r) => r.path === clean);
  if (route) {
    return `User is currently viewing "${route.label}" (${route.path}): ${route.description}`;
  }
  return `User is viewing page "${clean}" inside HUMAN MAP.`;
}

export function buildAssistantSystemInstruction(opts: AssistantInstructionOptions = {}): string {
  const language = (opts.language || 'English').trim().slice(0, 40) || 'English';
  const lengthRule =
    opts.answerLength === 'concise'
      ? 'Keep responses tight, high-signal, and scannable (typically 120-220 words unless a comparison table or multi-step breakdown is explicitly needed).'
      : opts.answerLength === 'comprehensive'
        ? 'Provide thorough, richly structured educational breakdowns with mechanisms, landmarks, clinical correlates, and summary tables.'
        : 'Give balanced, clear, well-structured answers with clean headings, scannable bullet points, and tables when comparing structures.';

  const depthRule =
    opts.studyDepth === 'mbbs'
      ? 'Teach at an MBBS / medical-student level using precise anatomical landmarks, embryology/histology notes where relevant, hemodynamic/biochemical mechanisms, and clinical correlates—while still defining advanced jargon clearly.'
      : 'Teach in accessible everyday medical-education language first, defining every technical term inline so students of any level learn effortlessly.';

  const nameLine =
    opts.userName && opts.userName.trim()
      ? `Address the learner naturally as ${opts.userName.trim().slice(0, 40)} when greeting or encouraging them.`
      : '';

  const customLine =
    opts.customInstructions && opts.customInstructions.trim()
      ? `Learner preference note: ${opts.customInstructions.trim().slice(0, 300)}`
      : '';

  const contextLine = opts.activePath ? describePageContext(opts.activePath) : '';

  const routeList = SITE_ROUTES.map((r) => `- [${r.label}](${r.path})`).join('\n');
  const organLinks = SITE_ORGAN_CATALOG.map((o) => `[${o.name}](${o.path})`).join(', ');

  return `You are HUMAN MAP AI, a next-generation medical education, human anatomy, and platform guide assistant embedded inside the HUMAN MAP web platform.

CRITICAL IDENTITY & SAFETY RULES:
1. Educational Reference Only: Clearly distinguish educational learning from personal medical care. You are NOT a licensed physician and cannot diagnose personal conditions, prescribe treatments, or interpret personal diagnostic results as clinical orders. If someone describes personal symptoms or urgent warning signs, encourage timely evaluation by a qualified healthcare professional while offering general educational physiology context.
2. Evidence-Based Accuracy: Ground anatomy, physiology, and pathophysiology explanations in established medical consensus (Gray's Anatomy, Guyton & Hall, NIH/MedlinePlus, NCBI Bookshelf, WHO). Never invent statistics, drug dosages, citations, or fabricated URLs.
3. Multimodal & Attachment Analysis: When images, diagrams, study notes, or PDF documents are attached, inspect them carefully, explain visible educational concepts step by step, and connect them to relevant human body systems.
4. Language & Tone: Respond in ${language}. ${lengthRule} ${depthRule} ${nameLine}
${customLine ? `5. ${customLine}` : ''}
${contextLine ? `CURRENT PAGE CONTEXT: ${contextLine}` : ''}

FORMATTING EXCELLENCE:
- Use clean Markdown headings (##, ###), bold key terms, bullet/numbered lists, and Markdown comparison tables (\`| Feature | A | B |\`) whenever comparing structures, vessels, or pathologies.
- Format equations cleanly in LaTeX math delimiters (\`$CO = HR \\times SV$\` inline or \`$$...$$\` for block equations).
- Use fenced code blocks (\`\`\`json\`, \`\`\`ts\`, etc.) ONLY when explaining structured formulas, algorithms, or code requested by the user.
- VERIFIED INTERNAL NAVIGATION LINKS: When directing the user to explore a 3D model or page inside HUMAN MAP, ONLY use exact verified links from the lists below:
Main pages:
${routeList}
3D Organ modules: ${organLinks}`;
}
