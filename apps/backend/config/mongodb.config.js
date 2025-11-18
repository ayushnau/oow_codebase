const mongoose = require("mongoose");
require("dotenv").config();

/**
 * Connect to MongoDB database
 * @returns {Promise<void>}
 */
exports.ConnectDB = async () => {
  try {
    const DB_URL = process.env.DB_URL;

    if (!DB_URL) {
      throw new Error("DB_URL environment variable is not set");
    }

    await mongoose.connect(DB_URL, {
      maxPoolSize: 50,
      wtimeoutMS: 2500,
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("Database connected successfully!");
  } catch (error) {
    console.error("Database connection error:", error);
    throw error;
  }
};
