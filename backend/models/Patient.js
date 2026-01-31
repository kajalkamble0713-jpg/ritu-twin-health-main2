import mongoose from "mongoose";

const patientSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    patientName: {
      type: String,
      required: true,
    },
    age: {
      type: Number,
      required: true,
    },
    symptoms: {
      type: String,
      required: true,
    },
    doshaType: {
      type: String,
      enum: ["Vata", "Pitta", "Kapha", "Mixed"],
      required: true,
    },
    analysis: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Patient", patientSchema);
