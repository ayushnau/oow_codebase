/**
 * PosAdapter Interface
 *
 * This is the base interface that all POS adapters must implement.
 * It defines the contract for translating between canonical OOW domain
 * models and POS-specific formats.
 *
 * Each POS system (Restaurant, Retail, Shopify) will have its own
 * adapter implementation that extends this interface.
 */
class PosAdapter {
  /**
   * Get the POS type this adapter handles
   * @returns {string} POS type identifier (e.g., 'restaurant', 'retail', 'shopify')
   */
  getPosType() {
    throw new Error("getPosType() must be implemented by adapter");
  }

  /**
   * Sync catalog from POS system to canonical format
   * @param {Object} store - Store configuration object
   * @returns {Promise<Object>} Sync result with canonical catalog data
   */
  async syncCatalog(store) {
    throw new Error("syncCatalog() must be implemented by adapter");
  }

  /**
   * Place an order in the POS system
   * Converts canonical order format to POS-specific format and places it
   * @param {Object} order - Canonical order object
   * @param {Object} store - Store configuration object
   * @returns {Promise<Object>} Result with order reference and status
   */
  async placeOrder(order, store) {
    throw new Error("placeOrder() must be implemented by adapter");
  }

  /**
   * Get order status from POS system
   * @param {string} externalId - External order ID from POS system
   * @param {Object} store - Store configuration object
   * @returns {Promise<Object>} Order status in canonical format
   */
  async getOrderStatus(externalId, store) {
    throw new Error("getOrderStatus() must be implemented by adapter");
  }

  /**
   * Process refund for an order
   * @param {string} orderId - Order ID
   * @param {Object} amount - Money object with currency and amount
   * @param {Object} store - Store configuration object
   * @returns {Promise<Object>} Refund result
   */
  async refund(orderId, amount, store) {
    throw new Error("refund() must be implemented by adapter");
  }

  /**
   * Authenticate user/login with POS system
   * Converts canonical user/login request to POS-specific format
   * @param {Object} loginRequest - Canonical login request
   * @param {Object} store - Store configuration object
   * @returns {Promise<Object>} Authentication result in canonical format
   */
  async authenticate(loginRequest, store) {
    throw new Error("authenticate() must be implemented by adapter");
  }

  /**
   * Map canonical user data to POS-specific user format
   * @param {Object} canonicalUser - User in canonical format
   * @returns {Object} User in POS-specific format
   */
  mapUserToPos(canonicalUser) {
    throw new Error("mapUserToPos() must be implemented by adapter");
  }

  /**
   * Map POS-specific user data to canonical format
   * @param {Object} posUser - User in POS-specific format
   * @returns {Object} User in canonical format
   */
  mapUserFromPos(posUser) {
    throw new Error("mapUserFromPos() must be implemented by adapter");
  }

  /**
   * Transform request from POS-specific format to canonical format
   * @param {Object} req - Express request object
   * @param {Object} store - Store configuration
   * @returns {Object} Canonical request payload
   */
  transformRequest(req, store) {
    // Default: return request as-is (for generic endpoints like login)
    return req.body;
  }

  /**
   * Transform response from canonical format to POS-specific format
   * @param {Object} response - Canonical response data
   * @param {Object} store - Store configuration
   * @returns {Object} POS-specific response data
   */
  transformResponse(response, store) {
    // Default: return response as-is (for generic endpoints like login)
    return response;
  }
}

module.exports = PosAdapter;
