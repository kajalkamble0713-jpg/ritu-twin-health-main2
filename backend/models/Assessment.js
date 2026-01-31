import mongoose from "mongoose";

const assessmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Raw dosha scores (sum of weights)
    scores: {
      vata: {
        type: Number,
        required: true,
      },
      pitta: {
        type: Number,
        required: true,
      },
      kapha: {
        type: Number,
        required: true,
      },
    },
    // Normalized percentages
    percentages: {
      vata: {
        type: Number,
        required: true,
      },
      pitta: {
        type: Number,
        required: true,
      },
      kapha: {
        type: Number,
        required: true,
      },
    },
    // Prakriti determination
    primary: {
      type: String,
      enum: ["vata", "pitta", "kapha"],
      required: true,
    },
    secondary: {
      type: String,
      enum: ["vata", "pitta", "kapha", null],
      default: null,
    },
    // Confidence score (0-100)
    confidence: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    // User's answers to each question
    answers: {
      type: Map,
      of: Number, // question ID -> selected option index
    },
    assessedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Index for fast lookup by user
assessmentSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("Assessment", assessmentSchema);
