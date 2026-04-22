const redisClient = require("../config/redis");
const ParkingHistory = require("../models/ParkingHistory");

// ESP32 sends data here
exports.updateParking = async (req, res) => {
  try {
    const { placeId, status } = req.body;

    // 1. Update Redis (REAL-TIME STATE)
    await redisClient.set(`place:${placeId}`, status);

    // 2. Save MongoDB (HISTORY)
    await ParkingHistory.create({
      placeId,
      status
    });

    res.json({
      success: true,
      message: "Parking updated"
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Frontend gets current status
exports.getStatus = async (req, res) => {
  try {
    const keys = ["place:1", "place:2"];

    const results = await Promise.all(
      keys.map(async (key, index) => {
        const status = await redisClient.get(key);

        return {
          placeId: index + 1,
          status: status || "unknown"
        };
      })
    );

    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// parkingController.js
exports.getHistory = async (req, res) => {
  try {
    const history = await ParkingHistory.find()
      .sort({ timestamp: -1 })
      .limit(200);
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};