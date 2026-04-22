const express = require("express");
const router = express.Router();

const {
  updateParking,
  getStatus,
  getHistory
} = require("../controllers/parkingController");

// ESP32 → backend
router.post("/update", updateParking);

// frontend → backend
router.get("/status", getStatus);
router.get("/history", getHistory);

module.exports = router;