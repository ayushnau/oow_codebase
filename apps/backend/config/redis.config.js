const { createClient } = require("redis");
require("dotenv").config();

/**
 * Redis client configuration
 */
let client = null;

/**
 * Initialize Redis client
 * @returns {Promise<RedisClient>}
 */
exports.initRedis = async () => {
  if (client) {
    return client;
  }

  try {
    client = createClient({
      url: process.env.REDIS_URL || "redis://localhost:6379",
    });

    client.on("error", (err) => {
      console.error("Redis Client Error:", err);
    });

    await client.connect();
    console.log("Redis connected successfully!");
    return client;
  } catch (error) {
    console.error("Redis connection error:", error);
    throw error;
  }
};

/**
 * Get Redis client instance
 * @returns {RedisClient}
 */
exports.getRedisClient = () => {
  if (!client) {
    throw new Error("Redis client not initialized. Call initRedis() first.");
  }
  return client;
};

module.exports.client = client;
