import Patient from "../models/Patient.js";
import TwinSnapshot from "../models/TwinSnapshot.js";
import { getCurrentRituHelper, generateSnapshotData } from "./snapshotHelper.js";

export const getPatients = async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const patients = await Patient.find({ userId }).sort({ createdAt: -1 });
    res.json(patients);
  } catch (error) {
    console.error("Error fetching patients:", error);
    res.status(500).json({ message: "Error fetching patients" });
  }
};

export const addPatient = async (req, res) => {
  try {
    const { userId, patientName, age, symptoms, doshaType } = req.body;

    if (!userId || !patientName || !age || !symptoms || !doshaType) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Simple analysis based on dosha type
    const analysis = generateAnalysis(doshaType, symptoms);

    const patient = new Patient({
      userId,
      patientName,
      age,
      symptoms,
      doshaType,
      analysis,
    });

    await patient.save();

    // AUTO-GENERATE INITIAL SNAPSHOT
    try {
      const snapshotData = generateSnapshotData(patient, userId, age);
      const snapshot = new TwinSnapshot(snapshotData);
      await snapshot.save();
    } catch (snapshotError) {
      console.warn("Warning: Could not generate initial snapshot:", snapshotError);
      // Don't fail patient creation if snapshot fails
    }

    res.status(201).json({
      message: "Patient added successfully",
      patient,
    });
  } catch (error) {
    console.error("Error adding patient:", error);
    res.status(500).json({ message: "Error adding patient" });
  }
};

export const updatePatient = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, patientName, age, symptoms, doshaType } = req.body;

    const patient = await Patient.findByIdAndUpdate(
      id,
      { patientName, age, symptoms, doshaType },
      { new: true }
    );

    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    // AUTO-GENERATE SNAPSHOT ON UPDATE
    try {
      const snapshotData = generateSnapshotData(patient, userId, age);
      const snapshot = new TwinSnapshot(snapshotData);
      await snapshot.save();
    } catch (snapshotError) {
      console.warn("Warning: Could not generate snapshot on update:", snapshotError);
    }

    res.json({
      message: "Patient updated successfully",
      patient,
    });
  } catch (error) {
    console.error("Error updating patient:", error);
    res.status(500).json({ message: "Error updating patient" });
  }
};

export const deletePatient = async (req, res) => {
  try {
    const { id } = req.params;

    const patient = await Patient.findByIdAndDelete(id);

    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.json({ message: "Patient deleted successfully" });
  } catch (error) {
    console.error("Error deleting patient:", error);
    res.status(500).json({ message: "Error deleting patient" });
  }
};

// Simple analysis generator based on dosha type
function generateAnalysis(doshaType, symptoms) {
  const doshaGuidance = {
    Vata:
      "For Vata imbalance: Warm, grounding foods recommended. Practice regular meditation and yoga. Maintain consistent routine.",
    Pitta:
      "For Pitta imbalance: Cooling foods and activities recommended. Avoid excess heat. Include more salads and coconut water.",
    Kapha:
      "For Kapha imbalance: Stimulating activities recommended. Prefer dry, light foods. Regular exercise is beneficial.",
    Mixed:
      "For mixed Dosha: Balanced approach with personalized recommendations based on predominant symptoms.",
  };

  return (
    doshaGuidance[doshaType] ||
    "Consult with an Ayurvedic practitioner for personalized analysis."
  );
}
