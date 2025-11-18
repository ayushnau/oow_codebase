/**
 * Usage Examples for PosKeyMapping System
 *
 * This file demonstrates how to use the mapping service
 * to dynamically map POS data to generic format
 */

const {
  getMappings,
  mapPosToGeneric,
  compareKeys,
  getMappingBySourceKey,
} = require("../services/mapping.service");

// ============================================
// Example 1: Get all mappings for a topic
// ============================================
async function exampleGetMappings() {
  try {
    const mappings = await getMappings("restaurant", "Items");
    console.log("Restaurant Items Mappings:", mappings);
    /*
    Output:
    [
      {
        _id: "...",
        posType: "restaurant",
        topic: "Items",
        sourceKey: "itemid",
        dbKey: "item_id",
        transform: null,
        required: true,
        ...
      },
      ...
    ]
    */
  } catch (error) {
    console.error("Error:", error);
  }
}

// ============================================
// Example 2: Map POS data to generic format
// ============================================
async function exampleMapPosToGeneric() {
  // Sample restaurant POS item data
  const restaurantItem = {
    itemid: "150841755",
    itemname: "Sula White Wine Btl",
    itemdescription: "Premium white wine",
    price: "1549.00",
    active: "1",
    itemrank: "1",
    item_categoryid: "6683928",
    itemallowvariation: "0",
    itemallowaddon: "0",
    item_image_url: "https://example.com/wine.jpg",
    item_attributeid: "1",
    item_ordertype: "1,2,3",
    item_packingcharges: "10",
  };

  try {
    const genericItem = await mapPosToGeneric(
      restaurantItem,
      "restaurant",
      "Items"
    );
    console.log("Generic Item:", genericItem);
    /*
    Output:
    {
      item_id: "150841755",
      name: "Sula White Wine Btl",
      description: "Premium white wine",
      basePrice: 1549.00,
      status: "active",
      isAvailable: true,
      rank: 1,
      category_id: "6683928",
      images: ["https://example.com/wine.jpg"],
      attributes: {
        dietary: ["veg"]
      },
      metadata: {
        restaurant: {
          item_ordertype: ["1", "2", "3"],
          item_packing_charges: 10,
          hasVariations: false,
          hasAddons: false
        }
      }
    }
    */
  } catch (error) {
    console.error("Error:", error);
  }
}

// ============================================
// Example 3: Compare keys between POS and generic
// ============================================
async function exampleCompareKeys() {
  const restaurantItem = {
    itemid: "150841755",
    itemname: "Sula White Wine Btl",
    price: "1549.00",
    active: "1",
    // ... more fields
  };

  try {
    const comparison = await compareKeys(restaurantItem, "restaurant", "Items");
    console.log("Key Comparison:", comparison);
    /*
    Output:
    {
      posKeys: ["itemid", "itemname", "price", "active", ...],
      mappedKeys: ["itemid", "itemname", "price", "active", ...],
      dbKeys: ["item_id", "name", "basePrice", "status", ...],
      missingMappings: [], // Keys in POS data but not in mappings
      unmappedDbKeys: [], // Keys in mappings but not in POS data
      mappings: [...] // All mapping objects
    }
    */
  } catch (error) {
    console.error("Error:", error);
  }
}

// ============================================
// Example 4: Get specific mapping
// ============================================
async function exampleGetSpecificMapping() {
  try {
    const mapping = await getMappingBySourceKey(
      "restaurant",
      "Items",
      "itemid"
    );
    console.log("Mapping for itemid:", mapping);
    /*
    Output:
    {
      _id: "...",
      posType: "restaurant",
      topic: "Items",
      sourceKey: "itemid",
      dbKey: "item_id",
      required: true,
      ...
    }
    */
  } catch (error) {
    console.error("Error:", error);
  }
}

// ============================================
// Example 5: Map multiple items
// ============================================
async function exampleMapMultipleItems() {
  const restaurantItems = [
    {
      itemid: "150841755",
      itemname: "Sula White Wine Btl",
      price: "1549.00",
      active: "1",
    },
    {
      itemid: "150841752",
      itemname: "Sula Red Wine Btl",
      price: "1549.00",
      active: "1",
    },
  ];

  try {
    const genericItems = await Promise.all(
      restaurantItems.map((item) =>
        mapPosToGeneric(item, "restaurant", "Items")
      )
    );
    console.log("Generic Items:", genericItems);
  } catch (error) {
    console.error("Error:", error);
  }
}

// ============================================
// Example 6: Map different topics
// ============================================
async function exampleMapDifferentTopics() {
  // Map Categories
  const category = {
    categoryid: "6683929",
    categoryname: "SeaFood",
    categoryrank: "31",
    active: "1",
  };

  // Map Discounts
  const discount = {
    discount_id: "123",
    discount_name: "Summer Sale",
    discount_type: "1", // percentage
    discount: "20",
    active: "1",
  };

  try {
    const genericCategory = await mapPosToGeneric(
      category,
      "restaurant",
      "Categories"
    );
    const genericDiscount = await mapPosToGeneric(
      discount,
      "restaurant",
      "Discounts"
    );

    console.log("Generic Category:", genericCategory);
    console.log("Generic Discount:", genericDiscount);
  } catch (error) {
    console.error("Error:", error);
  }
}

// Export examples for testing
module.exports = {
  exampleGetMappings,
  exampleMapPosToGeneric,
  exampleCompareKeys,
  exampleGetSpecificMapping,
  exampleMapMultipleItems,
  exampleMapDifferentTopics,
};

// Uncomment to run examples
// if (require.main === module) {
//   exampleGetMappings();
//   exampleMapPosToGeneric();
//   exampleCompareKeys();
// }
