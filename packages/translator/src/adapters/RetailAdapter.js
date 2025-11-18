const PosAdapter = require("./PosAdapter");

/**
 * Retail POS Adapter
 *
 * Handles translation between canonical OOW format and Retail POS format.
 * This adapter is used for retail-specific operations like:
 * - Product SKUs and UPCs
 * - Inventory management
 * - Shipping addresses
 * - Returns and exchanges
 * - Product variations (size, color, etc.)
 */
class RetailAdapter extends PosAdapter {
  constructor() {
    super();
    this.posType = "retail";
  }

  getPosType() {
    return this.posType;
  }

  async syncCatalog(store) {
    // Implementation for retail catalog sync
    // Maps retail products, variants, inventory to canonical format
    throw new Error("syncCatalog() not yet implemented for retail");
  }

  async placeOrder(order, store) {
    // Implementation for placing retail order
    // Maps canonical order to retail POS order format
    throw new Error("placeOrder() not yet implemented for retail");
  }

  async getOrderStatus(externalId, store) {
    // Implementation for getting retail order status
    throw new Error("getOrderStatus() not yet implemented for retail");
  }

  async refund(orderId, amount, store) {
    // Implementation for retail refund/return
    throw new Error("refund() not yet implemented for retail");
  }

  async authenticate(loginRequest, store) {
    // Retail-specific authentication logic
    // For login, it's generic so just pass through
    return {
      success: true,
      adapter: this.posType,
      user: this.mapUserFromPos(loginRequest.user || loginRequest),
    };
  }

  mapUserToPos(canonicalUser) {
    // Map canonical user to retail POS format
    return {
      name: canonicalUser.name,
      email: canonicalUser.email,
      phone: canonicalUser.phone,
      countryCode: canonicalUser.countryCode,
      // Retail-specific fields
      loyaltyPoints: canonicalUser.metadata?.loyaltyPoints || 0,
      preferredShippingMethod: canonicalUser.metadata?.preferredShippingMethod,
      returnPreferences: canonicalUser.metadata?.returnPreferences,
    };
  }

  mapUserFromPos(posUser) {
    // Map retail POS user to canonical format
    return {
      name: posUser.name,
      email: posUser.email,
      phone: posUser.phone,
      countryCode: posUser.countryCode,
      userType: posUser.userType || "customer",
      metadata: {
        loyaltyPoints: posUser.loyaltyPoints,
        preferredShippingMethod: posUser.preferredShippingMethod,
        returnPreferences: posUser.returnPreferences,
      },
    };
  }

  transformRequest(req, store) {
    const route = req.path;

    if (route.includes("/auth/login") || route.includes("/auth/verify")) {

      return req.body; // Pass through
    }
    else if (route.includes("/auth/me")) {
      return req.user;
    }
    else if (route.includes("/auth/logout")) {
      return req.body;
    }

    // Default: pass through
    return req.body;
  }

  transformResponse(response, store) {
    // For generic endpoints like login, no transformation needed
    // For future retail-specific endpoints, add transformation here
    return response;
  }
}

module.exports = RetailAdapter;
