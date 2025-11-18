/**
 * Restaurant POS to Generic Model Mapping (Simple Format)
 *
 * Maps restaurant POS keys to generic model keys
 */

module.exports = [
  // ============================================
  // ITEMS MAPPING
  // ============================================
  {
    topic: "Items",
    restaurantKey: "itemid",
    genericKey: "item_id",
  },
  {
    topic: "Items",
    restaurantKey: "itemname",
    genericKey: "name",
  },
  {
    topic: "Items",
    restaurantKey: "itemdescription",
    genericKey: "description",
  },
  {
    topic: "Items",
    restaurantKey: "item_image_url",
    genericKey: "images",
  },
  {
    topic: "Items",
    restaurantKey: "item_categoryid",
    genericKey: "category_id",
  },
  {
    topic: "Items",
    restaurantKey: "price",
    genericKey: "basePrice",
  },
  {
    topic: "Items",
    restaurantKey: "itemrank",
    genericKey: "rank",
  },
  {
    topic: "Items",
    restaurantKey: "active",
    genericKey: "status",
  },
  {
    topic: "Items",
    restaurantKey: "item_favorite",
    genericKey: "flags.recommended_flag",
  },
  {
    topic: "Items",
    restaurantKey: "is_recommend",
    genericKey: "flags.recommended_flag",
  },
  {
    topic: "Items",
    restaurantKey: "item_attributeid",
    genericKey: "attributes.dietary",
  },
  {
    topic: "Items",
    restaurantKey: "item_tags",
    genericKey: "attributes.tags",
  },
  {
    topic: "Items",
    restaurantKey: "item_ordertype",
    genericKey: "metadata.restaurant.item_ordertype",
  },
  {
    topic: "Items",
    restaurantKey: "item_packingcharges",
    genericKey: "metadata.restaurant.item_packing_charges",
  },
  {
    topic: "Items",
    restaurantKey: "itemallowvariation",
    genericKey: "metadata.restaurant.hasVariations",
  },
  {
    topic: "Items",
    restaurantKey: "itemallowaddon",
    genericKey: "metadata.restaurant.hasAddons",
  },
  {
    topic: "Items",
    restaurantKey: "gst_type",
    genericKey: "metadata.restaurant.gst_type",
  },
  {
    topic: "Items",
    restaurantKey: "ignore_taxes",
    genericKey: "metadata.restaurant.ignore_taxes",
  },
  {
    topic: "Items",
    restaurantKey: "ignore_discounts",
    genericKey: "metadata.restaurant.ignore_discounts",
  },
  {
    topic: "Items",
    restaurantKey: "in_stock",
    genericKey: "metadata.restaurant.in_stock",
  },
  {
    topic: "Items",
    restaurantKey: "item_tax",
    genericKey: "metadata.restaurant.item_tax",
  },
  {
    topic: "Items",
    restaurantKey: "cuisine",
    genericKey: "attributes.custom_fields.cuisine",
  },
  {
    topic: "Items",
    restaurantKey: "item_info",
    genericKey: "attributes.custom_fields.item_info",
  },
  {
    topic: "Items",
    restaurantKey: "online_menu_status",
    genericKey: "metadata.restaurant.online_menu_status",
  },
  {
    topic: "Items",
    restaurantKey: "nutrition",
    genericKey: "attributes.nutrition",
  },

  // ============================================
  // ITEM VARIANTS MAPPING
  // ============================================
  {
    topic: "ItemVariants",
    restaurantKey: "variation.id",
    genericKey: "variant_id",
  },
  {
    topic: "ItemVariants",
    restaurantKey: "variation.variationid",
    genericKey: "variant_id",
  },
  {
    topic: "ItemVariants",
    restaurantKey: "variation.name",
    genericKey: "name",
  },
  {
    topic: "ItemVariants",
    restaurantKey: "variation.groupname",
    genericKey: "groupName",
  },
  {
    topic: "ItemVariants",
    restaurantKey: "variation.price",
    genericKey: "price",
  },
  {
    topic: "ItemVariants",
    restaurantKey: "variation.active",
    genericKey: "isActive",
  },
  {
    topic: "ItemVariants",
    restaurantKey: "variation.variationrank",
    genericKey: "rank",
  },
  {
    topic: "ItemVariants",
    restaurantKey: "variation.item_packingcharges",
    genericKey: "posSpecific.restaurant.item_packingcharges",
  },
  {
    topic: "ItemVariants",
    restaurantKey: "variation.variationallowaddon",
    genericKey: "posSpecific.restaurant.variationallowaddon",
  },

  // ============================================
  // CATEGORIES MAPPING
  // ============================================
  {
    topic: "Categories",
    restaurantKey: "categoryid",
    genericKey: "category_id",
  },
  {
    topic: "Categories",
    restaurantKey: "categoryname",
    genericKey: "name",
  },
  {
    topic: "Categories",
    restaurantKey: "category_image_url",
    genericKey: "image_url",
  },
  {
    topic: "Categories",
    restaurantKey: "parent_category_id",
    genericKey: "parent_id",
  },
  {
    topic: "Categories",
    restaurantKey: "categoryrank",
    genericKey: "rank",
  },
  {
    topic: "Categories",
    restaurantKey: "categoryrank",
    genericKey: "displayOrder",
  },
  {
    topic: "Categories",
    restaurantKey: "active",
    genericKey: "status",
  },
  {
    topic: "Categories",
    restaurantKey: "categorytimings",
    genericKey: "posSpecific.restaurant.timings",
  },

  // ============================================
  // ADDON GROUPS MAPPING
  // ============================================
  {
    topic: "AddonGroups",
    restaurantKey: "addongroupid",
    genericKey: "addon_group_id",
  },
  {
    topic: "AddonGroups",
    restaurantKey: "addongroup_name",
    genericKey: "name",
  },
  {
    topic: "AddonGroups",
    restaurantKey: "addongroup_rank",
    genericKey: "rank",
  },
  {
    topic: "AddonGroups",
    restaurantKey: "active",
    genericKey: "isActive",
  },
  {
    topic: "AddonGroups",
    restaurantKey: "show_in_online",
    genericKey: "metadata.restaurant.showInOnline",
  },
  {
    topic: "AddonGroups",
    restaurantKey: "min_qty",
    genericKey: "metadata.restaurant.minQuantity",
  },
  {
    topic: "AddonGroups",
    restaurantKey: "max_qty",
    genericKey: "metadata.restaurant.maxQuantity",
  },
  {
    topic: "AddonGroups",
    restaurantKey: "addongroup_store_id",
    genericKey: "metadata.restaurant.addonGroupStoreId",
  },

  // ============================================
  // ADDON ITEMS MAPPING
  // ============================================
  {
    topic: "AddonItems",
    restaurantKey: "addonitemid",
    genericKey: "addon_item_id",
  },
  {
    topic: "AddonItems",
    restaurantKey: "addonitem_name",
    genericKey: "name",
  },
  {
    topic: "AddonItems",
    restaurantKey: "addonitem_price",
    genericKey: "price",
  },
  {
    topic: "AddonItems",
    restaurantKey: "addonitem_rank",
    genericKey: "rank",
  },
  {
    topic: "AddonItems",
    restaurantKey: "active",
    genericKey: "isActive",
  },
  {
    topic: "AddonItems",
    restaurantKey: "attributes",
    genericKey: "posSpecific.restaurant.attributes",
  },

  // ============================================
  // ATTRIBUTES MAPPING
  // ============================================
  {
    topic: "Attributes",
    restaurantKey: "attributeid",
    genericKey: "attribute_id",
  },
  {
    topic: "Attributes",
    restaurantKey: "attribute",
    genericKey: "name",
  },
  {
    topic: "Attributes",
    restaurantKey: "active",
    genericKey: "isActive",
  },

  // ============================================
  // DISCOUNTS MAPPING
  // ============================================
  {
    topic: "Discounts",
    restaurantKey: "discount_id",
    genericKey: "discount_id",
  },
  {
    topic: "Discounts",
    restaurantKey: "discount_name",
    genericKey: "name",
  },
  {
    topic: "Discounts",
    restaurantKey: "description",
    genericKey: "description",
  },
  {
    topic: "Discounts",
    restaurantKey: "discount_type",
    genericKey: "type",
  },
  {
    topic: "Discounts",
    restaurantKey: "discount",
    genericKey: "value",
  },
  {
    topic: "Discounts",
    restaurantKey: "discount_order_type",
    genericKey: "applicableOrderTypes",
  },
  {
    topic: "Discounts",
    restaurantKey: "discount_applicable_on",
    genericKey: "applicableOn",
  },
  {
    topic: "Discounts",
    restaurantKey: "discount_category_item_ids",
    genericKey: "applicableItemIds",
  },
  {
    topic: "Discounts",
    restaurantKey: "discount_days",
    genericKey: "applicableDays",
  },
  {
    topic: "Discounts",
    restaurantKey: "discount_time_from",
    genericKey: "timeFrom",
  },
  {
    topic: "Discounts",
    restaurantKey: "discount_time_to",
    genericKey: "timeTo",
  },
  {
    topic: "Discounts",
    restaurantKey: "discounts_starts",
    genericKey: "startDate",
  },
  {
    topic: "Discounts",
    restaurantKey: "discount_ends",
    genericKey: "endDate",
  },
  {
    topic: "Discounts",
    restaurantKey: "discount_min_amount",
    genericKey: "minAmount",
  },
  {
    topic: "Discounts",
    restaurantKey: "discount_max_amount",
    genericKey: "maxAmount",
  },
  {
    topic: "Discounts",
    restaurantKey: "discount_max_limit",
    genericKey: "maxLimit",
  },
  {
    topic: "Discounts",
    restaurantKey: "discount_on_total",
    genericKey: "applyOnTotal",
  },
  {
    topic: "Discounts",
    restaurantKey: "discount_has_coupon",
    genericKey: "requiresCoupon",
  },
  {
    topic: "Discounts",
    restaurantKey: "priority",
    genericKey: "priority",
  },
  {
    topic: "Discounts",
    restaurantKey: "active",
    genericKey: "status",
  },
  {
    topic: "Discounts",
    restaurantKey: "bogo_buy_qty",
    genericKey: "bogo.buyQuantity",
  },
  {
    topic: "Discounts",
    restaurantKey: "bogo_get_qty",
    genericKey: "bogo.getQuantity",
  },
  {
    topic: "Discounts",
    restaurantKey: "bogo_type",
    genericKey: "bogo.type",
  },
  {
    topic: "Discounts",
    restaurantKey: "bogo_applicable_on_purchase",
    genericKey: "bogo.applicableOnPurchase",
  },
  {
    topic: "Discounts",
    restaurantKey: "bogo_applicable_on_purchase_item_ids",
    genericKey: "bogo.applicableOnPurchaseItemIds",
  },
  {
    topic: "Discounts",
    restaurantKey: "bogo_applicable_on",
    genericKey: "bogo.applicableOn",
  },
  {
    topic: "Discounts",
    restaurantKey: "bogo_applicable_on_item_ids",
    genericKey: "bogo.applicableOnItemIds",
  },
  {
    topic: "Discounts",
    restaurantKey: "bogo_item_amount_limit",
    genericKey: "bogo.itemAmountLimit",
  },
  {
    topic: "Discounts",
    restaurantKey: "bogo_purchase_discount",
    genericKey: "bogo.purchaseDiscount",
  },
  {
    topic: "Discounts",
    restaurantKey: "bogo_applicable_on_item",
    genericKey: "bogo.applicableOnItem",
  },
  {
    topic: "Discounts",
    restaurantKey: "bogo_applicable_on_purchase_item",
    genericKey: "bogo.applicableOnPurchaseItem",
  },

  // ============================================
  // COUPONS MAPPING
  // ============================================
  {
    topic: "Coupons",
    restaurantKey: "coupontid",
    genericKey: "coupon_id",
  },
  {
    topic: "Coupons",
    restaurantKey: "code",
    genericKey: "code",
  },
  {
    topic: "Coupons",
    restaurantKey: "coupon_discountid",
    genericKey: "discount_id",
  },
  {
    topic: "Coupons",
    restaurantKey: "couponmaxredem",
    genericKey: "maxRedemptions",
  },
  {
    topic: "Coupons",
    restaurantKey: "userwisemaxredem",
    genericKey: "maxRedemptionsPerUser",
  },
  {
    topic: "Coupons",
    restaurantKey: "show_coupon",
    genericKey: "isVisible",
  },
  {
    topic: "Coupons",
    restaurantKey: "active",
    genericKey: "status",
  },

  // ============================================
  // TAXES MAPPING
  // ============================================
  {
    topic: "Taxes",
    restaurantKey: "taxid",
    genericKey: "tax_id",
  },
  {
    topic: "Taxes",
    restaurantKey: "taxname",
    genericKey: "name",
  },
  {
    topic: "Taxes",
    restaurantKey: "tax",
    genericKey: "rate",
  },
  {
    topic: "Taxes",
    restaurantKey: "taxtype",
    genericKey: "type",
  },
  {
    topic: "Taxes",
    restaurantKey: "tax_ordertype",
    genericKey: "applicableOrderTypes",
  },
  {
    topic: "Taxes",
    restaurantKey: "active",
    genericKey: "status",
  },
  {
    topic: "Taxes",
    restaurantKey: "tax_coreortotal",
    genericKey: "posSpecific.restaurant.taxCoreOrTotal",
  },
  {
    topic: "Taxes",
    restaurantKey: "tax_taxtype",
    genericKey: "posSpecific.restaurant.taxTaxType",
  },
  {
    topic: "Taxes",
    restaurantKey: "rank",
    genericKey: "rank",
  },
  {
    topic: "Taxes",
    restaurantKey: "consider_in_core_amount",
    genericKey: "posSpecific.restaurant.considerInCoreAmount",
  },
  {
    topic: "Taxes",
    restaurantKey: "description",
    genericKey: "description",
  },

  // ============================================
  // ORDER TYPES MAPPING
  // ============================================
  {
    topic: "OrderTypes",
    restaurantKey: "ordertypeid",
    genericKey: "order_type_id",
  },
  {
    topic: "OrderTypes",
    restaurantKey: "ordertype",
    genericKey: "name",
  },

  // ============================================
  // PARENT CATEGORIES MAPPING
  // ============================================
  {
    topic: "ParentCategories",
    restaurantKey: "id",
    genericKey: "parent_category_id",
  },
  {
    topic: "ParentCategories",
    restaurantKey: "name",
    genericKey: "name",
  },
  {
    topic: "ParentCategories",
    restaurantKey: "rank",
    genericKey: "rank",
  },
  {
    topic: "ParentCategories",
    restaurantKey: "image_url",
    genericKey: "image_url",
  },
  {
    topic: "ParentCategories",
    restaurantKey: "status",
    genericKey: "status",
  },

  // ============================================
  // STORE/RESTAURANT MAPPING
  // ============================================
  {
    topic: "Store",
    restaurantKey: "restaurantid",
    genericKey: "store_id",
  },
  {
    topic: "Store",
    restaurantKey: "details.restaurantname",
    genericKey: "name",
  },
  {
    topic: "Store",
    restaurantKey: "details.menusharingcode",
    genericKey: "domain",
  },
  {
    topic: "Store",
    restaurantKey: "details.currency",
    genericKey: "settings.currency",
  },
  {
    topic: "Store",
    restaurantKey: "details.address",
    genericKey: "address.line1",
  },
  {
    topic: "Store",
    restaurantKey: "details.city",
    genericKey: "address.city",
  },
  {
    topic: "Store",
    restaurantKey: "details.state",
    genericKey: "address.state.name",
  },
  {
    topic: "Store",
    restaurantKey: "details.contact",
    genericKey: "phone",
  },
  {
    topic: "Store",
    restaurantKey: "active",
    genericKey: "status",
  },
];
