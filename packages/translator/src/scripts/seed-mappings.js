/**
 * Seed Mappings Script
 *
 * Populates the PosKeyMapping collection with mappings from restaurant.mapping.js
 * This script should be run once to initialize the database with mappings
 */

const mongoose = require("mongoose");
const { PosKeyMapping } = require("@oow/models");
const restaurantMappings = require("../mappings/restaurant.mapping");
const { bulkUpsertMappings } = require("../services/mapping.service");
require("dotenv").config();

/**
 * Convert transform function to transform type string
 */
function getTransformType(transformFn) {
  if (!transformFn) return null;

  const transformStr = transformFn.toString();

  if (transformStr.includes("split")) return "splitComma";
  if (transformStr.includes("parseFloat") || transformStr.includes("parseInt"))
    return "stringToNumber";
  if (transformStr.includes('=== "1"')) return "stringToBoolean";
  if (transformStr.includes("JSON.parse")) return "parseJSON";
  if (transformStr.includes("active") && transformStr.includes("inactive"))
    return "activeToStatus";
  if (transformStr.includes('=== "0"') && transformStr.includes("null"))
    return "zeroToNull";
  if (transformStr.includes("[value]")) return "stringToArray";

  return "custom";
}

/**
 * Extract transform parameters from transform function
 */
function getTransformParams(transformFn, topic, sourceKey) {
  if (!transformFn) return null;

  const transformStr = transformFn.toString();

  // For mapAttribute, extract the mapping object
  if (transformStr.includes("attrMap")) {
    if (topic === "Items" && sourceKey === "item_attributeid") {
      return {
        mapping: {
          1: "veg",
          2: "non-veg",
          24: "egg",
        },
      };
    }
  }

  return null;
}

/**
 * Convert restaurant mapping format to database format
 */
function convertToDbFormat() {
  const dbMappings = [];
  let order = 0;

  // Iterate through all topics in restaurant mappings
  for (const [topic, mappings] of Object.entries(restaurantMappings)) {
    if (!Array.isArray(mappings)) continue;

    for (const mapping of mappings) {
      const dbMapping = {
        posType: "restaurant",
        topic: mapping.topic,
        sourceKey: mapping.sourceKey,
        dbKey: mapping.dbKey,
        transform: getTransformType(mapping.transform),
        transformParams: getTransformParams(
          mapping.transform,
          mapping.topic,
          mapping.sourceKey
        ),
        required: mapping.required || false,
        defaultValue:
          mapping.defaultValue !== undefined ? mapping.defaultValue : null,
        order: order++,
        isActive: true,
        metadata: {},
      };

      // If transform is custom, store the function name
      if (dbMapping.transform === "custom" && mapping.transform) {
        dbMapping.customTransform = `${mapping.topic}_${mapping.sourceKey}_transform`;
        dbMapping.metadata.originalTransform = mapping.transform.toString();
      }

      dbMappings.push(dbMapping);
    }
  }

  return dbMappings;
}

/**
 * Main seed function
 */
async function seedMappings() {
  try {
    // Connect to MongoDB
    const mongoUri =
      // process.env.MONGODB_URI || "mongodb://localhost:27017/oow_codebase";
      "mongodb+srv://chetanbhosale:HVd4xPmttrQHJxRk@cluster0.cexszt7.mongodb.net/";
    await mongoose.connect(mongoUri);
    console.log("✅ Connected to MongoDB");

    // Convert mappings to DB format
    console.log("📝 Converting mappings to database format...");
    const dbMappings = convertToDbFormat();
    console.log(`📊 Found ${dbMappings.length} mappings to seed`);

    // Bulk upsert mappings
    console.log("💾 Saving mappings to database...");
    const result = await bulkUpsertMappings(dbMappings);
    console.log("✅ Seed completed!");
    console.log(`   Created: ${result.created}`);
    console.log(`   Updated: ${result.updated}`);
    console.log(`   Total: ${result.total}`);

    // Close connection
    await mongoose.connection.close();
    console.log("✅ Database connection closed");
  } catch (error) {
    console.error("❌ Error seeding mappings:", error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  console.log("hi");
  seedMappings();
}

module.exports = { seedMappings, convertToDbFormat };
