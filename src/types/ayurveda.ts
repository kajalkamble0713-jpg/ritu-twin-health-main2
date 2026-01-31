// Core Ayurvedic Types for AYUSH-Twin RituSense

export type Dosha = 'vata' | 'pitta' | 'kapha';

export type RiskLevel = 'low' | 'medium' | 'high';

// Six Ayurvedic seasons (Ritu)
export type Ritu = 
  | 'vasanta'    // Spring (Mar-May)
  | 'grishma'    // Summer (May-Jul)
  | 'varsha'     // Monsoon (Jul-Sep)
  | 'sharad'     // Autumn (Sep-Nov)
  | 'hemanta'    // Early Winter (Nov-Jan)
  | 'shishira';  // Late Winter (Jan-Mar)

export interface RituInfo {
  name: Ritu;
  displayName: string;
  months: string;
  description: string;
  aggravatedDosha: Dosha;
  accumulatedDosha: Dosha;
  pacifiedDosha: Dosha;
  characteristics: string[];
}

export interface DoshaScore {
  vata: number;
  pitta: number;
  kapha: number;
}

export interface Prakriti {
  primary: Dosha;
  secondary: Dosha | null;
  scores: DoshaScore;
  confidence: number; // 0-100
  assessedAt: Date;
}

export interface DoshaBalance {
  vata: number;  // 0-100, 50 is balanced
  pitta: number;
  kapha: number;
  lastUpdated: Date;
}

export interface RiskAssessment {
  dosha: Dosha;
  level: RiskLevel;
  score: number; // 0-100
  factors: string[];
  explanation: string;
}

export interface DigitalTwin {
  id: string;
  userId: string;
  prakriti: Prakriti | null;
  currentBalance: DoshaBalance;
  currentRitu: Ritu;
  riskAssessments: RiskAssessment[];
  createdAt: Date;
  updatedAt: Date;
}

export interface LifestyleInput {
  sleepHours: number;
  sleepQuality: 'poor' | 'fair' | 'good' | 'excellent';
  stressLevel: 'low' | 'moderate' | 'high';
  exerciseFrequency: 'none' | 'light' | 'moderate' | 'intense';
  dietType: 'light' | 'moderate' | 'heavy';
  hydration: 'low' | 'adequate' | 'high';
}

export interface Guidance {
  id: string;
  category: 'diet' | 'lifestyle' | 'exercise' | 'routine' | 'herbs';
  title: string;
  description: string;
  forDosha: Dosha[];
  forRitu: Ritu[];
  priority: 'essential' | 'recommended' | 'optional';
  icon: string;
}

export interface TwinSnapshot {
  id: string;
  twinId: string;
  balance: DoshaBalance;
  ritu: Ritu;
  riskAssessments: RiskAssessment[];
  capturedAt: Date;
  notes?: string;
}

// Prakriti Assessment Question
export interface PrakritiQuestion {
  id: string;
  category: string;
  question: string;
  options: {
    text: string;
    doshaWeights: DoshaScore;
  }[];
}

// Lifestyle signals inferred from assessment answers
export interface LifestyleSignals {
  sleep: 'poor' | 'fair' | 'good' | 'excellent';
  stress: 'low' | 'moderate' | 'high';
  exercise: 'low' | 'moderate' | 'high';
  diet: 'regular' | 'irregular';
  digestion: 'weak' | 'moderate' | 'strong';
}

// Dynamic recommendation with source attribution
export interface DynamicRecommendation {
  id: string;
  title: string;
  description: string;
  action: string;
  priority: 'essential' | 'recommended' | 'optional';
  triggers: string[]; // Why this is shown (e.g., "High Vata risk", "Poor sleep")
  sources: ('risk-assessment' | 'lifestyle' | 'seasonal')[];
  icon: string;
  relatedDoshas: Dosha[];
}

// Grouped recommendations by section
export interface DynamicHealthGuidance {
  focusAreas: { dosha: Dosha; riskScore: number; level: RiskLevel }[];
  essentialActions: DynamicRecommendation[];
  recommendedPractices: DynamicRecommendation[];
  optionalEnhancements: DynamicRecommendation[];
  seasonalPractices: DynamicRecommendation[];
  disclaimer: string;
}
