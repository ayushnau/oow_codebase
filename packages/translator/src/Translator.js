const RestaurantAdapter = require("./adapters/RestaurantAdapter");
const RetailAdapter = require("./adapters/RetailAdapter");

/**
 * Translator
 *
 * Main translator service that routes requests to the appropriate POS adapter
 * based on store configuration. Acts as a facade for all POS adapters.
 */
class Translator {
  constructor() {
    // Initialize adapters
    this.adapters = new Map();
    this.adapters.set("restaurant", new RestaurantAdapter());
    this.adapters.set("retail", new RetailAdapter());
    // Add more adapters as needed (Shopify, etc.)
  }

  /**
   * Get adapter for a specific POS type
   * @param {string} posType - POS type identifier
   * @returns {PosAdapter} The adapter instance
   * @throws {Error} If adapter not found
   */
  getAdapter(posType) {
    const adapter = this.adapters.get(posType);
    if (!adapter) {
      throw new Error(`Adapter for POS type '${posType}' not found`);
    }
    return adapter;
  }


  /**
   * Get adapter based on store configuration
   * @param {Object} store - Store object with posConfig
   * @returns {PosAdapter} The adapter instance
   */
  getAdapterForStore(store) {
    const posType = store?.posConfig?.type || store?.type || "restaurant";
    return this.getAdapter(posType);
  }

  /**
   * Transform request using appropriate adapter
   * @param {Object} req - Express request object
   * @param {Object} store - Store configuration
   * @returns {Object} Transformed request body
   */
  transformRequest(req, store) {
    const adapter = this.getAdapterForStore(store);
    return adapter.transformRequest(req, store);
  }

  /**
   * Transform response using appropriate adapter
   * @param {Object} response - Response data
   * @param {Object} store - Store configuration
   * @returns {Object} Transformed response data
   */
  transformResponse(response, store) {
    const adapter = this.getAdapterForStore(store);
    return adapter.transformResponse(response, store);
  }

  /**
   * Translate and execute catalog sync for a store
   * @param {Object} store - Store configuration
   * @returns {Promise<Object>} Sync result in canonical format
   */
  async syncCatalog(store) {
    const adapter = this.getAdapterForStore(store);
    return await adapter.syncCatalog(store);
  }

  /**
   * Translate and place order
   * @param {Object} order - Canonical order object
   * @param {Object} store - Store configuration
   * @returns {Promise<Object>} Order result in canonical format
   */
  async placeOrder(order, store) {
    const adapter = this.getAdapterForStore(store);
    return await adapter.placeOrder(order, store);
  }

  /**
   * Translate and get order status
   * @param {string} externalId - External order ID
   * @param {Object} store - Store configuration
   * @returns {Promise<Object>} Order status in canonical format
   */
  async getOrderStatus(externalId, store) {
    const adapter = this.getAdapterForStore(store);
    return await adapter.getOrderStatus(externalId, store);
  }

  /**
   * Translate and process refund
   * @param {string} orderId - Order ID
   * @param {Object} amount - Money object
   * @param {Object} store - Store configuration
   * @returns {Promise<Object>} Refund result
   */
  async refund(orderId, amount, store) {
    const adapter = this.getAdapterForStore(store);
    return await adapter.refund(orderId, amount, store);
  }

  /**
   * Translate and authenticate user
   * @param {Object} loginRequest - Canonical login request
   * @param {Object} store - Store configuration
   * @returns {Promise<Object>} Authentication result in canonical format
   */
  async authenticate(loginRequest, store) {
    const adapter = this.getAdapterForStore(store);
    return await adapter.authenticate(loginRequest, store);
  }

  /**
   * Register a new adapter
   * @param {string} posType - POS type identifier
   * @param {PosAdapter} adapter - Adapter instance
   */
  registerAdapter(posType, adapter) {
    this.adapters.set(posType, adapter);
  }
}

// Export singleton instance
module.exports = new Translator();
