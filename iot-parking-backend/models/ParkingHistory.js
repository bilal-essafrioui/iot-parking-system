const mongoose = require("mongoose");

const ParkingHistorySchema = new mongoose.Schema({
  placeId: Number,
  status: String, // "free" or "occupied"
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("ParkingHistory", ParkingHistorySchema);