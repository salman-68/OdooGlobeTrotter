const express = require("express");
const { getAdminStats, deleteUser } = require("../controllers/adminController");
const optionalAuth = require("../middleware/optionalAuth");

const router = express.Router();

router.get("/stats", optionalAuth, getAdminStats);
router.delete("/users/:id", optionalAuth, deleteUser);

module.exports = router;
