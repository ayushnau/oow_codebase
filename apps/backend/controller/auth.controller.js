const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { User, OtpToken } = require("@oow/models");
const { response } = require("../utils/Response");
const { CatchAsyncError } = require("../utils/ErrorHandler");
const nodemailer = require("nodemailer");
const crypto = require("crypto");

/**
 * Generate OTP
 * @param {number} length - OTP length
 * @returns {string} Generated OTP
 */
const generateOTP = (length = 6) => {
  return crypto.randomInt(100000, 999999).toString();
};

/**
 * Send OTP via email
 */
const sendOtpEmail = async (email, otp) => {
  // TODO: Configure email transporter based on your email service
  // For now, this is a placeholder
  console.log(`Sending OTP ${otp} to email: ${email}`);
  return true;
};

/**
 * Send OTP via SMS
 */
const sendOtpSMS = async (phone, countryCode, otp) => {
  // TODO: Integrate SMS service (Twilio, etc.)
  // For now, this is a placeholder
  console.log(`Sending OTP ${otp} to phone: ${countryCode}${phone}`);
  return true;
};

/**
 * Generate token and send response
 */
const generateTokenAndSend = async (user, res) => {
  try {
    const token = jwt.sign(
      { id: user._id },
      process.env.SECRET_KEY || process.env.ACCESS_SECRET,
      {
        expiresIn: "2d",
      }
    );

    // Set cookie
    res.cookie("access_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 2 * 24 * 60 * 60 * 1000, // 2 days
    });

    return response(res, "Login successful", { token, user }, 200);
  } catch (error) {
    console.error("Error generating token:", error);
    return response(res, "Error generating token", {}, 500);
  }
};

/**
 * Generate Sign In OTP
 * POST /api/auth/login
 */
exports.generateSignInOtp = CatchAsyncError(async (req, res) => {
  const { type, email, phone, countryCode, storeId, domainId } = req.body;

  if (type === "email") {
    if (!email) {
      return response(res, "Please provide a valid email", {}, 406);
    }
    return await loginWithEmail(req, res);
  } else if (type === "phone") {
    if (!phone || !countryCode) {
      return response(
        res,
        "Please Enter Phone number and Country Code.",
        {},
        406
      );
    }
  } else {
    return response(res, "Please specify login type (phone or email)", {}, 406);
  }

  // Phone login logic
  const user = await User.findOne({
    phone: phone.trim(),
    countryCode: countryCode.trim(),
  });

  if (user) {
    // Check failed attempts
    if (user.userFailedOtpAttempts >= 3) {
      if (user.userFailedOtpAttemptsTimeStamp) {
        const currentTime = new Date();
        const specifiedTime = new Date(user.userFailedOtpAttemptsTimeStamp);
        const timeDifference = currentTime - specifiedTime;
        const differenceInMinutes = timeDifference / 60000;

        if (differenceInMinutes < 15) {
          return response(
            res,
            `Too many failed attempts. Please try again after ${Math.floor(15 - differenceInMinutes)} minutes.`,
            {},
            406
          );
        } else {
          await User.findByIdAndUpdate(user._id, {
            userFailedOtpAttempts: 0,
            userFailedOtpAttemptsTimeStamp: null,
          });
        }
      } else {
        await User.findByIdAndUpdate(user._id, {
          userFailedOtpAttemptsTimeStamp: new Date(),
        });
        return response(
          res,
          "Too many failed attempts. Please try again after 15 minutes.",
          {},
          406
        );
      }
    }

    // Generate and send OTP
    const otp = generateOTP();
    const hashedOtp = await bcrypt.hash(otp, 10);

    // Delete existing OTP tokens for this phone
    await OtpToken.deleteMany({ phone: user.phone });

    // Create new OTP token
    await OtpToken.create({
      userId: user._id,
      phone: user.phone,
      token: hashedOtp,
    });

    // Send OTP via SMS
    await sendOtpSMS(user.phone, user.countryCode, otp);

    return response(res, "OTP sent successfully", { phone: user.phone }, 200);
  } else {
    // Create new user
    const newUser = await User.create({
      phone: phone.trim(),
      countryCode: countryCode.trim(),
      userType: "customer",
      isGuestUser: false,
    });

    // Generate and send OTP
    const otp = generateOTP();
    const hashedOtp = await bcrypt.hash(otp, 10);

    await OtpToken.create({
      userId: newUser._id,
      phone: newUser.phone,
      token: hashedOtp,
    });

    await sendOtpSMS(newUser.phone, newUser.countryCode, otp);

    return response(
      res,
      "OTP sent successfully",
      { phone: newUser.phone },
      200
    );
  }
});

/**
 * Login with Email
 */
const loginWithEmail = async (req, res) => {
  try {
    let { email, storeId, domainId } = req.body;
    email = email.toLowerCase().trim();

    if (!email || email.length === 0) {
      return response(res, "Please provide a valid email", {}, 406);
    }

    // Find or create user
    let user = await User.findOne({
      email: email,
      storeId: storeId,
      domainId: domainId,
      isGuestUser: false,
    });

    if (!user) {
      user = await User.findOne({
        email: email,
        isGuestUser: false,
      });

      if (user && storeId && domainId) {
        await User.findByIdAndUpdate(user._id, {
          storeId: storeId,
          domainId: domainId,
        });
      }
    }

    if (!user) {
      return response(res, "User not found", {}, 404);
    }

    // Check failed attempts
    if (user.userFailedOtpAttempts >= 3) {
      if (user.userFailedOtpAttemptsTimeStamp) {
        const currentTime = new Date();
        const specifiedTime = new Date(user.userFailedOtpAttemptsTimeStamp);
        const timeDifference = currentTime - specifiedTime;
        const differenceInMinutes = timeDifference / 60000;

        if (differenceInMinutes < 15) {
          return response(
            res,
            `Too many failed attempts. Please try again after ${Math.floor(15 - differenceInMinutes)} minutes.`,
            {},
            406
          );
        } else {
          await User.findByIdAndUpdate(user._id, {
            userFailedOtpAttempts: 0,
            userFailedOtpAttemptsTimeStamp: null,
          });
        }
      } else {
        await User.findByIdAndUpdate(user._id, {
          userFailedOtpAttemptsTimeStamp: new Date(),
        });
        return response(
          res,
          "Too many failed attempts. Please try again after 15 minutes.",
          {},
          406
        );
      }
    }

    // Generate and send OTP
    const otp = generateOTP();
    const hashedOtp = await bcrypt.hash(otp, 10);

    await OtpToken.deleteMany({ email: user.email });
    await OtpToken.create({
      userId: user._id,
      email: user.email,
      token: hashedOtp,
    });

    await sendOtpEmail(user.email, otp);

    return response(res, "OTP sent successfully", { email: user.email }, 200);
  } catch (error) {
    console.error("Error in loginWithEmail:", error);
    return response(res, error.message, {}, 500);
  }
};

/**
 * Verify OTP and Complete Login
 * POST /api/auth/verify
 */
exports.verify = CatchAsyncError(async (req, res) => {
  const { type, identifier, userCodeId, storeId, domainId } = req.body;

  if (!type || !identifier) {
    return response(res, "Please provide type and identifier", {}, 406);
  }

  if (!["phone", "email"].includes(type)) {
    return response(res, "Invalid type. Must be phone or email", {}, 406);
  }

  // User is already attached by verifyOtp middleware
  let user = req.user;

  // Update store/domain if provided
  if (storeId && domainId) {
    await User.findByIdAndUpdate(user._id, {
      storeId: storeId,
      domainId: domainId,
    });
    user.storeId = storeId;
    user.domainId = domainId;
  }

  // Update first logged in flag
  if (!user.firstLoggedIn) {
    await User.findByIdAndUpdate(user._id, {
      firstLoggedIn: type === "email",
    });
  }

  // Generate token and send response
  // Translator middleware handles transformation automatically
  await generateTokenAndSend(user, res);
});

/**
 * Get Current User
 * GET /api/auth/me
 */
exports.me = CatchAsyncError(async (req, res) => {
  // User is attached by verifyToken middleware
  // Translator middleware automatically handles transformation of response
  const user = req.user;

  return response(res, "User data fetched successfully", user, 200);
});
