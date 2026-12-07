export interface OrganPart {
  name: string;
  latinName?: string;
  role: string;
  details: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'School' | 'Pre-Med' | 'MBBS';
}

export interface MedicalTerm {
  term: string;
  pronunciation?: string;
  definition: string;
}

export interface OrganTheme {
  primary: string;
  secondary: string;
  glow: string;
  gradientFrom: string;
  gradientTo: string;
  badgeText: string;
}

export interface OrganLocation {
  region: string;
  cavity: string;
  landmarks: string;
  // Percentage coordinates on front human body map SVG (0-100)
  xPct: number;
  yPct: number;
  view: 'front' | 'back' | 'both';
}

export interface OrganData {
  slug: string;
  name: string;
  specialty: string;
  specialtySlug: string;
  system: string;
  systemSlug: string;
  modelType:
    | 'heart'
    | 'brain'
    | 'lungs'
    | 'kidneys'
    | 'stomach'
    | 'liver'
    | 'pancreas'
    | 'intestines'
    | 'eyes'
    | 'ears'
    | 'skin'
    | 'bones'
    | 'muscles'
    | 'blood'
    | 'vessels'
    | 'spine'
    | 'nerves'
    | 'gland'
    | 'sacs'
    | 'teeth'
    | 'airway'
    | 'lymph';
  theme: OrganTheme;
  imageUrl?: string;
  tagline: string;
  introduction: string;
  location: OrganLocation;
  detailedAnatomy: string;
  mainParts: OrganPart[];
  functions: string[];
  howItWorksSteps: { step: number; title: string; detail: string }[];
  connectedOrgans: { slug: string; name: string; relationship: string }[];
  diseases: { name: string; mechanism: string; category: string }[];
  symptomsExplained: { symptom: string; physiologicalCause: string }[];
  diagnosisMethods: string[];
  medicalTests: { test: string; purpose: string }[];
  preventionHabits: string[];
  interestingFacts: string[];
  terminology: MedicalTerm[];
  relatedVideoIds: string[];
  quiz: QuizQuestion[];
  relatedSpecialties: { slug: string; name: string }[];
  references: { source: string; title: string; url: string }[];
}

export interface BodySystemData {
  slug: string;
  name: string;
  accent: string;
  summary: string;
  overview: string;
  keyOrgans: string[];
  physiologicalProcesses: string[];
  homeostasisRole: string;
  commonConditions: string[];
  references: string[];
}

export interface MedicalSpecialtyData {
  slug: string;
  name: string;
  specialistTitle: string;
  accent: string;
  summary: string;
  whatTheyStudy: string;
  organsInvolved: string[];
  systemsInvolved: string[];
  diagnosticTools: string[];
  commonConditionsManaged: string[];
  trainingFocus: string;
}

export interface VideoEntry {
  id: string;
  title: string;
  channel: string;
  category: string;
  duration: string;
  youtubeId: string;
  description: string;
  relatedOrgans: string[];
}

export interface DevelopmentStage {
  stage: number;
  title: string;
  timeframe: string;
  accent: string;
  summary: string;
  keyMilestones: string[];
  organogenesisFocus: string;
}

export interface HealthyHabitItem {
  id: string;
  title: string;
  category: string;
  impact: string;
  targetOrgans: string[];
  dailyGoal: string;
}

export interface OrganHabitCard {
  organSlug: string;
  organName: string;
  accent: string;
  topHabits: string[];
  avoidList: string[];
  keyMetric: string;
}

export interface AcademySubject {
  slug: string;
  name: string;
  accent: string;
  summary: string;
  chapters: {
    id: string;
    title: string;
    notes: string[];
    keyDefinitions: { term: string; meaning: string }[];
  }[];
  flashcards: { id: string; front: string; back: string; difficulty: 'School' | 'Pre-Med' | 'MBBS' }[];
  mcqs: QuizQuestion[];
}

export interface ComparisonItem {
  id: string;
  organSlug: string;
  organName: string;
  accent: string;
  xPct: number;
  yPct: number;
  healthyState: {
    title: string;
    appearance: string;
    physiology: string[];
  };
  affectedState: {
    title: string;
    conditionExample: string;
    appearanceNote: string;
    pathophysiology: string[];
  };
  prevention: string[];
}
