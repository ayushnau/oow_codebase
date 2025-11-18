const jwt = require("jsonwebtoken");
const { response } = require("../utils/Response");
const { User } = require("@oow/models");

/**
 * Verify JWT token middleware
 * Validates access token and attaches user to request
 */
exports.verifyToken = async (req, res, next) => {
  try {
    const access_token =
      req.cookies.access_token ||
      req.headers.access_token ||
      req.headers.authorization?.replace("Bearer ", "");

    if (!access_token) {
      return response(res, "Token not found, please login again!", {}, 401);
    }

    const decoded = jwt.verify(
      access_token,
      process.env.ACCESS_SECRET || process.env.SECRET_KEY
    );

    if (!decoded || !decoded.id) {
      return response(
        res,
        "Please login again, session has been expired!",
        {},
        401
      );
    }

    // Get user data from database
    const user = await User.findById(decoded.id);

    if (!user) {
      return response(
        res,
        "Please login again, session has been expired!",
        {},
        401
      );
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return response(res, "Invalid token, please login again!", {}, 401);
    }
    if (error.name === "TokenExpiredError") {
      return response(res, "Token expired, please login again!", {}, 401);
    }
    return response(res, "Authentication error", {}, 401);
  }
};
