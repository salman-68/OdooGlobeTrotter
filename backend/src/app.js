require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require("./routes/authRoutes");
const tripRoutes = require("./routes/tripRoutes");
const destinationRoutes = require("./routes/destinationRoutes");
const itineraryRoutes = require("./routes/itineraryRoutes");
const shareRoutes = require("./routes/shareRoutes");
const adminRoutes = require("./routes/adminRoutes");
const prisma = require("./lib/prisma");

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "50mb" })); // allow larger payloads for base64 images
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Basic Route for testing
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Globetrotter Backend is running' });
});

// Database health check
app.get("/api/health/db", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      status: "OK",
      database: "Connected",
    });
  } catch (error) {
    console.error("Database connection error:", error);
    res.status(500).json({
      status: "ERROR",
      database: "Disconnected",
    });
  }
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/trips", tripRoutes);
app.use("/api/destinations", destinationRoutes);
app.use("/api/itinerary", itineraryRoutes);
app.use("/api", itineraryRoutes); // Mounts /api/trips/:tripId/full, /api/stops/..., /api/activities/...
app.use("/api/share", shareRoutes);
app.use("/api/admin", adminRoutes);

module.exports = app;
