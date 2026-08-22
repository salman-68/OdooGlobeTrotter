const express = require("express");
const {
  getTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip,
} = require("../controllers/tripController");
const optionalAuth = require("../middleware/optionalAuth");

const router = express.Router();

router.get("/", optionalAuth, getTrips);
router.get("/:id", optionalAuth, getTripById);
router.post("/", optionalAuth, createTrip);
router.put("/:id", optionalAuth, updateTrip);
router.delete("/:id", optionalAuth, deleteTrip);

module.exports = router;
