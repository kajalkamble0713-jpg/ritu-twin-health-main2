import express from "express";
import {
  getPatientNotes,
  addNote,
  updateNote,
  deleteNote,
  getNotesByType,
  togglePinNote,
} from "../controllers/notesController.js";

const router = express.Router();

// GET /api/notes/patient/:patientId - Get all notes for a patient
router.get("/patient/:patientId", getPatientNotes);

// POST /api/notes/patient/:patientId - Add new note
router.post("/patient/:patientId", addNote);

// GET /api/notes/type/:patientId - Get notes by type
router.get("/type/:patientId", getNotesByType);

// PUT /api/notes/:noteId - Update note
router.put("/:noteId", updateNote);

// DELETE /api/notes/:noteId - Delete note
router.delete("/:noteId", deleteNote);

// PUT /api/notes/pin/:noteId - Toggle pin status
router.put("/pin/:noteId", togglePinNote);

export default router;
