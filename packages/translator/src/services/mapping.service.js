/**
 * Mapping Service
 *
 * Provides functions to:
 * 1. Fetch key mappings from database based on POS type and topic
 * 2. Transform data using the mappings
 * 3. Compare keys between POS and generic models
 */

const { PosKeyMapping } = require("@oow/models");

/**
 * Transform functions registry
 * Maps transform type names to actual functions
 */
const transformFunctions = {
  stringToArray: (value) => (value ? [value] : []),
  stringToNumber: (value) => parseFloat(value) || 0,
  stringToBoolean: (value) => value === "1" || value === 1 || value === true,
  stringToDate: (value) => (value ? new Date(value) : null),
  parseJSON: (value) => {
    if (typeof value === "string") {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }
    return value || null;
  },
  splitComma: (value) => (value ? value.split(",") : []),
  mapAttribute: (value, params) => {
    // params should contain mapping object
    if (params && params.mapping) {
      return params.mapping[value] ? [params.mapping[value]] : [];
    }
    return [];
  },
  activeToStatus: (value) => (value === "1" ? "active" : "inactive"),
  zeroToNull: (value) => (value === "0" ? null : value),
};

/**
 * Get all mappings for a specific POS type and topic
 * @param {string} posType - POS type (e.g., "restaurant", "retail")
 * @param {string} topic - Topic/Entity type (e.g., "Items", "Categories")
 * @returns {Promise<Array>} Array of mapping objects
 */
async function getMappings(posType, topic) {
  try {
    const mappings = await PosKeyMapping.find({
      posType,
      topic,
      isActive: true,
    })
      .sort({ order: 1 })
      .lean();

    return mappings;
  } catch (error) {
    console.error(`Error fetching mappings for ${posType}/${topic}:`, error);
    throw error;
  }
}

/**
 * Get mapping for a specific source key
 * @param {string} posType - POS type
 * @param {string} topic - Topic/Entity type
 * @param {string} sourceKey - Source key from POS
 * @returns {Promise<Object|null>} Mapping object or null
 */
async function getMappingBySourceKey(posType, topic, sourceKey) {
  try {
    const mapping = await PosKeyMapping.findOne({
      posType,
      topic,
      sourceKey,
      isActive: true,
    }).lean();

    return mapping;
  } catch (error) {
    console.error(
      `Error fetching mapping for ${posType}/${topic}/${sourceKey}:`,
      error
    );
    throw error;
  }
}

/**
 * Transform a value based on mapping configuration
 * @param {any} value - Value to transform
 * @param {Object} mapping - Mapping object from database
 * @param {Object} context - Additional context (e.g., attributes for mapAttribute)
 * @returns {any} Transformed value
 */
function transformValue(value, mapping, context = {}) {
  if (value === null || value === undefined) {
    return mapping.defaultValue !== null ? mapping.defaultValue : value;
  }

  if (!mapping.transform) {
    return value;
  }

  // Handle custom transform
  if (mapping.transform === "custom" && mapping.customTransform) {
    // This would need to be implemented based on your custom transform registry
    console.warn(
      `Custom transform ${mapping.customTransform} not implemented yet`
    );
    return value;
  }

  // Get transform function
  const transformFn = transformFunctions[mapping.transform];
  if (!transformFn) {
    console.warn(`Transform function ${mapping.transform} not found`);
    return value;
  }

  // Apply transform with params if available
  if (mapping.transformParams) {
    return transformFn(value, mapping.transformParams, context);
  }

  return transformFn(value, context);
}

/**
 * Map POS data to generic format using database mappings
 * @param {Object} posData - Data from POS system
 * @param {string} posType - POS type
 * @param {string} topic - Topic/Entity type
 * @param {Object} context - Additional context for transformations
 * @returns {Promise<Object>} Mapped data in generic format
 */
async function mapPosToGeneric(posData, posType, topic, context = {}) {
  try {
    const mappings = await getMappings(posType, topic);
    const genericData = {};

    for (const mapping of mappings) {
      const sourceValue = getNestedValue(posData, mapping.sourceKey);

      // Handle required fields
      if (
        mapping.required &&
        (sourceValue === null || sourceValue === undefined)
      ) {
        if (mapping.defaultValue !== null) {
          genericData[mapping.dbKey] = mapping.defaultValue;
        } else {
          console.warn(
            `Required field ${mapping.sourceKey} is missing for ${posType}/${topic}`
          );
        }
        continue;
      }

      // Skip if value is null/undefined and no default
      if (sourceValue === null || sourceValue === undefined) {
        if (mapping.defaultValue !== null) {
          genericData[mapping.dbKey] = mapping.defaultValue;
        }
        continue;
      }

      // Transform and set value
      const transformedValue = transformValue(sourceValue, mapping, context);
      setNestedValue(genericData, mapping.dbKey, transformedValue);
    }

    return genericData;
  } catch (error) {
    console.error(`Error mapping ${posType}/${topic} data:`, error);
    throw error;
  }
}

/**
 * Compare keys between POS data and generic model
 * @param {Object} posData - Data from POS system
 * @param {string} posType - POS type
 * @param {string} topic - Topic/Entity type
 * @returns {Promise<Object>} Comparison result with missing/mapped keys
 */
async function compareKeys(posData, posType, topic) {
  try {
    const mappings = await getMappings(posType, topic);
    const posKeys = Object.keys(posData);
    const mappedKeys = mappings.map((m) => m.sourceKey);
    const dbKeys = mappings.map((m) => m.dbKey);

    const missingMappings = posKeys.filter((key) => !mappedKeys.includes(key));
    const unmappedDbKeys = dbKeys.filter(
      (key) =>
        !posKeys.includes(mappings.find((m) => m.dbKey === key)?.sourceKey)
    );

    return {
      posKeys,
      mappedKeys,
      dbKeys,
      missingMappings,
      unmappedDbKeys,
      mappings,
    };
  } catch (error) {
    console.error(`Error comparing keys for ${posType}/${topic}:`, error);
    throw error;
  }
}

/**
 * Get nested value from object using dot notation
 * @param {Object} obj - Source object
 * @param {string} path - Dot notation path (e.g., "details.restaurantname")
 * @returns {any} Value at path or undefined
 */
function getNestedValue(obj, path) {
  return path.split(".").reduce((current, key) => {
    return current && current[key] !== undefined ? current[key] : undefined;
  }, obj);
}

/**
 * Set nested value in object using dot notation
 * @param {Object} obj - Target object
 * @param {string} path - Dot notation path (e.g., "address.line1")
 * @param {any} value - Value to set
 */
function setNestedValue(obj, path, value) {
  const keys = path.split(".");
  const lastKey = keys.pop();
  const target = keys.reduce((current, key) => {
    if (!current[key] || typeof current[key] !== "object") {
      current[key] = {};
    }
    return current[key];
  }, obj);
  target[lastKey] = value;
}

/**
 * Bulk create/update mappings
 * @param {Array} mappings - Array of mapping objects
 * @returns {Promise<Object>} Result with created/updated counts
 */
async function bulkUpsertMappings(mappings) {
  try {
    let created = 0;
    let updated = 0;

    for (const mapping of mappings) {
      const result = await PosKeyMapping.findOneAndUpdate(
        {
          posType: mapping.posType,
          topic: mapping.topic,
          sourceKey: mapping.sourceKey,
        },
        mapping,
        { upsert: true, new: true }
      );

      if (result.createdAt.getTime() === result.updatedAt.getTime()) {
        created++;
      } else {
        updated++;
      }
    }

    return { created, updated, total: mappings.length };
  } catch (error) {
    console.error("Error bulk upserting mappings:", error);
    throw error;
  }
}

module.exports = {
  getMappings,
  getMappingBySourceKey,
  transformValue,
  mapPosToGeneric,
  compareKeys,
  getNestedValue,
  setNestedValue,
  bulkUpsertMappings,
  transformFunctions,
};
