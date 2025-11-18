const express = require("express");
const authRoutes = require("./auth.routes");

const router = express.Router();

// Health check
router.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "OOW Backend is running" });
});

// API Routes
router.use("/auth", authRoutes);

// TODO: Add more routes
// router.use("/orders", orderRoutes);
// router.use("/catalog", catalogRoutes);

module.exports = router;
