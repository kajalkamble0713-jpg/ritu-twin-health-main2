import express from "express";
import {
  getPatientSnapshots,
  getLatestSnapshot,
  createSnapshot,
  getSnapshotsByRitu,
  getPatientRiskProgression,
} from "../controllers/snapshotController.js";

const router = express.Router();

// GET /api/snapshots/patient/:patientId - Get all snapshots for a patient
router.get("/patient/:patientId", getPatientSnapshots);

// GET /api/snapshots/latest/:patientId - Get latest snapshot
router.get("/latest/:patientId", getLatestSnapshot);

// POST /api/snapshots - Create new snapshot
router.post("/", createSnapshot);

// GET /api/snapshots/ritu/:patientId - Get snapshots by season
router.get("/ritu/:patientId", getSnapshotsByRitu);

// GET /api/snapshots/progression/:patientId - Get risk progression over time
router.get("/progression/:patientId", getPatientRiskProgression);

export default router;
