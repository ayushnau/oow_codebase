const bcrypt = require("bcryptjs");
const { User, OtpToken } = require("@oow/models");
const { response } = require("../utils/Response");

/**
 * OTP verification middleware
 * Validates OTP token for phone/email authentication
 */
exports.verifyOtp = async (req, res, next) => {
  try {
    const { type, identifier = "", token = "" } = req.body;

    if (!token) {
      return response(res, "Unable to find token.", {}, 406);
    }

    if (!type || !identifier) {
      return response(res, "Unable to find type or identifier.", {}, 406);
    }

    if (!["phone", "email"].includes(type)) {
      return response(res, "Invalid type. Must be phone or email", {}, 406);
    }

    // Find user based on type
    let user;
    if (type === "phone") {
      user = await User.findOne({ phone: identifier.trim() });
    } else if (type === "email") {
      user = await User.findOne({
        email: identifier.trim().toLowerCase(),
        isGuestUser: false, // Only find real users
      });
    }

    if (!user) {
      return response(res, "User not found", {}, 406);
    }

    // Check for too many failed attempts
    if (user.userFailedOtpAttempts >= 3) {
      if (!user.userFailedOtpAttemptsTimeStamp) {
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
        // Reset failed attempts after 15 minutes
        await User.findByIdAndUpdate(user._id, {
          userFailedOtpAttempts: 0,
          userFailedOtpAttemptsTimeStamp: null,
        });
      }
    }

    // Test/dev bypass for specific phone numbers
    const testPhones = [
      "999999999",
      "8857811443",
      "7228959098",
      "7378616331",
      "7972771663",
      "9356048442",
      "9175439198",
      "917276680069",
      "9411748396",
      "917038249839",
      "8532949512",
      "9096861692",
    ];

    if (
      type === "phone" &&
      testPhones.some((test) => identifier.includes(test))
    ) {
      if (token === "000000") {
        return next();
      }
    }

    // Find OTP token
    const existingToken = await OtpToken.findOne(
      type === "phone" ? { phone: identifier } : { email: identifier }
    );

    if (!existingToken) {
      return response(res, "OTP expired or not found", {}, 406);
    }

    // Verify OTP
    const isValid = await bcrypt.compare(token, existingToken.token);

    if (!isValid) {
      const newFailedAttempts = (user.userFailedOtpAttempts || 0) + 1;
      await User.findByIdAndUpdate(user._id, {
        userFailedOtpAttempts: newFailedAttempts,
        ...(newFailedAttempts >= 3 && {
          userFailedOtpAttemptsTimeStamp: new Date(),
        }),
      });

      if (newFailedAttempts >= 3) {
        return response(
          res,
          "Too many failed attempts. Please try again after 15 minutes.",
          {},
          406
        );
      }

      return response(res, "Invalid OTP.", {}, 406);
    }

    // Reset failed attempts on successful verification
    await User.findByIdAndUpdate(user._id, {
      userFailedOtpAttempts: 0,
      userFailedOtpAttemptsTimeStamp: null,
    });

    // Delete used OTP token
    await existingToken.deleteOne();

    // Attach user to request
    req.user = user;
    next();
  } catch (err) {
    console.error("Error occurred while verifying OTP:", err);
    return response(
      res,
      err.message || "Oops! Something went wrong. Please try again later.",
      {},
      500
    );
  }
};
