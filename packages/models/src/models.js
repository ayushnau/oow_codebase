const mongoose = require("mongoose");

// ============================================
// AUTH MODELS
// ============================================

/**
 * OtpToken Model
 * Stores OTP tokens for authentication (phone/email)
 */
const OtpTokenSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: "userType",
    },
    userType: {
      type: String,
      required: true,
      enum: ["AdminUser", "CustomerUser"],
    },
    phone: {
      type: String,
      sparse: true, // Allow null but ensure uniqueness when present
    },
    email: {
      type: String,
      sparse: true, // Allow null but ensure uniqueness when present
    },
    token: {
      type: String,
      required: true, // Hashed OTP
    },
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      index: { expireAfterSeconds: 0 }, // Auto-delete expired tokens
    },
    attempts: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
OtpTokenSchema.index({ userId: 1, userType: 1 });
OtpTokenSchema.index({ phone: 1 });
OtpTokenSchema.index({ email: 1 });

// Check if model already exists to avoid OverwriteModelError
const OtpToken =
  mongoose.models.OtpToken || mongoose.model("OtpToken", OtpTokenSchema);

/**
 * RefreshToken Model
 * Stores refresh tokens for future implementation
 */
const RefreshTokenSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: "userType",
    },
    userType: {
      type: String,
      required: true,
      enum: ["AdminUser", "CustomerUser"],
    },
    token: {
      type: String,
      required: true, // Hashed refresh token
      unique: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 }, // Auto-delete expired tokens
    },
    deviceInfo: {
      type: String, // Optional: store device/browser info
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
RefreshTokenSchema.index({ userId: 1, userType: 1 });
RefreshTokenSchema.index({ token: 1 });

const RefreshToken = mongoose.model("RefreshToken", RefreshTokenSchema);

// ============================================
// ITEM MODELS
// ============================================

/**
 * Item Model (Base Product)
 * Generic product model that works for all POS types
 */
const ItemSchema = new mongoose.Schema(
  {
    item_id: {
      type: String,
      required: true,
      unique: true,
    },
    store_id: {
      type: String,
      required: true,
      index: true,
    },

    // Basic info
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: "",
    },
    images: [
      {
        type: String, // Image URLs
      },
    ],

    // Category
    category_id: {
      type: String,
      required: true,
      index: true,
    },

    // Pricing
    basePrice: {
      type: Number,
      required: true,
      default: 0, // If 0, variations must have prices
    },
    compareAtPrice: {
      type: Number, // For retail (original price before discount)
      default: 0,
    },

    // Status
    status: {
      type: String,
      enum: ["active", "inactive", "draft"],
      default: "active",
      index: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },

    // Flags for homepage sections (admin configurable)
    flags: {
      recommended_flag: {
        type: Boolean,
        default: false,
        index: true,
      },
      is_new: {
        type: Boolean,
        default: false,
        index: true,
      },
      is_featured: {
        type: Boolean,
        default: false,
        index: true,
      },
      is_bestseller: {
        type: Boolean,
        default: false,
        index: true,
      },
      is_on_sale: {
        type: Boolean,
        default: false,
        index: true,
      },
    },

    // Generic attributes
    attributes: {
      tags: [
        {
          type: String,
        },
      ],
      brand: String, // For retail
      weight: Number, // For shipping
      dimensions: {
        length: Number,
        width: Number,
        height: Number,
      },
      // Dietary preferences (generic, can be used for veg/non-veg or any dietary info)
      dietary: [
        {
          type: String, // e.g., "veg", "non-veg", "vegan", "gluten-free"
        },
      ],
      custom_fields: {
        type: mongoose.Schema.Types.Mixed, // Flexible for any custom data
      },
    },

    // POS-specific metadata (for quick access, detailed data in separate collections)
    metadata: {
      // Restaurant specific
      restaurant: {
        hasAddons: {
          type: Boolean,
          default: false,
        },
        hasVariations: {
          type: Boolean,
          default: false,
        },
        item_ordertype: [
          {
            type: String, // "1" = delivery, "2" = pickup, "3" = dine-in
          },
        ],
        item_packing_charges: {
          type: Number,
          default: 0,
        },
        gst_type: String,
        ignore_discounts: {
          type: Boolean,
          default: false,
        },
        ignore_taxes: {
          type: Boolean,
          default: false,
        },
      },
      // Retail specific
      retail: {
        hasVariants: {
          type: Boolean,
          default: false,
        },
        trackInventory: {
          type: Boolean,
          default: false,
        },
        sku: String, // If no variants, item has single SKU
        upc: String,
        barcode: String,
      },
    },

    // Display order
    rank: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
ItemSchema.index({ store_id: 1, status: 1 });
ItemSchema.index({ store_id: 1, category_id: 1, status: 1 });
ItemSchema.index({ store_id: 1, "flags.recommended_flag": 1 });
ItemSchema.index({ store_id: 1, "flags.is_new": 1 });
ItemSchema.index({ "flags.recommended_flag": 1, status: 1 });

const Item = mongoose.model("Item", ItemSchema);

/**
 * ItemVariant Model
 * Separate collection for item variations/variants
 * Supports restaurant variations and retail variants
 */
const ItemVariantSchema = new mongoose.Schema(
  {
    item_id: {
      type: String,
      required: true,
      index: true,
    },
    variant_id: {
      type: String,
      required: true,
      unique: true,
    },
    store_id: {
      type: String,
      required: true,
      index: true,
    },

    // Variant identification
    variantType: {
      type: String,
      enum: ["restaurant_variation", "retail_variant", "service_option"],
      required: true,
    },

    // Variant details
    name: {
      type: String,
      required: true, // e.g., "Small", "Medium", "Red", "Blue"
    },
    groupName: {
      type: String, // e.g., "Size", "Color", "Portion"
    },

    // Retail specific identifiers
    sku: {
      type: String,
      sparse: true, // Unique when present
    },
    upc: {
      type: String,
      sparse: true,
    },
    barcode: {
      type: String,
      sparse: true,
    },

    // Pricing
    price: {
      type: Number,
      required: true, // Overrides basePrice if set
    },
    compareAtPrice: {
      type: Number, // For retail
      default: 0,
    },

    // Inventory (if trackInventory is true on item)
    inventory: {
      quantity: {
        type: Number,
        default: 0,
      },
      lowStockThreshold: {
        type: Number,
        default: 0,
      },
      trackQuantity: {
        type: Boolean,
        default: false,
      },
      allowBackorder: {
        type: Boolean,
        default: false,
      },
    },

    // Variant options (for retail: size, color, etc.)
    options: [
      {
        name: {
          type: String, // e.g., "Size", "Color"
        },
        value: {
          type: String, // e.g., "M", "Red"
        },
      },
    ],

    // POS-specific data
    posSpecific: {
      // Restaurant
      restaurant: {
        addonGroups: [
          {
            type: mongoose.Schema.Types.ObjectId,
            ref: "AddonGroup",
          },
        ], // Reference to addon groups available for this variation
        preparationTime: Number, // Minutes
        item_packingcharges: {
          type: Number,
          default: 0,
        },
        variationallowaddon: {
          type: Boolean,
          default: true,
        },
        bogo_buy_ids: [String],
        bogo_get_ids: [String],
      },
      // Retail
      retail: {
        weight: Number,
        dimensions: {
          length: Number,
          width: Number,
          height: Number,
        },
        shippingClass: String,
      },
      // Future POS types can add their own
    },

    // Status
    isActive: {
      type: Boolean,
      default: true,
    },
    isDefault: {
      type: Boolean,
      default: false, // Default variant
    },

    // Display order
    rank: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
ItemVariantSchema.index({ item_id: 1, isActive: 1 });
ItemVariantSchema.index({ store_id: 1, variantType: 1 });
ItemVariantSchema.index({ sku: 1 }, { sparse: true });
ItemVariantSchema.index({ upc: 1 }, { sparse: true });

const ItemVariant = mongoose.model("ItemVariant", ItemVariantSchema);

/**
 * AddonGroup Model
 * Groups of addons (e.g., "Toppings", "Extras", "Beverages")
 * Restaurant-specific but kept generic for future POS types
 */
const AddonGroupSchema = new mongoose.Schema(
  {
    addon_group_id: {
      type: String,
      required: true,
      unique: true,
    },
    store_id: {
      type: String,
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true, // e.g., "Toppings", "Beverages Addition"
    },
    description: {
      type: String,
      default: "",
    },

    // Selection rules
    minSelection: {
      type: Number,
      default: 0,
    },
    maxSelection: {
      type: Number,
      default: null, // null = unlimited
    },
    isRequired: {
      type: Boolean,
      default: false,
    },

    // POS-specific
    posSpecific: {
      restaurant: {
        displayOrder: {
          type: Number,
          default: 0,
        },
      },
    },

    // Status
    isActive: {
      type: Boolean,
      default: true,
    },

    // Display order
    rank: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
AddonGroupSchema.index({ store_id: 1, isActive: 1 });

const AddonGroup = mongoose.model("AddonGroup", AddonGroupSchema);

/**
 * AddonItem Model
 * Individual addon items (e.g., "Extra Cheese", "Sprite", "Coke")
 * Restaurant-specific but kept generic for future POS types
 */
const AddonItemSchema = new mongoose.Schema(
  {
    addon_item_id: {
      type: String,
      required: true,
      unique: true,
    },
    addon_group_id: {
      type: String,
      required: true,
      index: true,
      ref: "AddonGroup",
    },
    store_id: {
      type: String,
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true, // e.g., "Sprite", "Extra Cheese"
    },
    description: {
      type: String,
      default: "",
    },
    price: {
      type: Number,
      required: true, // Additional price
      default: 0,
    },
    image: {
      type: String, // Image URL
    },

    // POS-specific
    posSpecific: {
      restaurant: {
        preparationTime: Number, // Minutes
        isRequired: {
          type: Boolean,
          default: false,
        },
        maxQuantity: {
          type: Number,
          default: null, // null = unlimited
        },
        attributes: String, // e.g., "1" for veg, "2" for non-veg
      },
    },

    // Status
    isActive: {
      type: Boolean,
      default: true,
    },

    // Display order
    rank: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
AddonItemSchema.index({ addon_group_id: 1, isActive: 1 });
AddonItemSchema.index({ store_id: 1, isActive: 1 });

const AddonItem = mongoose.model("AddonItem", AddonItemSchema);

/**
 * ProductOption Model
 * Master list of product options (e.g., "Size", "Color", "Material")
 * Used for retail variants
 */
const ProductOptionSchema = new mongoose.Schema(
  {
    option_id: {
      type: String,
      required: true,
      unique: true,
    },
    store_id: {
      type: String,
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true, // e.g., "Size", "Color", "Material"
    },

    // Option values
    values: [
      {
        name: {
          type: String,
          required: true, // e.g., "Small", "Red"
        },
        displayName: {
          type: String, // e.g., "Small (S)"
        },
        swatch: {
          // For color options
          type: {
            type: String,
            enum: ["color", "image"],
          },
          color: String, // Hex color
          image: String, // Image URL
        },
        displayOrder: {
          type: Number,
          default: 0,
        },
      },
    ],

    // POS-specific
    posSpecific: {
      retail: {
        displayType: {
          type: String,
          enum: ["dropdown", "swatches", "buttons"],
          default: "dropdown",
        },
      },
    },

    // Status
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
ProductOptionSchema.index({ store_id: 1, isActive: 1 });

const ProductOption = mongoose.model("ProductOption", ProductOptionSchema);

/**
 * Category Model
 * Generic category model with POS-specific metadata
 */
const CategorySchema = new mongoose.Schema(
  {
    category_id: {
      type: String,
      required: true,
      unique: true,
    },
    store_id: {
      type: String,
      required: true,
      index: true,
    },

    // Basic info
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: "",
    },
    image_url: {
      type: String,
    },

    // Hierarchy
    parent_id: {
      type: String,
      default: "0", // "0" or null for root categories
      index: true,
    },
    level: {
      type: Number,
      default: 0, // 0 = root, 1 = subcategory, etc.
    },
    path: {
      type: String, // e.g., "electronics/mobiles" (for easy querying)
      index: true,
    },

    // Display
    displayOrder: {
      type: Number,
      default: 0,
    },
    rank: {
      type: Number,
      default: 0,
    },

    // Status
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },

    // POS-specific metadata
    posSpecific: {
      // Restaurant
      restaurant: {
        timings: [
          {
            schedule_day: {
              type: String, // "Mon", "Tue", "All"
            },
            schedule_time_slots: [
              {
                start_time: {
                  type: String, // "09:00"
                },
                end_time: {
                  type: String, // "22:00"
                },
              },
            ],
          },
        ],
      },
      // Retail
      retail: {
        displayStyle: {
          type: String,
          enum: ["grid", "list"],
          default: "grid",
        },
        productsPerPage: {
          type: Number,
          default: 20,
        },
      },
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
CategorySchema.index({ store_id: 1, status: 1 });
CategorySchema.index({ store_id: 1, parent_id: 1 });
CategorySchema.index({ store_id: 1, rank: 1 });

const Category = mongoose.model("Category", CategorySchema);

// ============================================
// STORE MODELS
// ============================================

/**
 * Store Model (Base)
 * Basic store information
 */
const StoreSchema = new mongoose.Schema(
  {
    store_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    main_id: {
      type: String, // Main store ID (if multi-store setup)
    },
    domain: {
      type: String, // For domain-based routing
      index: true,
    },
    subdomain: {
      type: String, // For subdomain routing
    },

    // Basic info
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: "",
    },
    logo: {
      type: String, // Logo URL
    },
    coverImage: {
      type: String, // Cover image URL
    },

    // Contact
    email: {
      type: String,
    },
    phone: {
      type: String,
    },
    countryCode: {
      type: String,
    },

    // Address
    address: {
      line1: {
        type: String,
      },
      line2: {
        type: String,
      },
      city: {
        type: String,
      },
      state: {
        id: String,
        name: String,
        countryId: String,
      },
      town: {
        id: String,
        name: String,
        stateId: String,
      },
      country: {
        id: String,
        name: String,
        countryPhoneCode: String,
        isoCode: String,
        isoAlpha2CountryCode: String,
        currency: String,
        currencyHtml: String,
      },
      pincode: {
        type: String,
      },
      location: {
        lat: String,
        lng: String,
      },
      latLongAddress: String,
    },

    // Basic settings (used in basic flows)
    settings: {
      currency: {
        type: String,
        default: "INR",
      },
      timezone: {
        id: String,
        name: String, // e.g., "Asia/Calcutta"
      },
      language: {
        type: String,
        default: "en",
      },
      taxEnabled: {
        type: Boolean,
        default: false,
      },
      taxRate: {
        type: Number,
        default: 0,
      },
      shippingEnabled: {
        type: Boolean,
        default: false,
      },
    },

    // Status
    status: {
      type: Number, // 1 = active, 0 = inactive
      default: 1,
      index: true,
    },
    store_status: {
      type: Number,
      default: 1,
    },
    store_status_detail: {
      updatedBy: String,
      updatedAt: Date,
      turn_on_time: Date,
      timestamp: String,
      manualOverride: Boolean,
      reason: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },

    // POS type (quick access)
    posType: {
      type: String,
      enum: ["restaurant", "retail"],
      default: "restaurant",
      index: true,
    },

    // Reference to config (separate collection)
    config_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StoreConfig",
    },

    // User who owns/created the store
    userId: {
      type: String, // Reference to AdminUser
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
StoreSchema.index({ domain: 1 });
StoreSchema.index({ subdomain: 1 });
StoreSchema.index({ store_id: 1, status: 1 });

const Store = mongoose.model("Store", StoreSchema);

/**
 * StoreConfig Model
 * Store configuration (POS config, theme flags, plugins)
 * Separate collection for better organization
 */
const StoreConfigSchema = new mongoose.Schema(
  {
    store_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
      ref: "Store",
    },

    // POS configuration (business logic specific)
    posConfig: {
      type: {
        type: String,
        enum: ["restaurant", "retail"],
        required: true,
      },
    },

    // Theme configuration (UI/UX behavior - separate from POS type)
    themeConfig: {
      // Selected theme
      theme: {
        type: String,
        enum: ["ciseco", "restaurant-theme"],
        default: "restaurant-theme",
      },

      // Theme capabilities (read-only, from theme definition)
      // What the theme supports (routes, features, etc.)
      capabilities: {
        routes: {
          type: mongoose.Schema.Types.Mixed, // Flexible routes object
        },
        features: {
          type: mongoose.Schema.Types.Mixed, // Flexible features object
        },
      },

      // Admin-configured UI behavior (validated against capabilities)
      flags: {
        auth: {
          // Flexible array of authentication methods
          // Each method is self-contained and extensible
          methods: [
            {
              // Method identifier (e.g., "email", "phone", "google", "facebook", etc.)
              id: {
                type: String,
                required: true,
              },
              // Method type (for grouping/validation)
              type: {
                type: String,
                enum: ["email", "phone", "social"],
                required: true,
              },
              // Whether this method is enabled
              enabled: {
                type: Boolean,
                default: true,
              },
              // Display order (lower = shown first)
              displayOrder: {
                type: Number,
                default: 0,
              },
              // Authentication mechanisms available for this method
              // Order determines the flow sequence (lower = earlier in flow)
              // enabled determines if mechanism is available
              mechanisms: [
                {
                  type: {
                    type: String,
                    required: true, // "otp", "password", "oauth", "biometric", etc.
                  },
                  enabled: {
                    type: Boolean,
                    default: true,
                  },
                  // Order in the authentication flow (1 = first, 2 = second, etc.)
                  // Lower number = earlier in flow
                  order: {
                    type: Number,
                    default: 1,
                  },
                  // Is this mechanism required or optional?
                  // If required: user must complete this step
                  // If optional: user can skip this step
                  required: {
                    type: Boolean,
                    default: false,
                  },
                  // Mechanism-specific configuration
                  config: {
                    type: mongoose.Schema.Types.Mixed, // Flexible config
                    // Examples:
                    // For OTP: { length: 6, expiry: 600 }
                    // For Password: { minLength: 8, requireSpecialChars: true }
                    // For OAuth: { clientId: "...", redirectUri: "..." }
                  },
                },
              ],
              // Default mechanism to show initially (if multiple mechanisms enabled)
              // User can switch between enabled mechanisms
              defaultMechanism: {
                type: String,
              },
              // Method-specific configuration (flexible)
              config: {
                type: mongoose.Schema.Types.Mixed,
                // Examples:
                // For email: { domainWhitelist: [...], requireVerification: true }
                // For phone: { countryCodeRequired: true, allowInternational: false }
                // For social: { scopes: [...], permissions: [...] }
              },
            },
          ],
          // Global auth settings
          settings: {
            // Primary method ID (which one to show first)
            primaryMethod: {
              type: String,
            },
            logoutRedirect: {
              type: String,
              default: "/login",
            },
            requireAuthForCart: {
              type: Boolean,
              default: false,
            },
            requireAuthForCheckout: {
              type: Boolean,
              default: true,
            },
            // Session settings
            sessionTimeout: {
              type: Number, // Minutes
              default: 1440, // 24 hours
            },
            // Multi-factor authentication
            mfaEnabled: {
              type: Boolean,
              default: false,
            },
            mfaRequired: {
              type: Boolean,
              default: false,
            },
          },
        },
        homePage: {
          sections: [
            {
              heading: String,
              flag: String, // e.g., "recommended_flag", "is_new"
              limit: Number,
            },
          ],
          loadAllMenu: {
            type: Boolean,
            default: true,
          },
        },
        features: {
          guestCart: {
            type: Boolean,
            default: true,
          },
          persistentCart: {
            type: Boolean,
            default: true,
          },
        },
      },

      // Plugin registry (theme-related plugins)
      plugins: [
        {
          name: {
            type: String,
            required: true,
          },
          type: {
            type: String,
            enum: ["bundled", "dynamic"],
            required: true,
          },
          enabled: {
            type: Boolean,
            default: false,
          },
          config: {
            type: mongoose.Schema.Types.Mixed, // Plugin-specific config
          },
        },
      ],
    },

    // POS-specific settings
    // posSpecific: {
    //   // Restaurant
    //   restaurant: {
    //     deliveryTypes: [
    //       {
    //         type: String,
    //         enum: ["delivery", "pickup", "dine-in"],
    //       },
    //     ],
    //     defaultDeliveryType: {
    //       type: String,
    //       enum: ["delivery", "pickup", "dine-in"],
    //       default: "delivery",
    //     },
    //     kitchenNotesEnabled: {
    //       type: Boolean,
    //       default: true,
    //     },
    //     tipsEnabled: {
    //       type: Boolean,
    //       default: false,
    //     },
    //     tipConfig: {
    //       isActive: Boolean,
    //       tipType: {
    //         type: String,
    //         enum: ["none", "percentage", "fixed", "custom"],
    //       },
    //       isTipRequired: Boolean,
    //       tipList: [
    //         {
    //           id: String,
    //           value: String,
    //           type: {
    //             type: String,
    //             enum: ["percentage", "fixed"],
    //           },
    //         },
    //       ],
    //     },
    //     orderTypes: [
    //       {
    //         order_type_id: String,
    //         order_type: String, // "Delivery", "Pickup", "Dine-in"
    //       },
    //     ],
    //     order_allow: [String], // Which order types are allowed
    //     sign_in_preferences: [String], // ["mobile", "email"]
    //     guest_user: {
    //       type: Boolean,
    //       default: true,
    //     },
    //   },
    //   // Retail
    //   retail: {
    //     shippingMethods: [
    //       {
    //         type: String,
    //         enum: ["standard", "express", "overnight"],
    //       },
    //     ],
    //     defaultShippingMethod: {
    //       type: String,
    //       enum: ["standard", "express", "overnight"],
    //       default: "standard",
    //     },
    //     returnsEnabled: {
    //       type: Boolean,
    //       default: false,
    //     },
    //     giftWrappingEnabled: {
    //       type: Boolean,
    //       default: false,
    //     },
    //   },
    // },
  },
  {
    timestamps: true,
  }
);

// Indexes
StoreConfigSchema.index({ store_id: 1 });
StoreConfigSchema.index({ "posConfig.type": 1 });
StoreConfigSchema.index({ "themeConfig.theme": 1 });

const StoreConfig = mongoose.model("StoreConfig", StoreConfigSchema);

// ============================================
// POS KEY MAPPING MODEL
// ============================================

/**
 * PosKeyMapping Model
 * Stores key mappings between POS-specific keys and generic DB keys
 * This allows dynamic mapping based on POS type
 */
const PosKeyMappingSchema = new mongoose.Schema(
  {
    // POS type (e.g., "restaurant", "retail")
    posType: {
      type: String,
      required: true,
      enum: ["restaurant", "retail"],
      index: true,
    },
    // Entity/Topic type (e.g., "Items", "Categories", "Discounts")
    topic: {
      type: String,
      required: true,
      enum: [
        "Items",
        "ItemVariants",
        "Categories",
        "ParentCategories",
        "AddonGroups",
        "AddonItems",
        "Attributes",
        "Discounts",
        "Coupons",
        "Taxes",
        "OrderTypes",
        "Store",
      ],
      index: true,
    },
    // Source key from POS system (e.g., "itemid", "itemname")
    sourceKey: {
      type: String,
      required: true,
    },
    // Target key in generic DB model (e.g., "item_id", "name")
    dbKey: {
      type: String,
      required: true,
    },
    // Transform function name/type (since we can't store actual functions)
    // Options: "stringToArray", "stringToNumber", "stringToBoolean",
    // "stringToDate", "parseJSON", "splitComma", "mapAttribute", "custom"
    transform: {
      type: String,
      enum: [
        "stringToArray",
        "stringToNumber",
        "stringToBoolean",
        "stringToDate",
        "parseJSON",
        "splitComma",
        "mapAttribute",
        "activeToStatus",
        "zeroToNull",
        "custom",
        null,
      ],
      default: null,
    },
    // Custom transform function name (if transform is "custom")
    // This will reference a function in the translator service
    customTransform: {
      type: String,
      default: null,
    },
    // Transform parameters (stored as JSON for complex transforms)
    transformParams: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    // Is this field required?
    required: {
      type: Boolean,
      default: false,
    },
    // Default value if source key is missing
    defaultValue: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    // Display order (for processing order)
    order: {
      type: Number,
      default: 0,
    },
    // Is this mapping active?
    isActive: {
      type: Boolean,
      default: true,
    },
    // Additional metadata
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient lookups
PosKeyMappingSchema.index(
  { posType: 1, topic: 1, sourceKey: 1 },
  { unique: true }
);
PosKeyMappingSchema.index({ posType: 1, topic: 1, order: 1 });

const PosKeyMapping = mongoose.model("PosKeyMapping", PosKeyMappingSchema);

// ============================================
// EXPORTS
// ============================================

module.exports = {
  // Auth
  OtpToken,
  RefreshToken,

  // Items
  Item,
  ItemVariant,
  AddonGroup,
  AddonItem,
  ProductOption,
  Category,

  // Store
  Store,
  StoreConfig,

  // POS Key Mapping
  PosKeyMapping,
};
