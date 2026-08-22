const express = require("express");

const {
  createStop,
  getStopsByTrip,
  getStopById,
  updateStop,
  deleteStop,
} = require("../controllers/stopController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

router.post("/", createStop);

router.get("/trip/:tripId", getStopsByTrip);

router.get("/:id", getStopById);

router.put("/:id", updateStop);

router.delete("/:id", deleteStop);

module.exports = router;