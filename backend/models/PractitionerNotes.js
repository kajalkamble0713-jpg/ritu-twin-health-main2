import mongoose from "mongoose";

const PractitionerNotesSchema = new mongoose.Schema(
  {
    // References
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Note content
    content: {
      type: String,
      required: true,
      minlength: 1,
      maxlength: 5000,
    },

    // Tags for organization
    tags: [
      {
        type: String,
        maxlength: 50,
      },
    ],

    // Note type (for categorization)
    noteType: {
      type: String,
      enum: ["observation", "recommendation", "follow-up", "general", "warning"],
      default: "general",
    },

    // Associated snapshot (optional)
    snapshotId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TwinSnapshot",
    },

    // Is this note marked as important?
    isPinned: {
      type: Boolean,
      default: false,
    },

    // Timestamps
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient querying
PractitionerNotesSchema.index({ patientId: 1, createdAt: -1 });
PractitionerNotesSchema.index({ userId: 1, createdAt: -1 });
PractitionerNotesSchema.index({ isPinned: 1, patientId: 1 });

export default mongoose.model("PractitionerNotes", PractitionerNotesSchema);
