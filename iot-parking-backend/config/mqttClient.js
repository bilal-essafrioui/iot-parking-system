// config/mqttClient.js
const mqtt = require("mqtt");
const redisClient = require("./redis");
const ParkingHistory = require("../models/ParkingHistory");

const client = mqtt.connect("mqtt://broker.hivemq.com:1883");

client.on("connect", () => {
  console.log("✅ MQTT connected to HiveMQ broker");
  client.subscribe("parking/update", (err) => {
    if (!err) console.log("✅ Subscribed to parking/update");
  });
});

client.on("message", async (topic, message) => {
  try {
    const data = JSON.parse(message.toString());
    const { placeId, status } = data;

    console.log(`📡 Received: place ${placeId} → ${status}`);

    // Save to Redis
    await redisClient.set(`place:${placeId}`, status);

    // Save to MongoDB
    await ParkingHistory.create({ placeId, status });

    console.log(`✅ Saved: place ${placeId} → ${status}`);
  } catch (err) {
    console.error("MQTT message error:", err.message);
  }
});

module.exports = client;