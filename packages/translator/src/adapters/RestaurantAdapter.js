const PosAdapter = require("./PosAdapter");

/**
 * Restaurant POS Adapter
 *
 * Handles translation between canonical OOW format and Restaurant POS format.
 * This adapter is used for restaurant-specific operations like:
 * - Menu items with modifiers (add-ons, sizes)
 * - Table numbers
 * - Kitchen notes
 * - Tips
 * - Dine-in, delivery, pickup orders
 */
class RestaurantAdapter extends PosAdapter {
  constructor() {
    super();
    this.posType = "restaurant";
  }

  getPosType() {
    return this.posType;
  }

  async syncCatalog(store) {
    // Implementation for restaurant catalog sync
    // Maps restaurant menu items, modifiers, categories to canonical format
    throw new Error("syncCatalog() not yet implemented for restaurant");
  }

  async placeOrder(order, store) {
    // Implementation for placing restaurant order
    // Maps canonical order to restaurant POS order format
    throw new Error("placeOrder() not yet implemented for restaurant");
  }

  async getOrderStatus(externalId, store) {
    // Implementation for getting restaurant order status
    throw new Error("getOrderStatus() not yet implemented for restaurant");
  }

  async refund(orderId, amount, store) {
    // Implementation for restaurant refund
    throw new Error("refund() not yet implemented for restaurant");
  }

  async authenticate(loginRequest, store) {
    // Restaurant-specific authentication logic
    // For login, it's generic so just pass through
    return {
      success: true,
      adapter: this.posType,
      user: this.mapUserFromPos(loginRequest.user),
    };
  }

  mapUserToPos(canonicalUser) {
    // Map canonical user to restaurant POS format
    return {
      name: canonicalUser.name,
      email: canonicalUser.email,
      phone: canonicalUser.phone,
      countryCode: canonicalUser.countryCode,
      // Restaurant-specific fields
      loyaltyPoints: canonicalUser.metadata?.loyaltyPoints || 0,
      preferredTable: canonicalUser.metadata?.preferredTable,
    };
  }

  mapUserFromPos(posUser) {
    // Map restaurant POS user to canonical format
    return {
      name: posUser.name,
      email: posUser.email,
      phone: posUser.phone,
      countryCode: posUser.countryCode,
      userType: posUser.userType || "customer",
      metadata: {
        loyaltyPoints: posUser.loyaltyPoints,
        preferredTable: posUser.preferredTable,
      },
    };
  }

  transformRequest(req, store) {
    // For generic endpoints like login, no transformation needed
    // For future restaurant-specific endpoints, add transformation here
    return req.body;
  }

  transformResponse(response, store) {
    // For generic endpoints like login, no transformation needed
    // For future restaurant-specific endpoints, add transformation here
    return response;
  }
}

module.exports = RestaurantAdapter;
