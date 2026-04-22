const express = require("express");
const cors = require("cors");
require("./config/mqttClient");

const connectDB = require("./config/db");

const parkingRoutes = require("./routes/parkingRoutes");

const app = express();

// middleware
app.use(cors());
app.use(express.json());

// connect MongoDB
connectDB();

// routes
app.use("/api/parking", parkingRoutes);

// start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});