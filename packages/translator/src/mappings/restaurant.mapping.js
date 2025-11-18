/**
 * Restaurant POS to Generic Model Mapping
 *
 * This file defines the mapping between restaurant POS data structure
 * and the generic model structure.
 *
 * Format:
 * {
 *   topic: "Items" | "Categories" | "Variations" | "AddonGroups" | etc.,
 *   sourceKey: "itemid",        // Key in restaurant POS
 *   dbKey: "item_id",         // Key in generic model
 *   transform: function | null,    // Optional transformation function
 *   required: boolean,              // Is this field required?
 *   defaultValue: any               // Default value if missing
 * }
 */

module.exports = {
  // ============================================
  // ITEMS MAPPING
  // ============================================
  items: [
    {
      topic: "Items",
      sourceKey: "itemid", //pos
      dbKey: "item_id",
      required: true,
    },
    {
      topic: "Items",
      sourceKey: "itemname",
      dbKey: "name",
      required: true,
    },
    {
      topic: "Items",
      sourceKey: "itemdescription",
      dbKey: "description",
      defaultValue: "",
    },
    {
      topic: "Items",
      sourceKey: "item_image_url",
      dbKey: "images",
      transform: (value) => (value ? [value] : []), // Convert single URL to array
    },
    {
      topic: "Items",
      sourceKey: "item_categoryid",
      dbKey: "category_id",
      required: true,
    },
    {
      topic: "Items",
      sourceKey: "price",
      dbKey: "basePrice",
      transform: (value) => parseFloat(value) || 0,
    },
    {
      topic: "Items",
      sourceKey: "active",
      dbKey: "status",
      transform: (value) => (value === "1" ? "active" : "inactive"),
    },
    {
      topic: "Items",
      sourceKey: "active",
      dbKey: "isAvailable",
      transform: (value) => value === "1",
    },
    {
      topic: "Items",
      sourceKey: "itemrank",
      dbKey: "rank",
      transform: (value) => parseInt(value) || 0,
    },
    {
      topic: "Items",
      sourceKey: "item_favorite",
      dbKey: "flags.recommended_flag",
      transform: (value) => value === "1",
    },
    {
      topic: "Items",
      sourceKey: "is_recommend",
      dbKey: "flags.recommended_flag",
      transform: (value) => value === "1",
    },
    {
      topic: "Items",
      sourceKey: "item_attributeid",
      dbKey: "attributes.dietary",
      transform: (value, attributes) => {
        // Map attribute ID to dietary preference
        const attrMap = {
          1: "veg",
          2: "non-veg",
          24: "egg",
        };
        return attrMap[value] ? [attrMap[value]] : [];
      },
    },
    {
      topic: "Items",
      sourceKey: "item_tags",
      dbKey: "attributes.tags",
      defaultValue: [],
    },
    {
      topic: "Items",
      sourceKey: "item_ordertype",
      dbKey: "metadata.restaurant.item_ordertype",
      transform: (value) => (value ? value.split(",") : []),
    },
    {
      topic: "Items",
      sourceKey: "item_packingcharges",
      dbKey: "metadata.restaurant.item_packing_charges",
      transform: (value) => parseFloat(value) || 0,
    },
    {
      topic: "Items",
      sourceKey: "itemallowvariation",
      dbKey: "metadata.restaurant.hasVariations",
      transform: (value) => value === "1",
    },
    {
      topic: "Items",
      sourceKey: "itemallowaddon",
      dbKey: "metadata.restaurant.hasAddons",
      transform: (value) => value === "1",
    },
    {
      topic: "Items",
      sourceKey: "gst_type",
      dbKey: "metadata.restaurant.gst_type",
    },
    {
      topic: "Items",
      sourceKey: "ignore_taxes",
      dbKey: "metadata.restaurant.ignore_taxes",
      transform: (value) => value === "1",
    },
    {
      topic: "Items",
      sourceKey: "ignore_discounts",
      dbKey: "metadata.restaurant.ignore_discounts",
      transform: (value) => value === "1",
    },
    {
      topic: "Items",
      sourceKey: "in_stock",
      dbKey: "metadata.restaurant.in_stock",
      transform: (value) => value,
    },
    {
      topic: "Items",
      sourceKey: "item_tax",
      dbKey: "metadata.restaurant.item_tax",
      transform: (value) => (value ? value.split(",") : []),
    },
    {
      topic: "Items",
      sourceKey: "cuisine",
      dbKey: "attributes.custom_fields.cuisine",
      defaultValue: [],
    },
    {
      topic: "Items",
      sourceKey: "item_info",
      dbKey: "attributes.custom_fields.item_info",
    },
    {
      topic: "Items",
      sourceKey: "online_menu_status",
      dbKey: "metadata.restaurant.online_menu_status",
    },
    {
      topic: "Items",
      sourceKey: "nutrition",
      dbKey: "attributes.nutrition",
      transform: (value) => {
        // Nutrition data might be a string or object
        if (typeof value === "string") {
          try {
            return JSON.parse(value);
          } catch {
            return value;
          }
        }
        return value || null;
      },
    },
  ],

  // ============================================
  // ITEM VARIANTS MAPPING
  // ============================================
  itemVariants: [
    {
      topic: "ItemVariants",
      sourceKey: "variation.id",
      dbKey: "variant_id",
      required: true,
    },
    {
      topic: "ItemVariants",
      sourceKey: "variation.variationid",
      dbKey: "variant_id",
      required: true,
    },
    {
      topic: "ItemVariants",
      sourceKey: "itemid", // From parent item
      dbKey: "item_id",
      required: true,
    },
    {
      topic: "ItemVariants",
      sourceKey: "variation.name",
      dbKey: "name",
      required: true,
    },
    {
      topic: "ItemVariants",
      sourceKey: "variation.groupname",
      dbKey: "groupName",
    },
    {
      topic: "ItemVariants",
      sourceKey: "variation.price",
      dbKey: "price",
      transform: (value) => parseFloat(value) || 0,
      required: true,
    },
    {
      topic: "ItemVariants",
      sourceKey: "variation.active",
      dbKey: "isActive",
      transform: (value) => value === "1",
    },
    {
      topic: "ItemVariants",
      sourceKey: "variation.variationrank",
      dbKey: "rank",
      transform: (value) => parseInt(value) || 0,
    },
    {
      topic: "ItemVariants",
      sourceKey: "variation.item_packingcharges",
      dbKey: "posSpecific.restaurant.item_packingcharges",
      transform: (value) => parseFloat(value) || 0,
    },
    {
      topic: "ItemVariants",
      sourceKey: "variation.variationallowaddon",
      dbKey: "posSpecific.restaurant.variationallowaddon",
      transform: (value) => value === 1 || value === "1",
    },
    {
      topic: "ItemVariants",
      sourceKey: "variation.addon",
      dbKey: "posSpecific.restaurant.addonGroups",
      transform: (value) => {
        // Extract addon group IDs from variation addons
        // This would need to be processed based on actual addon structure
        return [];
      },
    },
  ],

  // ============================================
  // CATEGORIES MAPPING
  // ============================================
  categories: [
    {
      topic: "Categories",
      sourceKey: "categoryid",
      dbKey: "category_id",
      required: true,
    },
    {
      topic: "Categories",
      sourceKey: "categoryname",
      dbKey: "name",
      required: true,
    },
    {
      topic: "Categories",
      sourceKey: "category_image_url",
      dbKey: "image_url",
    },
    {
      topic: "Categories",
      sourceKey: "parent_category_id",
      dbKey: "parent_id",
      transform: (value) => (value === "0" ? null : value),
      defaultValue: "0",
    },
    {
      topic: "Categories",
      sourceKey: "categoryrank",
      dbKey: "rank",
      transform: (value) => parseInt(value) || 0,
    },
    {
      topic: "Categories",
      sourceKey: "categoryrank",
      dbKey: "displayOrder",
      transform: (value) => parseInt(value) || 0,
    },
    {
      topic: "Categories",
      sourceKey: "active",
      dbKey: "status",
      transform: (value) => (value === "1" ? "active" : "inactive"),
    },
    {
      topic: "Categories",
      sourceKey: "active",
      dbKey: "isActive",
      transform: (value) => value === "1",
    },
    {
      topic: "Categories",
      sourceKey: "categorytimings",
      dbKey: "posSpecific.restaurant.timings",
      transform: (value) => {
        // Transform category timings structure
        // This would need custom logic based on actual timing format
        return value || [];
      },
    },
  ],

  // ============================================
  // ADDON GROUPS MAPPING
  // ============================================
  addonGroups: [
    {
      topic: "AddonGroups",
      sourceKey: "addongroupid",
      dbKey: "addon_group_id",
      required: true,
    },
    {
      topic: "AddonGroups",
      sourceKey: "addongroup_name",
      dbKey: "name",
      required: true,
    },
    {
      topic: "AddonGroups",
      sourceKey: "addongroup_rank",
      dbKey: "rank",
      transform: (value) => parseInt(value) || 0,
    },
    {
      topic: "AddonGroups",
      sourceKey: "active",
      dbKey: "isActive",
      transform: (value) => value === "1",
    },
    {
      topic: "AddonGroups",
      sourceKey: "show_in_online",
      dbKey: "metadata.restaurant.showInOnline",
      transform: (value) => value === "1" || value === 1,
    },
    {
      topic: "AddonGroups",
      sourceKey: "min_qty",
      dbKey: "metadata.restaurant.minQuantity",
      transform: (value) => parseInt(value) || 0,
    },
    {
      topic: "AddonGroups",
      sourceKey: "max_qty",
      dbKey: "metadata.restaurant.maxQuantity",
      transform: (value) => parseInt(value) || 0,
    },
    {
      topic: "AddonGroups",
      sourceKey: "addongroup_store_id",
      dbKey: "metadata.restaurant.addonGroupStoreId",
    },
  ],

  // ============================================
  // ADDON ITEMS MAPPING
  // ============================================
  addonItems: [
    {
      topic: "AddonItems",
      sourceKey: "addonitemid",
      dbKey: "addon_item_id",
      required: true,
    },
    {
      topic: "AddonItems",
      sourceKey: "addonitem_name",
      dbKey: "name",
      required: true,
    },
    {
      topic: "AddonItems",
      sourceKey: "addonitem_price",
      dbKey: "price",
      transform: (value) => parseFloat(value) || 0,
      required: true,
    },
    {
      topic: "AddonItems",
      sourceKey: "addonitem_rank",
      dbKey: "rank",
      transform: (value) => parseInt(value) || 0,
    },
    {
      topic: "AddonItems",
      sourceKey: "active",
      dbKey: "isActive",
      transform: (value) => value === "1",
    },
    {
      topic: "AddonItems",
      sourceKey: "attributes",
      dbKey: "posSpecific.restaurant.attributes",
    },
  ],

  // ============================================
  // ATTRIBUTES MAPPING (Veg/Non-Veg)
  // ============================================
  attributes: [
    {
      topic: "Attributes",
      sourceKey: "attributeid",
      dbKey: "attribute_id",
      required: true,
    },
    {
      topic: "Attributes",
      sourceKey: "attribute",
      dbKey: "name",
      required: true,
    },
    {
      topic: "Attributes",
      sourceKey: "active",
      dbKey: "isActive",
      transform: (value) => value === "1",
    },
  ],

  // ============================================
  // DISCOUNTS MAPPING
  // ============================================
  discounts: [
    {
      topic: "Discounts",
      sourceKey: "discount_id",
      dbKey: "discount_id",
      required: true,
    },
    {
      topic: "Discounts",
      sourceKey: "discount_name",
      dbKey: "name",
      required: true,
    },
    {
      topic: "Discounts",
      sourceKey: "description",
      dbKey: "description",
      defaultValue: "",
    },
    {
      topic: "Discounts",
      sourceKey: "discount_type",
      dbKey: "type",
      // "1" = percentage, "2" = fixed
      transform: (value) => (value === "1" ? "percentage" : "fixed"),
    },
    {
      topic: "Discounts",
      sourceKey: "discount",
      dbKey: "value",
      transform: (value) => parseFloat(value) || 0,
    },
    {
      topic: "Discounts",
      sourceKey: "discount_order_type",
      dbKey: "applicableOrderTypes",
      transform: (value) => (value ? value.split(",") : []),
    },
    {
      topic: "Discounts",
      sourceKey: "discount_applicable_on",
      dbKey: "applicableOn",
      // "Categories" or "Items" or "All"
    },
    {
      topic: "Discounts",
      sourceKey: "discount_category_item_ids",
      dbKey: "applicableItemIds",
      transform: (value) => (value ? value.split(",") : []),
    },
    {
      topic: "Discounts",
      sourceKey: "discount_days",
      dbKey: "applicableDays",
      // "All" or comma-separated days
      transform: (value) =>
        value === "All" ? "All" : value ? value.split(",") : [],
    },
    {
      topic: "Discounts",
      sourceKey: "discount_time_from",
      dbKey: "timeFrom",
    },
    {
      topic: "Discounts",
      sourceKey: "discount_time_to",
      dbKey: "timeTo",
    },
    {
      topic: "Discounts",
      sourceKey: "discounts_starts",
      dbKey: "startDate",
    },
    {
      topic: "Discounts",
      sourceKey: "discount_ends",
      dbKey: "endDate",
    },
    {
      topic: "Discounts",
      sourceKey: "discount_min_amount",
      dbKey: "minAmount",
      transform: (value) => parseFloat(value) || 0,
    },
    {
      topic: "Discounts",
      sourceKey: "discount_max_amount",
      dbKey: "maxAmount",
      transform: (value) => parseFloat(value) || 0,
    },
    {
      topic: "Discounts",
      sourceKey: "discount_max_limit",
      dbKey: "maxLimit",
      transform: (value) => parseFloat(value) || 0,
    },
    {
      topic: "Discounts",
      sourceKey: "discount_on_total",
      dbKey: "applyOnTotal",
      transform: (value) => value === "1",
    },
    {
      topic: "Discounts",
      sourceKey: "discount_has_coupon",
      dbKey: "requiresCoupon",
      transform: (value) => value === "1",
    },
    {
      topic: "Discounts",
      sourceKey: "priority",
      dbKey: "priority",
      transform: (value) => parseInt(value) || 0,
    },
    {
      topic: "Discounts",
      sourceKey: "active",
      dbKey: "status",
      transform: (value) => (value === "1" ? "active" : "inactive"),
    },
    {
      topic: "Discounts",
      sourceKey: "active",
      dbKey: "isActive",
      transform: (value) => value === "1",
    },
    // BOGO (Buy One Get One) specific fields
    {
      topic: "Discounts",
      sourceKey: "bogo_buy_qty",
      dbKey: "bogo.buyQuantity",
      transform: (value) => parseInt(value) || 0,
    },
    {
      topic: "Discounts",
      sourceKey: "bogo_get_qty",
      dbKey: "bogo.getQuantity",
      transform: (value) => parseInt(value) || 0,
    },
    {
      topic: "Discounts",
      sourceKey: "bogo_type",
      dbKey: "bogo.type",
    },
    {
      topic: "Discounts",
      sourceKey: "bogo_applicable_on_purchase",
      dbKey: "bogo.applicableOnPurchase",
    },
    {
      topic: "Discounts",
      sourceKey: "bogo_applicable_on_purchase_item_ids",
      dbKey: "bogo.applicableOnPurchaseItemIds",
      transform: (value) => (value ? value.split(",") : []),
    },
    {
      topic: "Discounts",
      sourceKey: "bogo_applicable_on",
      dbKey: "bogo.applicableOn",
    },
    {
      topic: "Discounts",
      sourceKey: "bogo_applicable_on_item_ids",
      dbKey: "bogo.applicableOnItemIds",
      transform: (value) => (value ? value.split(",") : []),
    },
    {
      topic: "Discounts",
      sourceKey: "bogo_item_amount_limit",
      dbKey: "bogo.itemAmountLimit",
      transform: (value) => parseFloat(value) || 0,
    },
    {
      topic: "Discounts",
      sourceKey: "bogo_purchase_discount",
      dbKey: "bogo.purchaseDiscount",
      transform: (value) => parseFloat(value) || 0,
    },
    {
      topic: "Discounts",
      sourceKey: "bogo_applicable_on_item",
      dbKey: "bogo.applicableOnItem",
    },
    {
      topic: "Discounts",
      sourceKey: "bogo_applicable_on_purchase_item",
      dbKey: "bogo.applicableOnPurchaseItem",
    },
  ],

  // ============================================
  // COUPONS MAPPING
  // ============================================
  coupons: [
    {
      topic: "Coupons",
      sourceKey: "coupontid",
      dbKey: "coupon_id",
      required: true,
    },
    {
      topic: "Coupons",
      sourceKey: "code",
      dbKey: "code",
      required: true,
    },
    {
      topic: "Coupons",
      sourceKey: "coupon_discountid",
      dbKey: "discount_id",
      required: true,
    },
    {
      topic: "Coupons",
      sourceKey: "couponmaxredem",
      dbKey: "maxRedemptions",
      transform: (value) =>
        value === "NaN" || value === "" ? null : parseInt(value),
    },
    {
      topic: "Coupons",
      sourceKey: "userwisemaxredem",
      dbKey: "maxRedemptionsPerUser",
      transform: (value) => (value === "Unlimited" ? null : parseInt(value)),
    },
    {
      topic: "Coupons",
      sourceKey: "show_coupon",
      dbKey: "isVisible",
      transform: (value) => value === "1",
    },
    {
      topic: "Coupons",
      sourceKey: "active",
      dbKey: "status",
      transform: (value) => (value === "1" ? "active" : "inactive"),
    },
    {
      topic: "Coupons",
      sourceKey: "active",
      dbKey: "isActive",
      transform: (value) => value === "1",
    },
  ],

  // ============================================
  // TAXES MAPPING
  // ============================================
  taxes: [
    {
      topic: "Taxes",
      sourceKey: "taxid",
      dbKey: "tax_id",
      required: true,
    },
    {
      topic: "Taxes",
      sourceKey: "taxname",
      dbKey: "name",
      required: true,
    },
    {
      topic: "Taxes",
      sourceKey: "tax",
      dbKey: "rate",
      transform: (value) => parseFloat(value) || 0,
    },
    {
      topic: "Taxes",
      sourceKey: "taxtype",
      dbKey: "type",
    },
    {
      topic: "Taxes",
      sourceKey: "tax_ordertype",
      dbKey: "applicableOrderTypes",
      transform: (value) => (value ? value.split(",") : []),
    },
    {
      topic: "Taxes",
      sourceKey: "active",
      dbKey: "status",
      transform: (value) => (value === "1" ? "active" : "inactive"),
    },
    {
      topic: "Taxes",
      sourceKey: "tax_coreortotal",
      dbKey: "posSpecific.restaurant.taxCoreOrTotal",
    },
    {
      topic: "Taxes",
      sourceKey: "tax_taxtype",
      dbKey: "posSpecific.restaurant.taxTaxType",
    },
    {
      topic: "Taxes",
      sourceKey: "rank",
      dbKey: "rank",
      transform: (value) => parseInt(value) || 0,
    },
    {
      topic: "Taxes",
      sourceKey: "consider_in_core_amount",
      dbKey: "posSpecific.restaurant.considerInCoreAmount",
      transform: (value) => value === "1" || value === 1,
    },
    {
      topic: "Taxes",
      sourceKey: "description",
      dbKey: "description",
      defaultValue: "",
    },
  ],

  // ============================================
  // ORDER TYPES MAPPING
  // ============================================
  orderTypes: [
    {
      topic: "OrderTypes",
      sourceKey: "ordertypeid",
      dbKey: "order_type_id",
      required: true,
    },
    {
      topic: "OrderTypes",
      sourceKey: "ordertype",
      dbKey: "name",
      required: true,
    },
  ],

  // ============================================
  // PARENT CATEGORIES MAPPING
  // ============================================
  parentCategories: [
    {
      topic: "ParentCategories",
      sourceKey: "id",
      dbKey: "parent_category_id",
      required: true,
    },
    {
      topic: "ParentCategories",
      sourceKey: "name",
      dbKey: "name",
      required: true,
    },
    {
      topic: "ParentCategories",
      sourceKey: "rank",
      dbKey: "rank",
      transform: (value) => parseInt(value) || 0,
    },
    {
      topic: "ParentCategories",
      sourceKey: "image_url",
      dbKey: "image_url",
    },
    {
      topic: "ParentCategories",
      sourceKey: "status",
      dbKey: "status",
      transform: (value) => (value === "1" ? "active" : "inactive"),
    },
  ],

  // ============================================
  // STORE/RESTAURANT MAPPING
  // ============================================
  store: [
    {
      topic: "Store",
      sourceKey: "restaurantid",
      dbKey: "store_id",
      required: true,
    },
    {
      topic: "Store",
      sourceKey: "details.restaurantname",
      dbKey: "name",
      required: true,
    },
    {
      topic: "Store",
      sourceKey: "details.menusharingcode",
      dbKey: "domain",
    },
    {
      topic: "Store",
      sourceKey: "details.currency",
      dbKey: "settings.currency",
    },
    {
      topic: "Store",
      sourceKey: "details.currency_html",
      dbKey: "settings.currencyHtml",
    },
    {
      topic: "Store",
      sourceKey: "details.address",
      dbKey: "address.line1",
    },
    {
      topic: "Store",
      sourceKey: "details.city",
      dbKey: "address.city",
    },
    {
      topic: "Store",
      sourceKey: "details.state",
      dbKey: "address.state.name",
    },
    {
      topic: "Store",
      sourceKey: "details.state_id",
      dbKey: "address.state.id",
    },
    {
      topic: "Store",
      sourceKey: "details.country",
      dbKey: "address.country.name",
    },
    {
      topic: "Store",
      sourceKey: "details.country_id",
      dbKey: "address.country.id",
    },
    {
      topic: "Store",
      sourceKey: "details.latitude",
      dbKey: "address.location.lat",
    },
    {
      topic: "Store",
      sourceKey: "details.longitude",
      dbKey: "address.location.lng",
    },
    {
      topic: "Store",
      sourceKey: "details.contact",
      dbKey: "phone",
    },
    {
      topic: "Store",
      sourceKey: "active",
      dbKey: "status",
      transform: (value) => (value === "1" ? 1 : 0),
    },
    {
      topic: "Store",
      sourceKey: "active",
      dbKey: "isActive",
      transform: (value) => value === "1",
    },
  ],
};

// add the db keys models in db an use them.
