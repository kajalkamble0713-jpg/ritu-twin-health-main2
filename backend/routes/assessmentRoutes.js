import express from "express";
import {
  submitAssessment,
  getLatestAssessment,
  getAllAssessments,
  deleteAssessment,
} from "../controllers/assessmentController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Submit new assessment
router.post("/:userId", authMiddleware, submitAssessment);

// Get latest assessment for user
router.get("/:userId/latest", authMiddleware, getLatestAssessment);

// Get all assessments for user
router.get("/:userId/all", authMiddleware, getAllAssessments);

// Delete specific assessment
router.delete("/:assessmentId", authMiddleware, deleteAssessment);

export default router;
