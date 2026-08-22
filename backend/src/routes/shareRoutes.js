const express = require("express");
const {
  getSharedTrip,
  cloneSharedTrip,
} = require("../controllers/shareController");
const optionalAuth = require("../middleware/optionalAuth");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/:id", optionalAuth, getSharedTrip);
router.post("/:id/clone", protect, cloneSharedTrip);

module.exports = router;
