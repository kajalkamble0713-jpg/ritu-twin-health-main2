/**
 * Helper functions for generating TwinSnapshot data
 * Bridges frontend rule engine with backend storage
 */

// Get current Ritu based on month
export function getCurrentRituHelper(date = new Date()) {
  const month = date.getMonth(); // 0-11

  if (month >= 2 && month < 4) return { name: "vasanta", displayName: "Vasanta (Spring)" };
  if (month >= 4 && month < 6) return { name: "grishma", displayName: "Grishma (Summer)" };
  if (month >= 6 && month < 8) return { name: "varsha", displayName: "Varsha (Monsoon)" };
  if (month >= 8 && month < 10) return { name: "sharad", displayName: "Sharad (Autumn)" };
  if (month >= 10 || month < 0) return { name: "hemanta", displayName: "Hemanta (Early Winter)" };
  return { name: "shishira", displayName: "Shishira (Late Winter)" };
}

// Map dosha string to prakriti structure
function doshaStringToPrakriti(doshaType) {
  const mapping = {
    Vata: {
      primary: "vata",
      secondary: null,
      scores: { vata: 45, pitta: 30, kapha: 25 },
    },
    Pitta: {
      primary: "pitta",
      secondary: null,
      scores: { vata: 25, pitta: 45, kapha: 30 },
    },
    Kapha: {
      primary: "kapha",
      secondary: null,
      scores: { vata: 30, pitta: 25, kapha: 45 },
    },
    Mixed: {
      primary: "vata",
      secondary: "pitta",
      scores: { vata: 35, pitta: 35, kapha: 30 },
    },
  };
  return mapping[doshaType] || mapping.Mixed;
}

// Calculate dosha risk based on prakriti and season
function calculateDoshaRisk(dosha, prakriti, ritu) {
  const baseRisk = prakriti.scores[dosha] || 25;

  // Season-based multipliers
  const seasonMultipliers = {
    vata: {
      vasanta: 1.0,
      grishma: 0.9,
      varsha: 1.4,
      sharad: 0.95,
      hemanta: 1.3,
      shishira: 1.2,
    },
    pitta: {
      vasanta: 0.9,
      grishma: 1.4,
      varsha: 1.0,
      sharad: 1.3,
      hemanta: 0.8,
      shishira: 0.85,
    },
    kapha: {
      vasanta: 1.4,
      grishma: 0.8,
      varsha: 1.0,
      sharad: 0.9,
      hemanta: 1.1,
      shishira: 1.3,
    },
  };

  const multiplier = seasonMultipliers[dosha]?.[ritu] || 1.0;
  const adjustedRisk = Math.min(100, baseRisk * multiplier);

  return {
    score: Math.round(adjustedRisk),
    level: adjustedRisk < 30 ? "low" : adjustedRisk < 70 ? "medium" : "high",
  };
}

// Generate reason for risk
function generateRiskExplanation(dosha, prakriti, ritu, risk) {
  const seasonExplanations = {
    vata: {
      vasanta: "Spring is generally balanced for Vata.",
      grishma: "Summer's dry heat slightly aggravates Vata.",
      varsha: "Monsoon's erratic weather strongly aggravates Vata.",
      sharad: "Autumn transition moderately affects Vata.",
      hemanta: "Early winter's cold increases Vata instability.",
      shishira: "Late winter's extreme cold intensifies Vata challenges.",
    },
    pitta: {
      vasanta: "Spring warmth begins Pitta accumulation.",
      grishma: "Summer heat strongly aggravates Pitta. Highest risk season.",
      varsha: "Monsoon is generally pacifying for Pitta.",
      sharad: "Autumn's clear skies and residual heat cause Pitta flare-ups.",
      hemanta: "Early winter cools and pacifies Pitta.",
      shishira: "Late winter further reduces Pitta imbalance risk.",
    },
    kapha: {
      vasanta: "Spring warmth liquefies accumulated Kapha. High risk.",
      grishma: "Summer's heat pacifies Kapha naturally.",
      varsha: "Monsoon dampness supports Kapha balance.",
      sharad: "Autumn drying helps Kapha manage.",
      hemanta: "Early winter cold begins Kapha accumulation.",
      shishira: "Late winter's extreme cold peaks Kapha accumulation.",
    },
  };

  const basePrimaryMsg = prakriti.primary === dosha 
    ? `As a ${dosha}-dominant person, `
    : `Despite secondary ${dosha} influence, `;

  const seasonalExplanation = seasonExplanations[dosha]?.[ritu] || "Seasonal effects vary.";

  return basePrimaryMsg + seasonalExplanation.toLowerCase();
}

// Generate warning flags
function generateWarningFlags(doshaRisks, prakriti, ritu) {
  const flags = [];

  // High risk warning
  Object.entries(doshaRisks).forEach(([dosha, risk]) => {
    if (risk.level === "high") {
      flags.push({
        flag: `HIGH_${dosha.toUpperCase()}_RISK`,
        severity: "caution",
        message: `Heightened ${dosha} imbalance risk detected this season.`,
      });
    }
  });

  // Seasonal sensitivity
  if (prakriti.primary === "vata" && ritu === "varsha") {
    flags.push({
      flag: "VATA_MONSOON_SENSITIVITY",
      severity: "notice",
      message: "Vata-dominant individuals are especially sensitive during monsoon.",
    });
  }
  if (prakriti.primary === "pitta" && ritu === "grishma") {
    flags.push({
      flag: "PITTA_SUMMER_SENSITIVITY",
      severity: "notice",
      message: "Pitta-dominant individuals are especially sensitive during summer.",
    });
  }
  if (prakriti.primary === "kapha" && ritu === "vasanta") {
    flags.push({
      flag: "KAPHA_SPRING_SENSITIVITY",
      severity: "notice",
      message: "Kapha-dominant individuals are especially sensitive during spring.",
    });
  }

  // Incomplete data warning
  if (!prakriti.scores || Object.values(prakriti.scores).some(s => s === 0)) {
    flags.push({
      flag: "INCOMPLETE_DATA",
      severity: "info",
      message: "Patient profile could be more complete for better analysis.",
    });
  }

  return flags;
}

// Generate season-critical recommendations
function generateSeasonCriticalPoints(doshaRisks, ritu) {
  const points = [];

  const criticalRecommendations = {
    vasanta: [
      "Spring cleaning and detoxification may be beneficial.",
      "Warm spices help manage Kapha accumulation.",
    ],
    grishma: [
      "Stay hydrated and consume cooling foods.",
      "Avoid excessive sun exposure and heat.",
    ],
    varsha: [
      "Maintain digestive fire with warming spices.",
      "Avoid cold, damp environments when possible.",
    ],
    sharad: [
      "Include cooling herbs like neem to manage Pitta.",
      "Favor sweet, cooling foods and drinks.",
    ],
    hemanta: [
      "Nourishing, warming foods support this season.",
      "Oil massage aids circulation in cold weather.",
    ],
    shishira: [
      "Maintain consistent warm routine.",
      "Spiced ghee and warm milk support immunity.",
    ],
  };

  return criticalRecommendations[ritu] || [];
}

// Main function: Generate complete snapshot data
export function generateSnapshotData(patient, userId, age) {
  const ritu = getCurrentRituHelper();
  const prakriti = doshaStringToPrakriti(patient.doshaType);

  // Calculate risks for all three doshas
  const doshaRisks = {
    vata: calculateDoshaRisk("vata", prakriti, ritu.name),
    pitta: calculateDoshaRisk("pitta", prakriti, ritu.name),
    kapha: calculateDoshaRisk("kapha", prakriti, ritu.name),
  };

  // Determine dominant risks
  const dominantRisks = Object.entries(doshaRisks)
    .map(([dosha, risk]) => ({
      dosha,
      level: risk.level,
      score: risk.score,
      explanation: generateRiskExplanation(dosha, prakriti, ritu.name, risk),
    }))
    .sort((a, b) => b.score - a.score);

  // Generate warnings
  const warningFlags = generateWarningFlags(doshaRisks, prakriti, ritu.name);

  // Calculate confidence (0-100)
  const dataCompleteness = patient.age && patient.symptoms && patient.doshaType ? 90 : 70;
  const confidence = Math.min(85, dataCompleteness + (age ? 5 : 0));

  // Season-critical points
  const seasonCriticalPoints = generateSeasonCriticalPoints(doshaRisks, ritu.name);

  // Generate basic recommendations
  const recommendations = [
    {
      category: "diet",
      title: `${ritu.displayName} Diet Guidelines`,
      description: `Favor ${dominantRisks[0].dosha === "pitta" ? "cooling" : dominantRisks[0].dosha === "vata" ? "warming, grounding" : "light, stimulating"} foods this season.`,
      priority: dominantRisks[0].level === "high" ? "essential" : "recommended",
      seasonSpecific: true,
    },
    {
      category: "lifestyle",
      title: `Seasonal Routine Adjustment`,
      description: `Maintain consistent daily routine adapted for ${ritu.displayName}.`,
      priority: "recommended",
      seasonSpecific: true,
    },
    {
      category: "exercise",
      title: `${ritu.displayName} Movement`,
      description: `Choose ${dominantRisks[0].dosha === "pitta" ? "cooling exercises like swimming" : dominantRisks[0].dosha === "vata" ? "grounding practices like yoga" : "stimulating activities like walking"}.`,
      priority: "recommended",
      seasonSpecific: true,
    },
  ];

  // Simplified reasoning (backend doesn't have full rule engine)
  const reasoning = [
    {
      ruleId: "PRAKRITI_BASE",
      ruleName: `${prakriti.primary.toUpperCase()} Constitution Foundation`,
      description: `Patient's primary dosha is ${prakriti.primary}`,
      weight: 0.3,
      condition: `prakriti.primary === '${prakriti.primary}'`,
      fired: true,
      order: 0,
    },
    {
      ruleId: `SEASON_${ritu.name.toUpperCase()}`,
      ruleName: `${ritu.displayName} Seasonal Effects`,
      description: `Current season affects dosha balance`,
      weight: 0.4,
      condition: `ritu === '${ritu.name}'`,
      fired: true,
      order: 1,
    },
    ...(age && age >= 50
      ? [
          {
            ruleId: "AGE_ADJUSTMENT",
            ruleName: "Age-Related Dosha Shift",
            description: "Patient age influences Vata prevalence",
            weight: 0.1,
            condition: `age >= 50`,
            fired: true,
            order: 2,
          },
        ]
      : []),
  ];

  return {
    patientId: patient._id,
    userId,
    ritu: ritu.name,
    rituDisplayName: ritu.displayName,
    prakriti,
    doshaRisks,
    dominantRisks,
    reasoning,
    confidence,
    dataCompleteness,
    warningFlags,
    seasonCriticalPoints,
    recommendations,
  };
}
