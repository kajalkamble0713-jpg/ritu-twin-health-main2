import Assessment from "../models/Assessment.js";

/**
 * Calculate Prakriti from answers
 * Mimics the frontend calculation logic
 */
function calculatePrakriti(answers, questionsData) {
  const scores = { vata: 0, pitta: 0, kapha: 0 };
  let totalQuestions = 0;

  questionsData.forEach((question) => {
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
  const percentages = {
    vata: Math.round((scores.vata / total) * 100),
    pitta: Math.round((scores.pitta / total) * 100),
    kapha: Math.round((scores.kapha / total) * 100),
  };

  // Determine primary and secondary
  const sorted = Object.entries(percentages)
    .sort((a, b) => b[1] - a[1])
    .map(([dosha, percentage]) => ({ dosha, percentage }));

  const primary = sorted[0].dosha;
  const secondary =
    sorted[1].percentage > 25 ? sorted[1].dosha : null;

  // Confidence based on dominance gap
  const dominanceGap = sorted[0].percentage - sorted[1].percentage;
  const confidence = Math.min(100, 50 + dominanceGap);

  return {
    scores,
    percentages,
    primary,
    secondary,
    confidence: Math.round(confidence),
  };
}

export const submitAssessment = async (req, res) => {
  try {
    const { userId } = req.params;
    const { answers, questionsData } = req.body;

    // Validate user ID matches request
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    // Validate answers
    if (!answers || typeof answers !== "object") {
      return res.status(400).json({ message: "Valid answers object is required" });
    }

    if (!questionsData || !Array.isArray(questionsData)) {
      return res.status(400).json({ message: "Questions data is required" });
    }

    // Calculate prakriti
    const prakriti = calculatePrakriti(answers, questionsData);

    // Save assessment to database
    const assessment = new Assessment({
      userId,
      scores: prakriti.scores,
      percentages: prakriti.percentages,
      primary: prakriti.primary,
      secondary: prakriti.secondary,
      confidence: prakriti.confidence,
      answers: new Map(Object.entries(answers)),
      assessedAt: new Date(),
    });

    await assessment.save();

    res.status(201).json({
      message: "Assessment submitted successfully",
      assessment,
    });
  } catch (error) {
    console.error("Error submitting assessment:", error);
    res.status(500).json({ message: "Error submitting assessment" });
  }
};

export const getLatestAssessment = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    // Fetch latest assessment for user
    const assessment = await Assessment.findOne({ userId })
      .sort({ createdAt: -1 })
      .lean();

    if (!assessment) {
      return res.status(404).json({ message: "No assessment found for this user" });
    }

    // Convert answers Map back to object for JSON serialization
    const assessmentData = {
      ...assessment,
      answers: Object.fromEntries(assessment.answers || []),
    };

    res.json(assessmentData);
  } catch (error) {
    console.error("Error fetching assessment:", error);
    res.status(500).json({ message: "Error fetching assessment" });
  }
};

export const getAllAssessments = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    // Fetch all assessments for user, sorted by date (newest first)
    const assessments = await Assessment.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    res.json(assessments);
  } catch (error) {
    console.error("Error fetching assessments:", error);
    res.status(500).json({ message: "Error fetching assessments" });
  }
};

export const deleteAssessment = async (req, res) => {
  try {
    const { assessmentId } = req.params;

    const assessment = await Assessment.findByIdAndDelete(assessmentId);

    if (!assessment) {
      return res.status(404).json({ message: "Assessment not found" });
    }

    res.json({
      message: "Assessment deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting assessment:", error);
    res.status(500).json({ message: "Error deleting assessment" });
  }
};
