import PractitionerNotes from "../models/PractitionerNotes.js";
import Patient from "../models/Patient.js";

/**
 * Get all notes for a patient
 */
export const getPatientNotes = async (req, res) => {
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

    // Pinned notes first, then sorted by creation date
    const notes = await PractitionerNotes.find({ patientId, userId })
      .sort({ isPinned: -1, createdAt: -1 });

    res.json(notes);
  } catch (error) {
    console.error("Error fetching notes:", error);
    res.status(500).json({ message: "Error fetching notes" });
  }
};

/**
 * Add a new note to a patient
 */
export const addNote = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { userId, content, tags, noteType, snapshotId } = req.body;

    if (!userId || !content) {
      return res.status(400).json({ message: "User ID and content are required" });
    }

    // Verify patient belongs to user
    const patient = await Patient.findOne({ _id: patientId, userId });
    if (!patient) {
      return res.status(404).json({ message: "Patient not found or unauthorized" });
    }

    const note = new PractitionerNotes({
      patientId,
      userId,
      content,
      tags: tags || [],
      noteType: noteType || "general",
      snapshotId: snapshotId || undefined,
    });

    await note.save();

    res.status(201).json({
      message: "Note added successfully",
      note,
    });
  } catch (error) {
    console.error("Error adding note:", error);
    res.status(500).json({ message: "Error adding note" });
  }
};

/**
 * Update a note
 */
export const updateNote = async (req, res) => {
  try {
    const { noteId } = req.params;
    const { userId, content, tags, noteType, isPinned } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    // Verify note belongs to user
    const note = await PractitionerNotes.findOne({
      _id: noteId,
      userId,
    });

    if (!note) {
      return res.status(404).json({ message: "Note not found or unauthorized" });
    }

    if (content) note.content = content;
    if (tags) note.tags = tags;
    if (noteType) note.noteType = noteType;
    if (isPinned !== undefined) note.isPinned = isPinned;
    note.updatedAt = new Date();

    await note.save();

    res.json({
      message: "Note updated successfully",
      note,
    });
  } catch (error) {
    console.error("Error updating note:", error);
    res.status(500).json({ message: "Error updating note" });
  }
};

/**
 * Delete a note
 */
export const deleteNote = async (req, res) => {
  try {
    const { noteId } = req.params;
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const note = await PractitionerNotes.findOneAndDelete({
      _id: noteId,
      userId,
    });

    if (!note) {
      return res.status(404).json({ message: "Note not found or unauthorized" });
    }

    res.json({
      message: "Note deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting note:", error);
    res.status(500).json({ message: "Error deleting note" });
  }
};

/**
 * Get notes by type (filter)
 */
export const getNotesByType = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { noteType, userId } = req.query;

    if (!userId || !noteType) {
      return res.status(400).json({ message: "User ID and note type are required" });
    }

    const notes = await PractitionerNotes.find({
      patientId,
      userId,
      noteType,
    }).sort({ createdAt: -1 });

    res.json(notes);
  } catch (error) {
    console.error("Error fetching notes by type:", error);
    res.status(500).json({ message: "Error fetching notes" });
  }
};

/**
 * Toggle pin status of a note
 */
export const togglePinNote = async (req, res) => {
  try {
    const { noteId } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const note = await PractitionerNotes.findOne({
      _id: noteId,
      userId,
    });

    if (!note) {
      return res.status(404).json({ message: "Note not found or unauthorized" });
    }

    note.isPinned = !note.isPinned;
    await note.save();

    res.json({
      message: "Note pin status updated",
      note,
    });
  } catch (error) {
    console.error("Error toggling pin:", error);
    res.status(500).json({ message: "Error updating note" });
  }
};
