// Rule-based Ayurvedic Intelligence Engine
// This provides the core logic for Digital Twin computations

import { 
  Dosha, 
  Ritu, 
  RituInfo, 
  DoshaScore, 
  Prakriti, 
  DoshaBalance, 
  RiskAssessment, 
  RiskLevel,
  Guidance,
  LifestyleInput,
  PrakritiQuestion
} from '@/types/ayurveda';

// Seasonal (Ritu) definitions with Dosha mappings
export const RITU_DATA: Record<Ritu, RituInfo> = {
  vasanta: {
    name: 'vasanta',
    displayName: 'Vasanta (Spring)',
    months: 'March - May',
    description: 'Season of renewal when accumulated Kapha liquefies',
    aggravatedDosha: 'kapha',
    accumulatedDosha: 'pitta',
    pacifiedDosha: 'vata',
    characteristics: ['Warming', 'Drying', 'Rejuvenating', 'Allergies common']
  },
  grishma: {
    name: 'grishma',
    displayName: 'Grishma (Summer)',
    months: 'May - July',
    description: 'Intense heat depletes body strength',
    aggravatedDosha: 'pitta',
    accumulatedDosha: 'vata',
    pacifiedDosha: 'kapha',
    characteristics: ['Hot', 'Dry', 'Depleting', 'Dehydrating']
  },
  varsha: {
    name: 'varsha',
    displayName: 'Varsha (Monsoon)',
    months: 'July - September',
    description: 'Rains bring Vata aggravation and digestive weakness',
    aggravatedDosha: 'vata',
    accumulatedDosha: 'pitta',
    pacifiedDosha: 'kapha',
    characteristics: ['Humid', 'Cool', 'Cloudy', 'Digestive issues common']
  },
  sharad: {
    name: 'sharad',
    displayName: 'Sharad (Autumn)',
    months: 'September - November',
    description: 'Accumulated Pitta gets aggravated by sudden heat',
    aggravatedDosha: 'pitta',
    accumulatedDosha: 'vata',
    pacifiedDosha: 'kapha',
    characteristics: ['Clear skies', 'Moderate heat', 'Dry', 'Pitta flares']
  },
  hemanta: {
    name: 'hemanta',
    displayName: 'Hemanta (Early Winter)',
    months: 'November - January',
    description: 'Cold increases appetite and Kapha accumulation begins',
    aggravatedDosha: 'vata',
    accumulatedDosha: 'kapha',
    pacifiedDosha: 'pitta',
    characteristics: ['Cold', 'Strong digestion', 'Nourishing time', 'Vata aggravation']
  },
  shishira: {
    name: 'shishira',
    displayName: 'Shishira (Late Winter)',
    months: 'January - March',
    description: 'Extreme cold continues Kapha accumulation',
    aggravatedDosha: 'vata',
    accumulatedDosha: 'kapha',
    pacifiedDosha: 'pitta',
    characteristics: ['Coldest', 'Dry', 'Windy', 'Kapha building']
  }
};

// Get current Ritu based on date
export function getCurrentRitu(date: Date = new Date()): Ritu {
  const month = date.getMonth(); // 0-11
  
  if (month >= 2 && month < 4) return 'vasanta';      // Mar-Apr
  if (month >= 4 && month < 6) return 'grishma';      // May-Jun
  if (month >= 6 && month < 8) return 'varsha';       // Jul-Aug
  if (month >= 8 && month < 10) return 'sharad';      // Sep-Oct
  if (month >= 10 || month < 0) return 'hemanta';     // Nov-Dec
  return 'shishira';                                   // Jan-Feb
}

// Prakriti Assessment Questions
export const PRAKRITI_QUESTIONS: PrakritiQuestion[] = [
  {
    id: 'body_frame',
    category: 'Physical Constitution',
    question: 'What best describes your body frame?',
    options: [
      { text: 'Thin, light, tall or short, difficulty gaining weight', doshaWeights: { vata: 3, pitta: 0, kapha: 0 } },
      { text: 'Medium build, well-proportioned, moderate weight', doshaWeights: { vata: 0, pitta: 3, kapha: 0 } },
      { text: 'Large, sturdy frame, gains weight easily', doshaWeights: { vata: 0, pitta: 0, kapha: 3 } }
    ]
  },
  {
    id: 'skin_type',
    category: 'Physical Constitution',
    question: 'How would you describe your skin?',
    options: [
      { text: 'Dry, rough, thin, cool to touch, tends to crack', doshaWeights: { vata: 3, pitta: 0, kapha: 0 } },
      { text: 'Warm, oily, prone to rashes, freckles, or acne', doshaWeights: { vata: 0, pitta: 3, kapha: 0 } },
      { text: 'Thick, moist, smooth, cool, pale', doshaWeights: { vata: 0, pitta: 0, kapha: 3 } }
    ]
  },
  {
    id: 'hair_type',
    category: 'Physical Constitution',
    question: 'What best describes your hair?',
    options: [
      { text: 'Dry, brittle, frizzy, tends to have split ends', doshaWeights: { vata: 3, pitta: 0, kapha: 0 } },
      { text: 'Fine, straight, oily, premature graying or thinning', doshaWeights: { vata: 0, pitta: 3, kapha: 0 } },
      { text: 'Thick, wavy, lustrous, oily', doshaWeights: { vata: 0, pitta: 0, kapha: 3 } }
    ]
  },
  {
    id: 'appetite',
    category: 'Digestion & Metabolism',
    question: 'How is your appetite typically?',
    options: [
      { text: 'Irregular, sometimes strong, sometimes weak', doshaWeights: { vata: 3, pitta: 0, kapha: 0 } },
      { text: 'Strong, cannot skip meals, irritable when hungry', doshaWeights: { vata: 0, pitta: 3, kapha: 0 } },
      { text: 'Steady but can skip meals easily', doshaWeights: { vata: 0, pitta: 0, kapha: 3 } }
    ]
  },
  {
    id: 'digestion',
    category: 'Digestion & Metabolism',
    question: 'How would you describe your digestion?',
    options: [
      { text: 'Variable, prone to gas and bloating', doshaWeights: { vata: 3, pitta: 0, kapha: 0 } },
      { text: 'Quick and efficient, prone to acidity', doshaWeights: { vata: 0, pitta: 3, kapha: 0 } },
      { text: 'Slow and steady, feels heavy after eating', doshaWeights: { vata: 0, pitta: 0, kapha: 3 } }
    ]
  },
  {
    id: 'sleep',
    category: 'Sleep & Energy',
    question: 'How is your sleep pattern?',
    options: [
      { text: 'Light, interrupted, difficulty falling asleep', doshaWeights: { vata: 3, pitta: 0, kapha: 0 } },
      { text: 'Moderate, sound, may wake feeling hot', doshaWeights: { vata: 0, pitta: 3, kapha: 0 } },
      { text: 'Deep, long, difficulty waking up', doshaWeights: { vata: 0, pitta: 0, kapha: 3 } }
    ]
  },
  {
    id: 'energy',
    category: 'Sleep & Energy',
    question: 'How would you describe your energy levels?',
    options: [
      { text: 'Comes in bursts, easily exhausted', doshaWeights: { vata: 3, pitta: 0, kapha: 0 } },
      { text: 'Strong and focused, driven', doshaWeights: { vata: 0, pitta: 3, kapha: 0 } },
      { text: 'Steady and enduring, slow to start', doshaWeights: { vata: 0, pitta: 0, kapha: 3 } }
    ]
  },
  {
    id: 'mind_activity',
    category: 'Mental Patterns',
    question: 'How would you describe your mind?',
    options: [
      { text: 'Quick, restless, creative, easily distracted', doshaWeights: { vata: 3, pitta: 0, kapha: 0 } },
      { text: 'Sharp, focused, analytical, goal-oriented', doshaWeights: { vata: 0, pitta: 3, kapha: 0 } },
      { text: 'Calm, steady, methodical, good memory', doshaWeights: { vata: 0, pitta: 0, kapha: 3 } }
    ]
  },
  {
    id: 'stress_response',
    category: 'Mental Patterns',
    question: 'How do you typically respond to stress?',
    options: [
      { text: 'Anxiety, worry, fear, restlessness', doshaWeights: { vata: 3, pitta: 0, kapha: 0 } },
      { text: 'Irritation, anger, frustration, criticism', doshaWeights: { vata: 0, pitta: 3, kapha: 0 } },
      { text: 'Withdrawal, depression, emotional eating', doshaWeights: { vata: 0, pitta: 0, kapha: 3 } }
    ]
  },
  {
    id: 'temperature',
    category: 'Preferences',
    question: 'What is your temperature preference?',
    options: [
      { text: 'Dislike cold, prefer warm environments', doshaWeights: { vata: 3, pitta: 0, kapha: 0 } },
      { text: 'Dislike heat, prefer cool environments', doshaWeights: { vata: 0, pitta: 3, kapha: 0 } },
      { text: 'Adaptable, but dislike cold and damp', doshaWeights: { vata: 0, pitta: 0, kapha: 3 } }
    ]
  }
];

// Calculate Prakriti from questionnaire answers
export function calculatePrakriti(answers: Record<string, number>): Prakriti {
  const scores: DoshaScore = { vata: 0, pitta: 0, kapha: 0 };
  let totalQuestions = 0;

  PRAKRITI_QUESTIONS.forEach(question => {
    const selectedIndex = answers[question.id];
    if (selectedIndex !== undefined && question.options[selectedIndex]) {
      const weights = question.options[selectedIndex].doshaWeights;
      scores.vata += weights.vata;
      scores.pitta += weights.pitta;
      scores.kapha += weights.kapha;
      totalQuestions++;
    }
  });

  // Normalize to percentages
  const total = scores.vata + scores.pitta + scores.kapha;
  const normalized: DoshaScore = {
    vata: Math.round((scores.vata / total) * 100),
    pitta: Math.round((scores.pitta / total) * 100),
    kapha: Math.round((scores.kapha / total) * 100)
  };

  // Determine primary and secondary
  const sorted = Object.entries(normalized)
    .sort(([, a], [, b]) => b - a) as [Dosha, number][];

  const primary = sorted[0][0];
  const secondary = sorted[1][1] > 25 ? sorted[1][0] : null;

  // Confidence based on how clear the dominance is
  const dominanceGap = sorted[0][1] - sorted[1][1];
  const confidence = Math.min(100, 50 + dominanceGap);

  return {
    primary,
    secondary,
    scores: normalized,
    confidence: Math.round(confidence),
    assessedAt: new Date()
  };
}

// Calculate risk based on Prakriti and current season
export function calculateSeasonalRisk(
  prakriti: Prakriti,
  currentRitu: Ritu,
  lifestyle?: LifestyleInput
): RiskAssessment[] {
  const rituInfo = RITU_DATA[currentRitu];
  const assessments: RiskAssessment[] = [];

  const doshas: Dosha[] = ['vata', 'pitta', 'kapha'];

  doshas.forEach(dosha => {
    let riskScore = 0;
    const factors: string[] = [];

    // Base risk from Prakriti
    const prakritiScore = prakriti.scores[dosha];
    if (prakritiScore > 40) {
      riskScore += 20;
      factors.push(`${capitalize(dosha)}-dominant constitution (${prakritiScore}%)`);
    }

    // Seasonal aggravation
    if (rituInfo.aggravatedDosha === dosha) {
      riskScore += 35;
      factors.push(`${rituInfo.displayName} naturally aggravates ${capitalize(dosha)}`);
    }

    // Seasonal accumulation
    if (rituInfo.accumulatedDosha === dosha) {
      riskScore += 15;
      factors.push(`${capitalize(dosha)} accumulates during ${rituInfo.displayName}`);
    }

    // Lifestyle factors
    if (lifestyle) {
      if (dosha === 'vata') {
        if (lifestyle.sleepHours < 7) {
          riskScore += 10;
          factors.push('Insufficient sleep increases Vata');
        }
        if (lifestyle.stressLevel === 'high') {
          riskScore += 15;
          factors.push('High stress aggravates Vata');
        }
      }
      if (dosha === 'pitta') {
        if (lifestyle.stressLevel === 'high') {
          riskScore += 10;
          factors.push('Stress can increase Pitta');
        }
        if (lifestyle.exerciseFrequency === 'intense') {
          riskScore += 10;
          factors.push('Intense exercise increases Pitta');
        }
      }
      if (dosha === 'kapha') {
        if (lifestyle.exerciseFrequency === 'none' || lifestyle.exerciseFrequency === 'light') {
          riskScore += 15;
          factors.push('Lack of exercise increases Kapha');
        }
        if (lifestyle.dietType === 'heavy') {
          riskScore += 10;
          factors.push('Heavy diet increases Kapha');
        }
      }
    }

    // Primary Prakriti dosha gets additional risk
    if (prakriti.primary === dosha) {
      riskScore += 10;
      factors.push(`Primary constitutional dosha`);
    }

    // Cap at 100
    riskScore = Math.min(100, riskScore);

    // Determine level
    let level: RiskLevel = 'low';
    if (riskScore >= 60) level = 'high';
    else if (riskScore >= 35) level = 'medium';

    // Generate explanation
    const explanation = generateRiskExplanation(dosha, level, rituInfo, prakriti, factors);

    assessments.push({
      dosha,
      level,
      score: riskScore,
      factors,
      explanation
    });
  });

  return assessments;
}

function generateRiskExplanation(
  dosha: Dosha,
  level: RiskLevel,
  rituInfo: RituInfo,
  prakriti: Prakriti,
  factors: string[]
): string {
  const doshaName = capitalize(dosha);
  
  if (level === 'high') {
    return `${doshaName} risk is elevated because ${rituInfo.displayName} ${
      rituInfo.aggravatedDosha === dosha ? 'aggravates' : 'influences'
    } ${doshaName} and your constitution shows ${prakriti.scores[dosha]}% ${doshaName} tendency. ${
      factors.length > 2 ? 'Multiple lifestyle factors are also contributing.' : ''
    }`;
  }
  
  if (level === 'medium') {
    return `Moderate ${doshaName} imbalance potential due to seasonal transition effects and constitutional tendencies. Preventive measures are recommended.`;
  }
  
  return `${doshaName} levels appear stable. The current season ${
    rituInfo.pacifiedDosha === dosha ? 'actually helps pacify' : 'has neutral effect on'
  } ${doshaName} for your constitution.`;
}

// Generate personalized guidance
export function generateGuidance(
  prakriti: Prakriti,
  ritu: Ritu,
  riskAssessments: RiskAssessment[]
): Guidance[] {
  const guidance: Guidance[] = [];
  const rituInfo = RITU_DATA[ritu];
  const highRiskDoshas = riskAssessments
    .filter(r => r.level === 'high' || r.level === 'medium')
    .map(r => r.dosha);

  // Ritu-specific diet guidance
  guidance.push({
    id: `diet-${ritu}`,
    category: 'diet',
    title: `${rituInfo.displayName} Dietary Guidelines`,
    description: getDietaryGuidance(ritu, prakriti.primary),
    forDosha: [prakriti.primary],
    forRitu: [ritu],
    priority: 'essential',
    icon: '🍽️'
  });

  // Dosha-specific pacification
  highRiskDoshas.forEach(dosha => {
    guidance.push({
      id: `pacify-${dosha}`,
      category: 'diet',
      title: `${capitalize(dosha)} Pacifying Foods`,
      description: getDoshaPacifyingFoods(dosha),
      forDosha: [dosha],
      forRitu: [ritu],
      priority: 'essential',
      icon: '🥗'
    });
  });

  // Lifestyle routines
  guidance.push({
    id: `routine-${ritu}`,
    category: 'routine',
    title: 'Daily Routine (Dinacharya)',
    description: getDinacharyaGuidance(ritu, prakriti.primary),
    forDosha: [prakriti.primary],
    forRitu: [ritu],
    priority: 'recommended',
    icon: '🌅'
  });

  // Exercise recommendations
  guidance.push({
    id: `exercise-${prakriti.primary}`,
    category: 'exercise',
    title: 'Movement & Exercise',
    description: getExerciseGuidance(prakriti.primary, ritu),
    forDosha: [prakriti.primary],
    forRitu: [ritu],
    priority: 'recommended',
    icon: '🧘'
  });

  // Seasonal practices (Ritucharya)
  guidance.push({
    id: `ritucharya-${ritu}`,
    category: 'lifestyle',
    title: `Seasonal Practices (Ritucharya)`,
    description: getRitucharyaGuidance(ritu),
    forDosha: ['vata', 'pitta', 'kapha'],
    forRitu: [ritu],
    priority: 'recommended',
    icon: '🌿'
  });

  return guidance;
}

// Helper functions for guidance generation
function getDietaryGuidance(ritu: Ritu, primaryDosha: Dosha): string {
  const guidelines: Record<Ritu, string> = {
    vasanta: 'Favor light, dry, warming foods. Reduce heavy, oily, and sweet foods. Include bitter greens, honey, and warming spices like ginger.',
    grishma: 'Emphasize cooling, hydrating foods. Sweet, bitter, and astringent tastes are beneficial. Include coconut water, melons, and cooling herbs.',
    varsha: 'Favor warm, light, easily digestible foods. Include ginger, cumin, and warming spices. Avoid raw salads and cold foods.',
    sharad: 'Favor cooling, sweet, and bitter foods. Include ghee, milk, and sweet fruits. Avoid spicy, sour, and fermented foods.',
    hemanta: 'Enjoy nourishing, heavy foods. Sweet, sour, and salty tastes are beneficial. Include warm oils, ghee, and protein-rich foods.',
    shishira: 'Similar to Hemanta - favor warm, nourishing, unctuous foods. Include warming spices and adequate healthy fats.'
  };
  return guidelines[ritu];
}

function getDoshaPacifyingFoods(dosha: Dosha): string {
  const foods: Record<Dosha, string> = {
    vata: 'Favor warm, moist, grounding foods. Include ghee, warm milk, cooked grains, root vegetables, and warming spices. Avoid raw, cold, and dry foods.',
    pitta: 'Favor cooling, sweet, and bitter foods. Include coconut, cucumber, leafy greens, and cooling herbs. Avoid spicy, sour, and fermented foods.',
    kapha: 'Favor light, warm, and stimulating foods. Include bitter greens, legumes, and pungent spices. Avoid heavy, oily, and sweet foods.'
  };
  return foods[dosha];
}

function getDinacharyaGuidance(ritu: Ritu, primaryDosha: Dosha): string {
  const base = 'Wake before sunrise, practice oil pulling, and perform self-massage (Abhyanga) with appropriate oil.';
  const additions: Record<Dosha, string> = {
    vata: ' Use warm sesame oil. Maintain regular meal times and prioritize rest.',
    pitta: ' Use cooling coconut or sunflower oil. Avoid midday sun exposure.',
    kapha: ' Use stimulating mustard or sesame oil. Include vigorous morning exercise.'
  };
  return base + additions[primaryDosha];
}

function getExerciseGuidance(dosha: Dosha, ritu: Ritu): string {
  const guidance: Record<Dosha, string> = {
    vata: 'Gentle, grounding exercises like yoga, walking, and swimming. Avoid excessive cardio. Practice calming pranayama (breathing exercises).',
    pitta: 'Moderate exercise during cooler parts of the day. Swimming, cycling, and non-competitive activities. Avoid overheating.',
    kapha: 'Vigorous, stimulating exercise is beneficial. Running, hiking, and active sports. Morning exercise is ideal to counter lethargy.'
  };
  return guidance[dosha];
}

function getRitucharyaGuidance(ritu: Ritu): string {
  const guidance: Record<Ritu, string> = {
    vasanta: 'Practice Panchakarma detox if possible. Increase physical activity. Use dry massage (Udvartana). Avoid daytime sleeping.',
    grishma: 'Stay in cool places, wear light clothing. Apply sandalwood paste. Sleep on moonlit terraces. Avoid excessive sun exposure.',
    varsha: 'Keep surroundings dry and clean. Use fumigation to purify air. Avoid river bathing. Use medicated water for drinking.',
    sharad: 'Practice Virechana (therapeutic purgation) if indicated. Bathe in medicated water. Enjoy moonlight. Avoid excessive sun.',
    hemanta: 'Apply oil and warm water bath. Use warm, thick clothing. Practice oil massage daily. Enjoy sunbathing in morning.',
    shishira: 'Similar to Hemanta with extra protection from cold winds. Keep warm, practice warm oil massage, and stay nourished.'
  };
  return guidance[ritu];
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export { capitalize };

// ============================================================================
// 🧠 RULE ENGINE - Clinical Reasoning & Traceability System
// ============================================================================

export interface Rule {
  id: string;
  name: string;
  description: string;
  weight: number; // 0-1: How much does this rule contribute
  category: 'dosha_prakriti' | 'season_aggravation' | 'age_adjustment' | 'risk_modifier';
  condition: (prakriti: Prakriti, ritu: Ritu, age?: number) => boolean;
  riskImpact: (dosha: Dosha, prakriti: Prakriti, ritu: Ritu, age?: number) => number; // Returns 0-100 adjustment
}

// Comprehensive rule set for clinical reasoning
export const CLINICAL_RULES: Rule[] = [
  // DOSHA PRAKRITI RULES
  {
    id: 'VATA_PRAKRITI_BASE',
    name: 'Vata Constitution Foundation',
    description: 'Vata-dominant prakriti has inherent predisposition to Vata imbalance',
    weight: 0.3,
    category: 'dosha_prakriti',
    condition: (p) => p.primary === 'vata',
    riskImpact: (dosha, p) => dosha === 'vata' ? 25 : 0,
  },
  {
    id: 'PITTA_PRAKRITI_BASE',
    name: 'Pitta Constitution Foundation',
    description: 'Pitta-dominant prakriti has inherent predisposition to Pitta imbalance',
    weight: 0.3,
    category: 'dosha_prakriti',
    condition: (p) => p.primary === 'pitta',
    riskImpact: (dosha, p) => dosha === 'pitta' ? 25 : 0,
  },
  {
    id: 'KAPHA_PRAKRITI_BASE',
    name: 'Kapha Constitution Foundation',
    description: 'Kapha-dominant prakriti has inherent predisposition to Kapha imbalance',
    weight: 0.3,
    category: 'dosha_prakriti',
    condition: (p) => p.primary === 'kapha',
    riskImpact: (dosha, p) => dosha === 'kapha' ? 25 : 0,
  },

  // SEASONAL AGGRAVATION RULES
  {
    id: 'VASANTA_KAPHA_AGGRAVATION',
    name: 'Spring Kapha Aggravation',
    description: 'Vasanta season aggravates Kapha dosha due to warmth and moisture',
    weight: 0.25,
    category: 'season_aggravation',
    condition: (p, ritu) => ritu === 'vasanta',
    riskImpact: (dosha, p, ritu) => dosha === 'kapha' && ritu === 'vasanta' ? 30 : 0,
  },
  {
    id: 'GRISHMA_PITTA_AGGRAVATION',
    name: 'Summer Pitta Aggravation',
    description: 'Grishma season depletes body fluids and aggravates Pitta',
    weight: 0.25,
    category: 'season_aggravation',
    condition: (p, ritu) => ritu === 'grishma',
    riskImpact: (dosha, p, ritu) => dosha === 'pitta' && ritu === 'grishma' ? 35 : 0,
  },
  {
    id: 'VARSHA_VATA_AGGRAVATION',
    name: 'Monsoon Vata Aggravation',
    description: 'Varsha season brings cloud cover and unstable conditions, aggravating Vata',
    weight: 0.25,
    category: 'season_aggravation',
    condition: (p, ritu) => ritu === 'varsha',
    riskImpact: (dosha, p, ritu) => dosha === 'vata' && ritu === 'varsha' ? 35 : 0,
  },
  {
    id: 'SHARAD_PITTA_ACCUMULATION',
    name: 'Autumn Pitta Accumulation',
    description: 'Sharad brings clear skies and residual heat, causing Pitta flare-ups',
    weight: 0.25,
    category: 'season_aggravation',
    condition: (p, ritu) => ritu === 'sharad',
    riskImpact: (dosha, p, ritu) => dosha === 'pitta' && ritu === 'sharad' ? 30 : 0,
  },
  {
    id: 'HEMANTA_VATA_COLD',
    name: 'Early Winter Vata Cold Sensitivity',
    description: 'Hemanta cold and dry conditions increase Vata aggravation risk',
    weight: 0.25,
    category: 'season_aggravation',
    condition: (p, ritu) => ritu === 'hemanta',
    riskImpact: (dosha, p, ritu) => dosha === 'vata' && ritu === 'hemanta' ? 25 : 0,
  },
  {
    id: 'SHISHIRA_KAPHA_ACCUMULATION',
    name: 'Late Winter Kapha Accumulation',
    description: 'Shishira cold and heaviness accelerate Kapha accumulation',
    weight: 0.25,
    category: 'season_aggravation',
    condition: (p, ritu) => ritu === 'shishira',
    riskImpact: (dosha, p, ritu) => dosha === 'kapha' && ritu === 'shishira' ? 28 : 0,
  },

  // SECONDARY DOSHA MODIFIER RULES
  {
    id: 'SECONDARY_PITTA_MODIFIER',
    name: 'Secondary Pitta Amplification',
    description: 'If Pitta is secondary dosha, moderate increase in Pitta-related risk',
    weight: 0.15,
    category: 'risk_modifier',
    condition: (p) => p.secondary === 'pitta',
    riskImpact: (dosha, p) => dosha === 'pitta' ? 10 : 0,
  },
  {
    id: 'SECONDARY_VATA_MODIFIER',
    name: 'Secondary Vata Amplification',
    description: 'If Vata is secondary dosha, moderate increase in Vata-related risk',
    weight: 0.15,
    category: 'risk_modifier',
    condition: (p) => p.secondary === 'vata',
    riskImpact: (dosha, p) => dosha === 'vata' ? 10 : 0,
  },
  {
    id: 'SECONDARY_KAPHA_MODIFIER',
    name: 'Secondary Kapha Amplification',
    description: 'If Kapha is secondary dosha, moderate increase in Kapha-related risk',
    weight: 0.15,
    category: 'risk_modifier',
    condition: (p) => p.secondary === 'kapha',
    riskImpact: (dosha, p) => dosha === 'kapha' ? 10 : 0,
  },

  // AGE-BASED ADJUSTMENTS
  {
    id: 'VATA_AGE_INCREASE',
    name: 'Age-Related Vata Increase',
    description: 'Vata naturally increases with age (above 50 years)',
    weight: 0.1,
    category: 'age_adjustment',
    condition: (p, r, age) => (age || 0) >= 50,
    riskImpact: (dosha, p, r, age) => dosha === 'vata' && (age || 0) >= 50 ? 8 : 0,
  },
  {
    id: 'KAPHA_AGE_DECREASE',
    name: 'Age-Related Kapha Decrease',
    description: 'Kapha naturally decreases with age (above 60 years)',
    weight: 0.1,
    category: 'age_adjustment',
    condition: (p, r, age) => (age || 0) >= 60,
    riskImpact: (dosha, p, r, age) => dosha === 'kapha' && (age || 0) >= 60 ? -5 : 0,
  },

  // SPECIAL SEASON COMBINATIONS
  {
    id: 'VATA_SENSITIVE_TO_VARSHA',
    name: 'Vata Enhanced Sensitivity in Monsoon',
    description: 'Vata-dominant individuals show heightened sensitivity during Varsha',
    weight: 0.2,
    category: 'risk_modifier',
    condition: (p, ritu) => p.primary === 'vata' && ritu === 'varsha',
    riskImpact: (dosha, p, ritu) => dosha === 'vata' && p.primary === 'vata' && ritu === 'varsha' ? 15 : 0,
  },
  {
    id: 'PITTA_SENSITIVE_TO_GRISHMA',
    name: 'Pitta Enhanced Sensitivity in Summer',
    description: 'Pitta-dominant individuals show heightened sensitivity during Grishma',
    weight: 0.2,
    category: 'risk_modifier',
    condition: (p, ritu) => p.primary === 'pitta' && ritu === 'grishma',
    riskImpact: (dosha, p, ritu) => dosha === 'pitta' && p.primary === 'pitta' && ritu === 'grishma' ? 18 : 0,
  },
  {
    id: 'KAPHA_SENSITIVE_TO_VASANTA',
    name: 'Kapha Enhanced Sensitivity in Spring',
    description: 'Kapha-dominant individuals show heightened sensitivity during Vasanta',
    weight: 0.2,
    category: 'risk_modifier',
    condition: (p, ritu) => p.primary === 'kapha' && ritu === 'vasanta',
    riskImpact: (dosha, p, ritu) => dosha === 'kapha' && p.primary === 'kapha' && ritu === 'vasanta' ? 15 : 0,
  },
];

/**
 * Execute all rules and trace which fired, in order
 * Returns detailed reasoning path for clinical transparency
 */
export function traceReasoning(
  prakriti: Prakriti,
  ritu: Ritu,
  age?: number
): Array<{
  rule: Rule;
  fired: boolean;
  impact: number;
  doshaImpacts: Record<Dosha, number>;
  order: number;
}> {
  const reasoning: Array<{
    rule: Rule;
    fired: boolean;
    impact: number;
    doshaImpacts: Record<Dosha, number>;
    order: number;
  }> = [];

  CLINICAL_RULES.forEach((rule, idx) => {
    const fired = rule.condition(prakriti, ritu, age);
    const doshaImpacts: Record<Dosha, number> = {
      vata: fired ? rule.riskImpact('vata', prakriti, ritu, age) : 0,
      pitta: fired ? rule.riskImpact('pitta', prakriti, ritu, age) : 0,
      kapha: fired ? rule.riskImpact('kapha', prakriti, ritu, age) : 0,
    };

    reasoning.push({
      rule,
      fired,
      impact: rule.weight,
      doshaImpacts,
      order: idx,
    });
  });

  return reasoning;
}

/**
 * Calculate final dosha risk score incorporating all rule impacts
 * Returns score 0-100 with full traceability
 */
export function calculateDoshaRiskWithReasoning(
  dosha: Dosha,
  prakriti: Prakriti,
  ritu: Ritu,
  age?: number
): {
  score: number;
  level: RiskLevel;
  firedRules: typeof CLINICAL_RULES;
  impacts: Array<{ ruleId: string; contribution: number }>;
} {
  const reasoning = traceReasoning(prakriti, ritu, age);
  const firedRules: typeof CLINICAL_RULES = [];
  const impacts: Array<{ ruleId: string; contribution: number }> = [];

  let totalScore = 0;
  let totalWeight = 0;

  reasoning.forEach((entry) => {
    if (entry.fired) {
      firedRules.push(entry.rule);
      const contribution = entry.doshaImpacts[dosha] * entry.impact;
      impacts.push({
        ruleId: entry.rule.id,
        contribution,
      });
      totalScore += contribution;
      totalWeight += entry.impact;
    }
  });

  // Normalize to 0-100
  const normalizedScore = totalWeight > 0 ? Math.min(100, (totalScore / totalWeight) * 100) : 0;

  const level: RiskLevel =
    normalizedScore < 30 ? 'low' : normalizedScore < 70 ? 'medium' : 'high';

  return {
    score: Math.round(normalizedScore),
    level,
    firedRules,
    impacts,
  };
}

// Health Guidance Generation (Dinacharya + Ritucharya)
export interface HealthGuidance {
  lifestyle: LifestylePractice[];
  diet: DietPractice[];
  exercise: ExercisePractice[];
  mental: MentalPractice[];
  seasonal: SeasonalPractice[];
  focusArea: string;
}

export interface LifestylePractice {
  title: string;
  description: string;
  icon: string;
  priority: 'high' | 'medium' | 'low';
}

export interface DietPractice {
  category: 'prefer' | 'limit';
  items: string[];
  reason: string;
}

export interface ExercisePractice {
  title: string;
  description: string;
  labels: string[];
  icon: string;
}

export interface MentalPractice {
  title: string;
  description: string;
  duration: string;
  icon: string;
}

export interface SeasonalPractice {
  focus: string;
  precautions: string[];
  routineTips: string[];
}

export function generateHealthGuidance(
  prakriti: Prakriti,
  ritu: Ritu,
  riskAssessments: RiskAssessment[]
): HealthGuidance {
  const highRiskDoshas = riskAssessments
    .filter(r => r.level === 'high')
    .map(r => r.dosha);

  const rituInfo = RITU_DATA[ritu];
  
  // Determine focus area (highest risk or primary dosha)
  const focusDosha = highRiskDoshas.length > 0 ? highRiskDoshas[0] : prakriti.primary;
  const focusArea = `${capitalize(focusDosha)} Balance`;

  return {
    lifestyle: generateLifestylePractices(focusDosha, prakriti.primary),
    diet: generateDietPractices(focusDosha, ritu),
    exercise: generateExercisePractices(focusDosha),
    mental: generateMentalPractices(focusDosha),
    seasonal: generateSeasonalPractices(ritu, focusDosha),
    focusArea,
  };
}

function generateLifestylePractices(focusDosha: Dosha, primaryDosha: Dosha): LifestylePractice[] {
  const practices: LifestylePractice[] = [];

  if (focusDosha === 'vata') {
    practices.push(
      {
        title: 'Establish Routine',
        description: 'Fixed sleep (9 PM), wake (6 AM), and meal times',
        icon: '⏰',
        priority: 'high',
      },
      {
        title: 'Warm Oil Massage',
        description: 'Abhyanga with sesame oil, 15-20 minutes daily',
        icon: '🛢️',
        priority: 'high',
      },
      {
        title: 'Limit Screen Time',
        description: 'Avoid screens 1 hour before bed',
        icon: '📱',
        priority: 'medium',
      },
      {
        title: 'Stay Warm',
        description: 'Keep environment warm, avoid cold drafts',
        icon: '🔥',
        priority: 'high',
      },
      {
        title: 'Grounding Activities',
        description: 'Gardening, cooking, or spending time in nature',
        icon: '🌱',
        priority: 'medium',
      }
    );
  } else if (focusDosha === 'pitta') {
    practices.push(
      {
        title: 'Cool Environment',
        description: 'Maintain cool, well-ventilated space',
        icon: '❄️',
        priority: 'high',
      },
      {
        title: 'Moderate Schedule',
        description: 'Avoid overwork and perfectionism',
        icon: '⚖️',
        priority: 'high',
      },
      {
        title: 'Relaxation Time',
        description: 'Dedicate 30 minutes daily for relaxation',
        icon: '🧘',
        priority: 'high',
      },
      {
        title: 'Eye Care',
        description: 'Limit bright light exposure, rest eyes regularly',
        icon: '👁️',
        priority: 'medium',
      },
      {
        title: 'Skin Protection',
        description: 'Use natural skincare, avoid harsh products',
        icon: '🧴',
        priority: 'medium',
      }
    );
  } else {
    practices.push(
      {
        title: 'Daily Exercise',
        description: 'Aim for 30-45 minutes of movement daily',
        icon: '🏃',
        priority: 'high',
      },
      {
        title: 'Varied Routine',
        description: 'Change activities to avoid stagnation',
        icon: '🔄',
        priority: 'high',
      },
      {
        title: 'Stimulating Environment',
        description: 'Engage with new activities and social connections',
        icon: '🎯',
        priority: 'medium',
      },
      {
        title: 'Light Massage',
        description: 'Dry massage (Udvartana) with warming oils',
        icon: '💆',
        priority: 'medium',
      },
      {
        title: 'Minimize Sitting',
        description: 'Avoid excessive sitting; move frequently',
        icon: '🚶',
        priority: 'high',
      }
    );
  }

  return practices;
}

function generateDietPractices(focusDosha: Dosha, ritu: Ritu): DietPractice[] {
  const practices: DietPractice[] = [];

  if (focusDosha === 'vata') {
    practices.push(
      {
        category: 'prefer',
        items: [
          'Warm cooked meals',
          'Healthy oils (ghee, sesame oil)',
          'Soups and stews',
          'Root vegetables',
          'Grains (rice, wheat)',
          'Warm spices (ginger, cumin)',
          'Warm milk with spices',
          'Well-cooked legumes',
        ],
        reason: 'Warm, grounding foods stabilize Vata',
      },
      {
        category: 'limit',
        items: [
          'Cold drinks and ice water',
          'Raw and dry foods',
          'Excessive caffeine',
          'Skipping meals',
          'Light, processed foods',
          'Cold salads',
          'Carbonated beverages',
          'Nighttime snacking',
        ],
        reason: 'Cold, dry, irregular foods aggravate Vata',
      }
    );
  } else if (focusDosha === 'pitta') {
    practices.push(
      {
        category: 'prefer',
        items: [
          'Cooling foods (cucumber, coconut)',
          'Fresh vegetables',
          'Cooling grains (barley, rice)',
          'Cooling spices (coriander, fennel)',
          'Coconut oil and ghee (moderate)',
          'Milk and dairy',
          'Sweet fruits',
          'Herbal teas (chamomile, mint)',
        ],
        reason: 'Cooling foods balance Pitta\'s heat',
      },
      {
        category: 'limit',
        items: [
          'Hot, spicy foods',
          'Excess salt',
          'Fried foods',
          'Alcohol and caffeine',
          'Sour foods in excess',
          'Very hot beverages',
          'Red meat (occasional OK)',
          'Late-night eating',
        ],
        reason: 'Heating foods and habits aggravate Pitta',
      }
    );
  } else {
    practices.push(
      {
        category: 'prefer',
        items: [
          'Light, easily digestible foods',
          'Spiced, warm meals',
          'Legumes and beans',
          'Vegetables (cooked)',
          'Warming spices (ginger, black pepper)',
          'Honey (in small amounts)',
          'Barley and millet',
          'Herbal teas with stimulating spices',
        ],
        reason: 'Light, warm foods balance Kapha\'s heaviness',
      },
      {
        category: 'limit',
        items: [
          'Cold, heavy foods',
          'Excess oils and fats',
          'Dairy in excess',
          'Sugar and sweets',
          'Wheat in excess',
          'Cold drinks',
          'Fried foods',
          'Late breakfasts',
        ],
        reason: 'Heavy foods worsen Kapha\'s sluggishness',
      }
    );
  }

  return practices;
}

function generateExercisePractices(focusDosha: Dosha): ExercisePractice[] {
  const practices: ExercisePractice[] = [];

  if (focusDosha === 'vata') {
    practices.push(
      {
        title: 'Gentle Yoga',
        description: 'Slow, flowing sequences like Restorative or Yin Yoga',
        labels: ['Calming', 'Grounding'],
        icon: '🧘‍♀️',
      },
      {
        title: 'Walking',
        description: 'Steady-paced walks in nature, 20-30 minutes',
        labels: ['Grounding', 'Meditative'],
        icon: '🚶',
      },
      {
        title: 'Breathing (Pranayama)',
        description: 'Nadi Shodhana (alternate nostril breathing)',
        labels: ['Balancing', 'Calming'],
        icon: '💨',
      },
      {
        title: 'Tai Chi',
        description: 'Slow, coordinated movements for balance',
        labels: ['Grounding', 'Meditative'],
        icon: '⚡',
      }
    );
  } else if (focusDosha === 'pitta') {
    practices.push(
      {
        title: 'Swimming',
        description: 'Cooling water exercise, 20-30 minutes',
        labels: ['Cooling', 'Calming'],
        icon: '🏊',
      },
      {
        title: 'Moon Salutation',
        description: 'Lunar-based yoga sequence (evening)',
        labels: ['Cooling', 'Balancing'],
        icon: '🌙',
      },
      {
        title: 'Meditation',
        description: 'Cooling breath and mindful meditation',
        labels: ['Calming', 'Cooling'],
        icon: '🧘',
      },
      {
        title: 'Gentle Stretching',
        description: 'Light stretching without intensity',
        labels: ['Cooling', 'Relaxing'],
        icon: '🤸',
      }
    );
  } else {
    practices.push(
      {
        title: 'Vigorous Yoga',
        description: 'Dynamic, heat-building practices like Vinyasa',
        labels: ['Stimulating', 'Energizing'],
        icon: '🔥',
      },
      {
        title: 'Running',
        description: 'Regular cardio, 30-45 minutes, 3-4 times weekly',
        labels: ['Stimulating', 'Energizing'],
        icon: '🏃',
      },
      {
        title: 'Breathing (Kapalabhati)',
        description: 'Cleansing breath practice, stimulates digestion',
        labels: ['Stimulating', 'Energizing'],
        icon: '💨',
      },
      {
        title: 'Dancing',
        description: 'Enjoyable, varied movement',
        labels: ['Joyful', 'Stimulating'],
        icon: '💃',
      }
    );
  }

  return practices;
}

function generateMentalPractices(focusDosha: Dosha): MentalPractice[] {
  const practices: MentalPractice[] = [];

  if (focusDosha === 'vata') {
    practices.push(
      {
        title: 'Grounding Meditation',
        description: 'Root chakra focus, visualization of stability',
        duration: '10-15 minutes',
        icon: '🌍',
      },
      {
        title: 'Journaling',
        description: 'Express worries, thoughts, and gratitude',
        duration: '10 minutes',
        icon: '📓',
      },
      {
        title: 'Nature Connection',
        description: 'Spend time outdoors, barefoot on earth',
        duration: '20-30 minutes',
        icon: '🌿',
      },
      {
        title: 'Chanting',
        description: 'Gentle mantra or humming',
        duration: '5-10 minutes',
        icon: '🎵',
      }
    );
  } else if (focusDosha === 'pitta') {
    practices.push(
      {
        title: 'Cooling Meditation',
        description: 'Heart chakra focus, forgiveness and compassion',
        duration: '10-15 minutes',
        icon: '💚',
      },
      {
        title: 'Mindful Breaks',
        description: 'Pause work, breathe, observe without judgment',
        duration: '5 minutes/hour',
        icon: '☮️',
      },
      {
        title: 'Moon Gazing',
        description: 'Evening practice for calming the mind',
        duration: '10-15 minutes',
        icon: '🌙',
      },
      {
        title: 'Compassion Practice',
        description: 'Loving-kindness meditation for self and others',
        duration: '10 minutes',
        icon: '💕',
      }
    );
  } else {
    practices.push(
      {
        title: 'Energizing Meditation',
        description: 'Solar plexus focus, motivation and drive',
        duration: '10-15 minutes',
        icon: '☀️',
      },
      {
        title: 'Goal Setting',
        description: 'Define weekly and monthly objectives',
        duration: '15 minutes',
        icon: '🎯',
      },
      {
        title: 'Social Connection',
        description: 'Engage with friends, groups, or communities',
        duration: 'Flexible',
        icon: '👥',
      },
      {
        title: 'Creative Expression',
        description: 'Art, music, writing, or other creative outlets',
        duration: 'Flexible',
        icon: '🎨',
      }
    );
  }

  return practices;
}

function generateSeasonalPractices(ritu: Ritu, focusDosha: Dosha): SeasonalPractice[] {
  const rituInfo = RITU_DATA[ritu];

  if (ritu === 'vasanta') {
    return [
      {
        focus: `${capitalize(focusDosha)} balance in Spring season`,
        precautions: [
          'Spring allergies may increase',
          'Avoid heavy foods that accumulate toxins',
          'Increase activity gradually',
        ],
        routineTips: [
          'Light cleansing practices may be beneficial',
          'Exercise in morning for clarity',
          'Vary routine to prevent stagnation',
        ],
      },
    ];
  } else if (ritu === 'grishma') {
    return [
      {
        focus: `${capitalize(focusDosha)} balance during hot Summer`,
        precautions: [
          'Avoid excessive heat exposure',
          'Stay well hydrated throughout day',
          'Reduce intense physical activity',
        ],
        routineTips: [
          'Exercise early morning or evening',
          'Include cooling foods and drinks',
          'Rest during peak heat hours',
        ],
      },
    ];
  } else if (ritu === 'varsha') {
    return [
      {
        focus: `${capitalize(focusDosha)} balance during Monsoon season`,
        precautions: [
          'Humid, cool environment increases certain doshas',
          'Maintain digestive fire with warm foods',
          'Be mindful of water quality',
        ],
        routineTips: [
          'Stimulate digestion with warming spices',
          'Protect from excessive moisture',
          'Maintain routine despite weather changes',
        ],
      },
    ];
  } else if (ritu === 'sharad') {
    return [
      {
        focus: `${capitalize(focusDosha)} balance in Autumn transition`,
        precautions: [
          'Temperature fluctuations affect balance',
          'Prepare body for colder months',
          'Adjust diet seasonally',
        ],
        routineTips: [
          'Include grounding root vegetables',
          'Begin warming practices gradually',
          'Stay consistent with routine',
        ],
      },
    ];
  } else if (ritu === 'hemanta') {
    return [
      {
        focus: `${capitalize(focusDosha)} balance in Early Winter`,
        precautions: [
          'Cold climate may increase certain doshas',
          'Maintain warmth and nourishment',
          'Boost immunity naturally',
        ],
        routineTips: [
          'Include warming oils and spices',
          'Nourishing foods support body',
          'Earlier bedtimes align with season',
        ],
      },
    ];
  } else {
    return [
      {
        focus: `${capitalize(focusDosha)} balance in Late Winter (Shishira)`,
        precautions: [
          'Extreme cold increases certain doshas',
          'Stay warm and well-protected',
          'Maintain strong digestive fire',
        ],
        routineTips: [
          'Oil massage (Abhyanga) is ideal',
          'Warm, nourishing foods essential',
          'Early sleep, gradual morning wake',
        ],
      },
    ];
  }
}

// ============ DYNAMIC RULE-BASED GUIDANCE GENERATION ============

import { LifestyleSignals, DynamicHealthGuidance, DynamicRecommendation } from '@/types/ayurveda';

/**
 * Generate fully dynamic, patient-specific health guidance
 * Rules are driven by risk levels, lifestyle signals, and season
 */
export function generateDynamicHealthGuidance(
  prakriti: Prakriti,
  riskAssessments: RiskAssessment[],
  lifestyleSignals: LifestyleSignals,
  ritu: Ritu
): DynamicHealthGuidance {
  const recommendations: DynamicRecommendation[] = [];
  let idCounter = 0;

  // Extract focus doshas (HIGH and MEDIUM risk)
  const focusAreas = riskAssessments
    .filter(r => r.level !== 'low')
    .sort((a, b) => b.score - a.score)
    .map(r => ({ dosha: r.dosha, riskScore: r.score, level: r.level }));

  // If no HIGH/MEDIUM risk, focus on primary dosha
  if (focusAreas.length === 0) {
    focusAreas.push({
      dosha: prakriti.primary,
      riskScore: prakriti.scores[prakriti.primary],
      level: 'low' as RiskLevel,
    });
  }

  // Apply lifestyle rules
  applyLifestyleRules(focusAreas, lifestyleSignals, recommendations, idCounter);

  // Apply diet rules (dosha + season)
  applyDietRules(focusAreas, ritu, recommendations, idCounter);

  // Apply mental wellbeing rules
  applyMentalWellnessRules(lifestyleSignals, focusAreas, recommendations, idCounter);

  // Apply seasonal rules
  applySeasonalRules(ritu, focusAreas, recommendations, idCounter);

  // Separate by priority
  const essentialActions = recommendations.filter(r => r.priority === 'essential');
  const recommendedPractices = recommendations.filter(r => r.priority === 'recommended');
  const optionalEnhancements = recommendations.filter(r => r.priority === 'optional');

  // Seasonal practices (always shown separately)
  const seasonalPractices = recommendations.filter(r => r.sources.includes('seasonal'));

  return {
    focusAreas,
    essentialActions,
    recommendedPractices,
    optionalEnhancements,
    seasonalPractices,
    disclaimer:
      'This guidance is preventive and educational. It does not replace professional medical consultation. Always consult with a healthcare provider before starting new health practices.',
  };
}

function applyLifestyleRules(
  focusAreas: { dosha: Dosha; riskScore: number; level: RiskLevel }[],
  signals: LifestyleSignals,
  recommendations: DynamicRecommendation[],
  baseId: number
): number {
  let id = baseId;

  focusAreas.forEach(area => {
    const { dosha, riskScore } = area;

    // VATA Rules
    if (dosha === 'vata') {
      if (signals.sleep === 'poor' || signals.sleep === 'fair') {
        recommendations.push({
          id: `rec-${id++}`,
          title: 'Establish Sleep Routine',
          description: 'Vata imbalance causes irregular sleep patterns',
          action: 'Go to bed by 9-10 PM, wake by 6 AM. Avoid screens 1 hour before sleep.',
          priority: riskScore > 70 ? 'essential' : 'recommended',
          triggers: ['High Vata risk', 'Poor sleep quality'],
          sources: ['risk-assessment', 'lifestyle'],
          icon: '😴',
          relatedDoshas: ['vata'],
        });
      }

      if (signals.stress === 'high' || signals.stress === 'moderate') {
        recommendations.push({
          id: `rec-${id++}`,
          title: 'Warm Oil Massage (Abhyanga)',
          description: 'Grounds Vata and calms nervous system',
          action: 'Self-massage with warm sesame oil, 15-20 minutes daily before shower',
          priority: riskScore > 80 ? 'essential' : 'recommended',
          triggers: ['Vata imbalance', 'High stress'],
          sources: ['risk-assessment', 'lifestyle'],
          icon: '🛢️',
          relatedDoshas: ['vata'],
        });
      }

      if (signals.exercise === 'low') {
        recommendations.push({
          id: `rec-${id++}`,
          title: 'Gentle, Grounding Movement',
          description: 'Low activity increases Vata airiness',
          action: 'Daily 30-minute walk, yoga (Yin/Restorative), or tai chi. Consistent timing.',
          priority: 'recommended',
          triggers: ['Low activity level', 'Vata dominance'],
          sources: ['lifestyle', 'risk-assessment'],
          icon: '🚶',
          relatedDoshas: ['vata'],
        });
      }

      if (signals.digestion === 'weak') {
        recommendations.push({
          id: `rec-${id++}`,
          title: 'Digestive Support',
          description: 'Weak digestion with Vata causes irregular nutrient absorption',
          action: 'Warm meals on regular schedule. Add ginger, cumin, fennel to food.',
          priority: 'essential',
          triggers: ['Weak digestion', 'Vata imbalance'],
          sources: ['lifestyle', 'risk-assessment'],
          icon: '🔥',
          relatedDoshas: ['vata'],
        });
      }
    }

    // PITTA Rules
    if (dosha === 'pitta') {
      if (signals.stress === 'high') {
        recommendations.push({
          id: `rec-${id++}`,
          title: 'Cooling Breathwork & Screen Breaks',
          description: 'High stress with Pitta = burnout risk',
          action: 'Practice Sitali (cooling breath) 5 min, 3x daily. 10-min break every hour.',
          priority: riskScore > 75 ? 'essential' : 'recommended',
          triggers: ['High Pitta risk', 'High stress'],
          sources: ['risk-assessment', 'lifestyle'],
          icon: '❄️',
          relatedDoshas: ['pitta'],
        });
      }

      if (signals.digestion === 'strong' && signals.diet === 'irregular') {
        recommendations.push({
          id: `rec-${id++}`,
          title: 'Regular Meal Schedule',
          description: 'Strong digestion with irregular eating creates acid imbalance',
          action: 'Eat meals at consistent times (8 AM, 12 PM, 6 PM). Avoid skipping.',
          priority: 'recommended',
          triggers: ['Irregular diet', 'Pitta tendency'],
          sources: ['lifestyle'],
          icon: '⏰',
          relatedDoshas: ['pitta'],
        });
      }

      if (signals.exercise === 'high') {
        recommendations.push({
          id: `rec-${id++}`,
          title: 'Moderate, Cooling Exercise',
          description: 'Intense exercise can aggravate Pitta heat',
          action: 'Switch to swimming, moon salutation yoga, or evening walks. Avoid peak sun.',
          priority: 'recommended',
          triggers: ['High activity', 'Pitta type'],
          sources: ['lifestyle', 'risk-assessment'],
          icon: '🏊',
          relatedDoshas: ['pitta'],
        });
      }
    }

    // KAPHA Rules
    if (dosha === 'kapha') {
      if (signals.exercise === 'low') {
        recommendations.push({
          id: `rec-${id++}`,
          title: 'Daily Stimulating Movement',
          description: 'Low activity with Kapha = sluggishness and weight gain',
          action: 'Daily 45-min vigorous yoga, running, or dancing. Morning is ideal.',
          priority: riskScore > 70 ? 'essential' : 'recommended',
          triggers: ['Low activity', 'Kapha imbalance'],
          sources: ['lifestyle', 'risk-assessment'],
          icon: '🏃',
          relatedDoshas: ['kapha'],
        });
      }

      if (signals.sleep === 'excellent' && signals.stress === 'low') {
        recommendations.push({
          id: `rec-${id++}`,
          title: 'Vary Daily Routine',
          description: 'Too much comfort increases Kapha stagnation',
          action: 'Try new activities weekly. Take varied routes. Engage socially.',
          priority: 'recommended',
          triggers: ['Kapha tendency', 'Routine stagnation'],
          sources: ['lifestyle'],
          icon: '🔄',
          relatedDoshas: ['kapha'],
        });
      }

      if (signals.digestion === 'weak') {
        recommendations.push({
          id: `rec-${id++}`,
          title: 'Stimulate Digestion',
          description: 'Weak digestion with Kapha = heaviness and sluggishness',
          action: 'Start day with warm lemon water and ginger. Eat light, warm, spiced meals.',
          priority: 'essential',
          triggers: ['Weak digestion', 'Kapha imbalance'],
          sources: ['lifestyle', 'risk-assessment'],
          icon: '🌶️',
          relatedDoshas: ['kapha'],
        });
      }
    }
  });

  return id;
}

function applyDietRules(
  focusAreas: { dosha: Dosha; riskScore: number; level: RiskLevel }[],
  ritu: Ritu,
  recommendations: DynamicRecommendation[],
  baseId: number
): number {
  let id = baseId;

  focusAreas.forEach(area => {
    const { dosha, riskScore } = area;

    // VATA Diet
    if (dosha === 'vata') {
      if (ritu === 'grishma' || ritu === 'varsha') {
        recommendations.push({
          id: `rec-${id++}`,
          title: 'Warm, Grounding Foods',
          description: `${capitalize(ritu)} season + Vata = need warm, oily foods for stability`,
          action: 'Cook all foods. Include ghee, sesame oil, root vegetables, warming spices.',
          priority: riskScore > 60 ? 'essential' : 'recommended',
          triggers: [`${capitalize(ritu)} season`, 'Vata imbalance'],
          sources: ['risk-assessment', 'seasonal'],
          icon: '🍲',
          relatedDoshas: ['vata'],
        });
      } else if (ritu === 'shishira' || ritu === 'hemanta') {
        recommendations.push({
          id: `rec-${id++}`,
          title: 'Nourishing Winter Foods',
          description: 'Cold season requires warming, strength-building meals',
          action: 'Soups, stews, grains, healthy oils. Avoid raw/cold foods.',
          priority: 'essential',
          triggers: ['Winter season', 'Vata cold weather'],
          sources: ['seasonal', 'risk-assessment'],
          icon: '🥘',
          relatedDoshas: ['vata'],
        });
      }
    }

    // PITTA Diet
    if (dosha === 'pitta') {
      if (ritu === 'grishma') {
        recommendations.push({
          id: `rec-${id++}`,
          title: 'Cooling Summer Foods & Hydration',
          description: 'Summer heat + Pitta = risk of inflammation and dehydration',
          action: 'Coconut water, cucumber, cooling herbs (cilantro, mint), reduce spices.',
          priority: riskScore > 70 ? 'essential' : 'recommended',
          triggers: ['Summer season', 'High Pitta'],
          sources: ['seasonal', 'risk-assessment'],
          icon: '🥒',
          relatedDoshas: ['pitta'],
        });
      }

      recommendations.push({
        id: `rec-${id++}`,
        title: 'Avoid Heating Foods',
        description: 'Pitta already hot; excess heat causes skin issues and acidity',
        action: 'Limit: red meat, spicy foods, alcohol, caffeine, deep-fried foods.',
        priority: riskScore > 60 ? 'recommended' : 'optional',
        triggers: ['Pitta type', 'Digestive sensitivity'],
        sources: ['risk-assessment'],
        icon: '🚫',
        relatedDoshas: ['pitta'],
      });
    }

    // KAPHA Diet
    if (dosha === 'kapha') {
      recommendations.push({
        id: `rec-${id++}`,
        title: 'Light, Stimulating Foods',
        description: 'Kapha tendency needs light, warm, spiced meals to stay active',
        action: 'Reduce oils, sweets, dairy. Favor legumes, light grains, warming spices.',
        priority: riskScore > 65 ? 'essential' : 'recommended',
        triggers: ['Kapha imbalance', 'Sluggishness risk'],
        sources: ['risk-assessment'],
        icon: '🥗',
        relatedDoshas: ['kapha'],
      });

      if (ritu === 'vasanta' || ritu === 'sharad') {
        recommendations.push({
          id: `rec-${id++}`,
          title: 'Seasonal Cleansing',
          description: `${capitalize(ritu)} season naturally aggravates Kapha; support elimination`,
          action: 'Warm lemon water, light meals, herbs: turmeric, ginger, fenugreek.',
          priority: 'recommended',
          triggers: [`${capitalize(ritu)} season`, 'Kapha aggravation'],
          sources: ['seasonal'],
          icon: '🌿',
          relatedDoshas: ['kapha'],
        });
      }
    }
  });

  return id;
}

function applyMentalWellnessRules(
  signals: LifestyleSignals,
  focusAreas: { dosha: Dosha; riskScore: number; level: RiskLevel }[],
  recommendations: DynamicRecommendation[],
  baseId: number
): number {
  let id = baseId;

  // Stress-driven rules (apply to all)
  if (signals.stress === 'high') {
    const topRisk = focusAreas[0]?.dosha;

    recommendations.push({
      id: `rec-${id++}`,
      title: 'Daily Mindfulness Practice',
      description: 'High stress impacts all doshas; mindfulness reduces cortisol',
      action: '5-10 min daily breath awareness or body scan meditation',
      priority: 'essential',
      triggers: ['High stress'],
      sources: ['lifestyle'],
      icon: '🧘',
      relatedDoshas: topRisk ? [topRisk] : ['vata', 'pitta', 'kapha'],
    });
  }

  if (signals.stress === 'moderate') {
    recommendations.push({
      id: `rec-${id++}`,
      title: 'Stress Management Practice',
      description: 'Moderate stress benefits from consistent mindfulness',
      action: 'Journaling, meditation, or nature walks, 3x weekly',
      priority: 'recommended',
      triggers: ['Moderate stress'],
      sources: ['lifestyle'],
      icon: '📝',
      relatedDoshas: focusAreas.map(f => f.dosha),
    });
  }

  return id;
}

function applySeasonalRules(
  ritu: Ritu,
  focusAreas: { dosha: Dosha; riskScore: number; level: RiskLevel }[],
  recommendations: DynamicRecommendation[],
  baseId: number
): number {
  let id = baseId;

  const ritInfo = RITU_DATA[ritu];
  const topDosha = focusAreas[0]?.dosha || 'vata';

  if (ritu === 'vasanta') {
    recommendations.push({
      id: `rec-${id++}`,
      title: 'Spring Cleansing & Allergies',
      description: 'Spring aggravates Kapha; support natural cleansing',
      action: 'Light meals, warming spices, avoid heavy dairy. Monitor allergies.',
      priority: 'recommended',
      triggers: ['Spring season (Vasanta)'],
      sources: ['seasonal'],
      icon: '🌸',
      relatedDoshas: ['kapha', 'pitta'],
    });
  } else if (ritu === 'grishma') {
    recommendations.push({
      id: `rec-${id++}`,
      title: 'Summer Hydration & Heat Protection',
      description: 'Intense heat depletes strength; require cooling and hydration',
      action: 'Drink plenty of water/coconut water. Avoid peak sun 10 AM-4 PM.',
      priority: 'essential',
      triggers: ['Summer season (Grishma)'],
      sources: ['seasonal'],
      icon: '☀️',
      relatedDoshas: ['pitta', 'vata'],
    });
  } else if (ritu === 'varsha') {
    recommendations.push({
      id: `rec-${id++}`,
      title: 'Monsoon Digestion & Purity',
      description: 'Monsoon aggravates Vata; humidity weakens digestion',
      action: 'Avoid raw foods, keep food warm. Use herbs: ginger, cumin, asafetida.',
      priority: 'recommended',
      triggers: ['Monsoon season (Varsha)'],
      sources: ['seasonal'],
      icon: '🌧️',
      relatedDoshas: ['vata', 'pitta'],
    });
  } else if (ritu === 'sharad') {
    recommendations.push({
      id: `rec-${id++}`,
      title: 'Autumn Transition Support',
      description: 'Temperature swings and Pitta transition require balance',
      action: 'Add cooling practices gradually. Monitor digestion and skin.',
      priority: 'recommended',
      triggers: ['Autumn season (Sharad)'],
      sources: ['seasonal'],
      icon: '🍂',
      relatedDoshas: ['pitta'],
    });
  } else if (ritu === 'hemanta') {
    recommendations.push({
      id: `rec-${id++}`,
      title: 'Early Winter Strength Building',
      description: 'Cold season builds strength; nourish well',
      action: 'Warming oils, nourishing foods, earlier sleep, moderate exercise.',
      priority: 'recommended',
      triggers: ['Early Winter (Hemanta)'],
      sources: ['seasonal'],
      icon: '❄️',
      relatedDoshas: ['vata', 'kapha'],
    });
  } else if (ritu === 'shishira') {
    recommendations.push({
      id: `rec-${id++}`,
      title: 'Late Winter Immune & Warmth',
      description: 'Extreme cold increases Vata and Kapha; boost immunity',
      action: 'Oil massage essential, warm foods, herbs (turmeric, ashwagandha).',
      priority: 'essential',
      triggers: ['Late Winter (Shishira)'],
      sources: ['seasonal'],
      icon: '🔥',
      relatedDoshas: ['vata', 'kapha'],
    });
  }

  return id;
}
