import mongoose from "mongoose";

const TwinSnapshotSchema = new mongoose.Schema(
  {
    // Reference to patient and user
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

    // Seasonal context
    ritu: {
      type: String,
      enum: ["vasanta", "grishma", "varsha", "sharad", "hemanta", "shishira"],
      required: true,
    },
    rituDisplayName: String,

    // Prakriti information (captured at snapshot time)
    prakriti: {
      primary: String,
      secondary: String,
      scores: {
        vata: Number,
        pitta: Number,
        kapha: Number,
      },
    },

    // Dosha risk assessment for this season
    doshaRisks: {
      vata: {
        score: Number, // 0-100
        level: {
          type: String,
          enum: ["low", "medium", "high"],
        },
        explanation: String,
      },
      pitta: {
        score: Number,
        level: {
          type: String,
          enum: ["low", "medium", "high"],
        },
        explanation: String,
      },
      kapha: {
        score: Number,
        level: {
          type: String,
          enum: ["low", "medium", "high"],
        },
        explanation: String,
      },
    },

    // Dominant risks (sorted by severity)
    dominantRisks: [
      {
        dosha: String,
        level: String,
        score: Number,
        explanation: String,
      },
    ],

    // Rule traceability (clinical reasoning path)
    reasoning: [
      {
        ruleId: String,
        ruleName: String,
        description: String,
        weight: Number, // 0-1 contribution
        condition: String, // Human-readable condition
        fired: Boolean, // Did this rule apply?
        order: Number, // Execution order
      },
    ],

    // Confidence in this analysis
    confidence: {
      type: Number,
      min: 0,
      max: 100,
      description: "Confidence level of analysis (0-100)",
    },

    // Data quality indicators
    dataCompleteness: {
      type: Number,
      min: 0,
      max: 100,
      description: "% of patient data fields populated",
    },

    // Early warning flags (non-alarming)
    warningFlags: [
      {
        flag: String,
        severity: {
          type: String,
          enum: ["info", "notice", "caution"],
        },
        message: String,
      },
    ],

    // Season-critical guidance highlights
    seasonCriticalPoints: [String],

    // Recommendations snapshot
    recommendations: [
      {
        category: String,
        title: String,
        description: String,
        priority: {
          type: String,
          enum: ["essential", "recommended", "optional"],
        },
        seasonSpecific: Boolean,
      },
    ],

    // Timestamp
    capturedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient querying
TwinSnapshotSchema.index({ patientId: 1, capturedAt: -1 });
TwinSnapshotSchema.index({ userId: 1, capturedAt: -1 });
TwinSnapshotSchema.index({ ritu: 1, patientId: 1 });

export default mongoose.model("TwinSnapshot", TwinSnapshotSchema);
