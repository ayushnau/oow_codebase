const express = require("express");
const {
  generateSignInOtp,
  verify,
  me,
} = require("../controller/auth.controller");
const { verifyToken } = require("../middleware/auth.middleware");
const { verifyOtp } = require("../middleware/verifyOtp.middleware");

const router = express.Router();

/**
 * @route   POST /api/auth/login
 * @desc    Generate OTP for login (phone or email)
 * @access  Public
 */
router.post("/login", generateSignInOtp);

/**
 * @route   POST /api/auth/verify
 * @desc    Verify OTP and complete login
 * @access  Public
 */
router.post("/verify", verifyOtp, verify);

/**
 * @route   GET /api/auth/me
 * @desc    Get current authenticated user
 * @access  Private
 */
router.get("/me", verifyToken, me);

module.exports = router;
