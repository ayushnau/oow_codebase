const Translator = require("../../../packages/translator");
const Store = require("../../../../template/oow_template_backend/model/Store");

/**
 * Translator Middleware
 *
 * Purpose: Transform requests/responses between POS-specific and canonical formats
 *
 * How it works:
 * 1. Request comes in → Get store info → Convert to canonical format → Pass to controller
 * 2. Response goes out → Convert from canonical → POS-specific format → Send to client
 */
const translatorMiddleware = async (req, res, next) => {
  try {
    // Step 1: Get store information from request
    const storeId =
      req.body?.storeId || req.query?.storeId || req.headers?.storeid;
    const domainId =
      req.body?.domainId || req.body?.domain || req.query?.domain;

    // Step 2: Fetch store from database
    let store = null;
    if (storeId) {
      store = await Store.findOne({ store_id: storeId }).lean();
    } else if (domainId) {
      store = await Store.findOne({ domain: domainId }).lean();
    }

    // Step 3: Set default POS type if store not found
    if (!store) {
      store = { posConfig: { type: "restaurant" } };
    } else if (!store.posConfig) {
      store.posConfig = { type: "restaurant" };
    }

    // Step 4: Attach store to request (controllers can use req.store)
    req.store = store;

    // Step 5: Transform request body from POS-specific to canonical format
    // This ensures controllers always receive data in canonical format
    const canonicalRequest = Translator.transformRequest(req, store);
    req.body = canonicalRequest;

    // Step 6: Override response methods to transform responses back
    // Save original methods
    const originalSend = res.send.bind(res);
    const originalJson = res.json.bind(res);

    // Override res.send() to transform response
    res.send = function (data) {
      // Step 1: Transform data from canonical to POS-specific format
      const transformed = transformResponseData(data, store);
      // Step 2: Send the transformed data to client using original Express method
      return originalSend(transformed);
    };

    // Override res.json() to transform response
    res.json = function (data) {
      // Step 1: Transform data from canonical to POS-specific format
      const transformed = transformResponseData(data, store);
      // Step 2: Send the transformed data to client using original Express method
      return originalJson(transformed);
    };

    // Continue to next middleware/controller
    next();
  } catch (error) {
    console.error("Translator middleware error:", error);
    // If something fails, continue without transformation
    next();
  }
};

/**
 * Helper function: Transform response data from canonical to POS-specific format
 * @param {*} data - The response data from controller (canonical format)
 * @param {Object} store - Store configuration with POS type
 * @returns {*} - Transformed data in POS-specific format
 */
function transformResponseData(data, store) {
  try {
    // If data is a string, try to parse it as JSON
    if (typeof data === "string") {
      try {
        const parsed = JSON.parse(data);
        const transformed = Translator.transformResponse(parsed, store);
        return JSON.stringify(transformed);
      } catch {
        // Not JSON, return as-is
        return data;
      }
    }

    // If data is an object, transform it
    if (typeof data === "object" && data !== null) {
      return Translator.transformResponse(data, store);
    }

    // For other types (number, boolean, etc.), return as-is
    return data;
  } catch (error) {
    console.error("Error transforming response:", error);
    // If transformation fails, return original data
    return data;
  }
}

module.exports = translatorMiddleware;
