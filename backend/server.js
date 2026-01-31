import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { MongoMemoryServer } from "mongodb-memory-server";
import authRoutes from "./routes/authRoutes.js";
import patientRoutes from "./routes/patientRoutes.js";
import snapshotRoutes from "./routes/snapshotRoutes.js";
import notesRoutes from "./routes/notesRoutes.js";
import assessmentRoutes from "./routes/assessmentRoutes.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/snapshots", snapshotRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api/assessment", assessmentRoutes);

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ message: "Backend server is running" });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

const PORT = parseInt(process.env.PORT, 10) || 5000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/ritu-health";
const USE_MEMORY_DB = process.env.USE_MEMORY_DB ?? "true";

// Crash handlers – log and exit cleanly
process.on("uncaughtException", (err) => {
  console.error("Uncaught exception:", err);
  process.exit(1);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled rejection at:", promise, "reason:", reason);
  process.exit(1);
});

// Start only after MongoDB is connected (avoids binding port then crashing on DB fail)
async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB connected successfully");
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    if (USE_MEMORY_DB === "true") {
      console.log("Starting in-memory MongoDB for development...");
      const mem = await MongoMemoryServer.create();
      const uri = mem.getUri();
      await mongoose.connect(uri);
      console.log("In-memory MongoDB connected");
    } else {
      console.error("Make sure MongoDB is running:", MONGODB_URI);
      process.exit(1);
    }
  }

  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(`\nPort ${PORT} is already in use.`);
      console.error("Free the port (PowerShell): Get-NetTCPConnection -LocalPort " + PORT + " | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }");
      console.error("Or set a different PORT in backend/.env");
      process.exit(1);
    }
    throw err;
  });
}

start();
