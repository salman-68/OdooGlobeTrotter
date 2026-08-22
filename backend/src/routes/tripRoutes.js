const express = require("express");

const {
  createTrip,
  getTrips,
  getTripById,
  updateTrip,
  deleteTrip,
} = require("../controllers/tripController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// All trip routes require authentication
router.use(protect);

// Create trip
router.post("/", createTrip);

// Get all user's trips
router.get("/", getTrips);

// Get one trip
router.get("/:id", getTripById);

// Update trip
router.put("/:id", updateTrip);

// Delete trip
router.delete("/:id", deleteTrip);

module.exports = router;