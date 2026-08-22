const express = require("express");
const {
  getFullItinerary,
  createFullItinerary,
  addStop,
  deleteStop,
  addActivity,
  deleteActivity,
  updateTripVisibility,
} = require("../controllers/itineraryController");
const optionalAuth = require("../middleware/optionalAuth");

const router = express.Router();

// Full itinerary & creation
router.get("/trips/:tripId/full", optionalAuth, getFullItinerary);
router.post("/trips/full", optionalAuth, createFullItinerary);

// Stops management
router.post("/trips/:tripId/stops", optionalAuth, addStop);
router.delete("/stops/:id", optionalAuth, deleteStop);

// Activities management
router.post("/stops/:stopId/activities", optionalAuth, addActivity);
router.delete("/activities/:id", optionalAuth, deleteActivity);

// Visibility toggle
router.patch("/trips/:id/visibility", optionalAuth, updateTripVisibility);

module.exports = router;
