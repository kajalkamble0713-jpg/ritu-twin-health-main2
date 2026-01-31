import TwinSnapshot from "../models/TwinSnapshot.js";
import Patient from "../models/Patient.js";

/**
 * Get all snapshots for a patient
 * Shows progression history
 */
export const getPatientSnapshots = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    // Verify patient belongs to user
    const patient = await Patient.findOne({ _id: patientId, userId });
    if (!patient) {
      return res.status(404).json({ message: "Patient not found or unauthorized" });
    }

    const snapshots = await TwinSnapshot.find({ patientId, userId })
      .sort({ capturedAt: -1 })
      .limit(20);

    res.json(snapshots);
  } catch (error) {
    console.error("Error fetching snapshots:", error);
    res.status(500).json({ message: "Error fetching snapshots" });
  }
};

/**
 * Get latest snapshot for a patient
 */
export const getLatestSnapshot = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const snapshot = await TwinSnapshot.findOne({ patientId, userId })
      .sort({ capturedAt: -1 })
      .limit(1);

    if (!snapshot) {
      return res.status(404).json({ message: "No snapshots found for patient" });
    }

    res.json(snapshot);
  } catch (error) {
    console.error("Error fetching latest snapshot:", error);
    res.status(500).json({ message: "Error fetching snapshot" });
  }
};

/**
 * Create a new snapshot (called by patientController after analysis)
 */
export const createSnapshot = async (req, res) => {
  try {
    const {
      patientId,
      userId,
      ritu,
      rituDisplayName,
      prakriti,
      doshaRisks,
      dominantRisks,
      reasoning,
      confidence,
      dataCompleteness,
      warningFlags,
      seasonCriticalPoints,
      recommendations,
    } = req.body;

    if (!patientId || !userId) {
      return res.status(400).json({ message: "Patient ID and User ID are required" });
    }

    const snapshot = new TwinSnapshot({
      patientId,
      userId,
      ritu,
      rituDisplayName,
      prakriti,
      doshaRisks,
      dominantRisks,
      reasoning,
      confidence,
      dataCompleteness,
      warningFlags,
      seasonCriticalPoints,
      recommendations,
    });

    await snapshot.save();

    res.status(201).json({
      message: "Snapshot created successfully",
      snapshot,
    });
  } catch (error) {
    console.error("Error creating snapshot:", error);
    res.status(500).json({ message: "Error creating snapshot" });
  }
};

/**
 * Get snapshots for a specific season
 * Useful for seasonal trend analysis
 */
export const getSnapshotsByRitu = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { ritu, userId } = req.query;

    if (!userId || !ritu) {
      return res.status(400).json({ message: "User ID and Ritu are required" });
    }

    const snapshots = await TwinSnapshot.find({
      patientId,
      userId,
      ritu,
    }).sort({ capturedAt: -1 });

    res.json(snapshots);
  } catch (error) {
    console.error("Error fetching seasonal snapshots:", error);
    res.status(500).json({ message: "Error fetching snapshots" });
  }
};

/**
 * Compare patient risk across seasons
 * Returns risk progression
 */
export const getPatientRiskProgression = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const snapshots = await TwinSnapshot.find({ patientId, userId })
      .sort({ capturedAt: -1 })
      .limit(12); // Last year of snapshots

    const progression = snapshots.map((snap) => ({
      ritu: snap.ritu,
      capturedAt: snap.capturedAt,
      doshaRisks: snap.doshaRisks,
      dominantRisks: snap.dominantRisks,
      confidence: snap.confidence,
    }));

    res.json(progression);
  } catch (error) {
    console.error("Error fetching risk progression:", error);
    res.status(500).json({ message: "Error fetching progression" });
  }
};
