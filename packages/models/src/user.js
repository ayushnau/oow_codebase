const mongoose = require("mongoose");

/**
 * Email validator function
 * Validates email format
 */
const emailValidator = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Phone validator function
 * Validates international phone number format
 */
const phoneValidator = (phone) => {
  const phoneRegex = /^\+?[1-9]\d{1,14}$/;
  return phoneRegex.test(phone);
};

/**
 * Address Schema - Generic address structure for both restaurant and retail
 */
const addressSchema = new mongoose.Schema(
  {
    _id: {
      type: mongoose.Schema.Types.ObjectId,
      default: () => new mongoose.Types.ObjectId(),
    },
    addressString: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["Home", "Office", "Hotel", "Warehouse", "Store", "Other"],
      required: true,
    },
    isActive: {
      type: Boolean,
      default: false,
    },
    details: {
      type: Object,
      default: {},
      // Can contain: street, city, state, zipCode, country, landmark, etc.
    },
  },
  { _id: true }
);

/**
 * Firebase Token Schema - For push notifications
 */
const firebaseTokenSchema = new mongoose.Schema(
  {
    firebaseToken: String,
    device: String,
  },
  { timestamps: true }
);

/**
 * Generic User Schema
 * Works for both Restaurant and Retail POS systems
 */
const userSchema = new mongoose.Schema(
  {
    // Basic Identification
    name: {
      type: String,
      trim: true,
    },
    userCodeId: {
      type: String,
      index: true,
      unique: true,
      sparse: true, // Allows null values for unique constraint
    },
    userId: {
      type: String,
      unique: true,
      sparse: true,
    },

    // Authentication
    email: {
      type: String,
      trim: true,
      lowercase: true,
      validate: {
        validator: emailValidator,
        message: "Invalid email format",
      },
      index: true,
      sparse: true,
    },
    phone: {
      type: String,
      validate: {
        validator: phoneValidator,
        message: "Invalid phone number format",
      },
      index: true,
      sparse: true,
    },
    countryCode: {
      type: String,
    },
    password: {
      type: String,
      // Password is required for admin users, optional for guest/customer users
    },

    // Profile
    profile: {
      type: String, // Profile image URL
    },
    public_id: {
      type: String, // Cloud storage public ID for profile image
    },

    // Multi-tenancy Support
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      index: true,
    },
    storeId: {
      type: String,
      index: true,
    },
    domainId: {
      type: String,
      index: true,
    },

    // User Type & Role
    userType: {
      type: String,
      enum: ["admin", "manager", "customer", "guest"],
      default: "customer",
    },
    role: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Role",
    },
    originType: {
      type: String,
      default: "external",
      enum: ["internal", "external", "pos"],
    },

    // Guest User Support
    isGuestUser: {
      type: Boolean,
      default: false,
      index: true,
    },

    // Authentication Tracking
    userFailedOtpAttempts: {
      type: Number,
      default: 0,
    },
    userFailedOtpAttemptsTimeStamp: {
      type: Date,
    },
    firstLoggedIn: {
      type: Boolean,
      default: false,
      // false => logged in with phone, true => logged in with email
    },

    // Notification Support
    firebaseToken: {
      type: String,
    },
    firebaseTokenObject: {
      type: [firebaseTokenSchema],
      default: [],
    },

    // Address Management - Works for both delivery (restaurant) and shipping (retail)
    address: {
      type: [addressSchema],
      default: [],
    },

    // POS-specific metadata (flexible structure)
    metadata: {
      type: Object,
      default: {},
      // Can store POS-specific fields like:
      // - loyaltyPoints (restaurant/retail)
      // - preferredPaymentMethod
      // - dietaryPreferences (restaurant)
      // - returnPreferences (retail)
      // etc.
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
userSchema.index({ email: 1, storeId: 1 });
userSchema.index({ phone: 1, countryCode: 1 });
userSchema.index({ tenantId: 1, userType: 1 });
userSchema.index({ isGuestUser: 1, storeId: 1 });

/**
 * User Model
 */
const User = mongoose.model("User", userSchema);

/**
 * OTP Token Schema - For OTP-based authentication
 */
const otpTokenSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    phone: {
      type: String,
      default: null,
      index: true,
    },
    email: {
      type: String,
      default: null,
      index: true,
    },
    token: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      expires: 600, // 10 minutes TTL
    },
  },
  { timestamps: true }
);

const OtpToken = mongoose.model("OtpToken", otpTokenSchema);

module.exports = {
  User,
  OtpToken,
  userSchema,
  otpTokenSchema,
};
