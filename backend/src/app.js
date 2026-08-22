const express = require('express');
const cors = require('cors');

const authRoutes = require("./routes/authRoutes");
require('dotenv').config();
const prisma = require("./lib/prisma");
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Basic Route for testing
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Globetrotter Backend is running' });
});


app.get("/api/health/db", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.json({
      status: "OK",
      database: "Connected",
    });
  } catch (error) {
    console.error(
      "Database connection error:",
      error
    );

    res.status(500).json({
      status: "ERROR",
      database: "Disconnected",
    });
  }
});
app.use("/api/auth", authRoutes);


const tripRoutes = require("./routes/tripRoutes");

app.use("/api/trips", tripRoutes);
module.exports = app;
