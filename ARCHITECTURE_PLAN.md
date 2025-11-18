# OOW Architecture Plan - Generic Multi-POS System

## Overview

This document outlines the architecture for building a generic, plugin-based multi-POS system inspired by Dukaan's plugin architecture.

---

## 1. Plugin System Architecture

### Concept

Plugins allow extending functionality without modifying core code. Each POS type can have its own plugins, and third-party developers can create custom plugins.

### Proposed Structure

```
packages/
├── plugins/
│   ├── core/                    # Core plugin interface
│   │   ├── PluginBase.js
│   │   └── PluginManager.js
│   ├── pos-plugins/             # POS-specific plugins
│   │   ├── restaurant/
│   │   │   ├── menu-plugin.js
│   │   │   ├── order-plugin.js
│   │   │   └── payment-plugin.js
│   │   └── retail/
│   │       ├── menu-plugin.js
│   │       ├── cart-plugin.js
│   │       └── checkout-plugin.js
│   └── feature-plugins/         # Feature-based plugins
│       ├── loyalty/
│       ├── inventory/
│       └── analytics/
```

### Plugin Interface

```javascript
// packages/plugins/core/PluginBase.js
class PluginBase {
  constructor(name, version) {
    this.name = name;
    this.version = version;
    this.hooks = [];
  }

  // Register hooks (lifecycle events)
  registerHook(event, handler) {
    this.hooks.push({ event, handler });
  }

  // Plugin lifecycle
  async activate() {}
  async deactivate() {}
  async execute(context) {}
}
```

### Plugin Manager

```javascript
// packages/plugins/core/PluginManager.js
class PluginManager {
  constructor() {
    this.plugins = new Map();
    this.hooks = new Map();
  }

  // Register plugin
  register(plugin) {
    this.plugins.set(plugin.name, plugin);
    // Register all hooks
    plugin.hooks.forEach(({ event, handler }) => {
      if (!this.hooks.has(event)) {
        this.hooks.set(event, []);
      }
      this.hooks.get(event).push(handler);
    });
  }

  // Execute hook
  async executeHook(event, context) {
    const handlers = this.hooks.get(event) || [];
    for (const handler of handlers) {
      await handler(context);
    }
  }
}
```

### Example: Retail Menu Plugin

```javascript
// packages/plugins/pos-plugins/retail/menu-plugin.js
const PluginBase = require("../../core/PluginBase");

class RetailMenuPlugin extends PluginBase {
  constructor() {
    super("retail-menu", "1.0.0");

    // Register hooks
    this.registerHook("menu:beforeSync", this.beforeSync);
    this.registerHook("menu:afterSync", this.afterSync);
  }

  async beforeSync(context) {
    // Transform retail menu format before sync
    context.data = this.transformMenuData(context.data);
  }

  async afterSync(context) {
    // Post-processing after menu sync
    await this.updateInventory(context.result);
  }

  transformMenuData(data) {
    // Retail-specific transformation
    return data;
  }
}
```

---

## 2. Helper Functions vs Middleware

### Decision: Helper Functions in Service Layer

**Why Service Layer?**

- Controllers stay thin (just handle HTTP)
- Business logic in services
- Easier to test
- Reusable across different entry points (API, CLI, etc.)

### Proposed Structure

```
apps/backend/
├── controller/          # Thin controllers (HTTP only)
├── service/            # Business logic + helper calls
│   ├── menu.service.js
│   ├── order.service.js
│   └── auth.service.js
└── helpers/            # Translator helpers
    └── translator.helper.js
```

### Flow

```
Request → Controller → Service → Helper (transform) → Process → Helper (transform) → Response
```

### Example Implementation

```javascript
// apps/backend/helpers/translator.helper.js
const Translator = require("@oow/translator");

/**
 * Transform request from POS-specific to canonical
 */
function transformRequest(req, store) {
  return Translator.transformRequest(req, store);
}

/**
 * Transform response from canonical to POS-specific
 */
function transformResponse(data, store) {
  return Translator.transformResponse(data, store);
}

/**
 * Get store from request (with fallback chain)
 */
async function getStoreFromRequest(req) {
  // Priority-based fallback chain
  // 1. Request body
  // 2. Query params
  // 3. Route params
  // 4. Headers
  // 5. Authenticated user
  // 6. Domain/subdomain
  // 7. Default
}

module.exports = {
  transformRequest,
  transformResponse,
  getStoreFromRequest,
};
```

```javascript
// apps/backend/service/menu.service.js
const {
  transformRequest,
  transformResponse,
  getStoreFromRequest,
} = require("../helpers/translator.helper");
const MenuRepository = require("../repository/menu.repository");

class MenuService {
  async getMenu(req) {
    // Step 1: Get store
    const store = await getStoreFromRequest(req);

    // Step 2: Transform request
    const canonicalRequest = transformRequest(req, store);

    // Step 3: Process (canonical format)
    const menu = await MenuRepository.findByStore(store.store_id);

    // Step 4: Transform response
    return transformResponse(menu, store);
  }

  async syncMenu(req) {
    const store = await getStoreFromRequest(req);
    const canonicalRequest = transformRequest(req, store);

    // Process sync
    const result = await MenuRepository.sync(canonicalRequest, store);

    return transformResponse(result, store);
  }
}
```

```javascript
// apps/backend/controller/menu.controller.js
const MenuService = require("../service/menu.service");
const { response } = require("../utils/Response");

exports.getMenu = async (req, res) => {
  try {
    const menu = await MenuService.getMenu(req);
    return response(res, "Menu fetched successfully", menu, 200);
  } catch (error) {
    return response(res, error.message, {}, 500);
  }
};
```

---

## 3. TypeScript Integration Strategy

### Challenges & Solutions

#### Challenge 1: TypeScript Theme + JavaScript Backend

**Solution: Shared Type Definitions**

```
packages/
├── types/                      # Shared TypeScript types
│   ├── models/
│   │   ├── user.types.ts
│   │   ├── menu.types.ts
│   │   └── order.types.ts
│   ├── api/
│   │   ├── request.types.ts
│   │   └── response.types.ts
│   └── index.ts
```

**Usage:**

- Backend: Use JSDoc comments with types
- Frontend: Import TypeScript types directly

#### Challenge 2: Config Management

**Solution: TypeScript Config Package**

```
packages/
├── theme-configs/
│   ├── retail/
│   │   ├── config.ts          # TypeScript config
│   │   ├── routes.config.ts
│   │   └── ui.config.ts
│   └── restaurant/
│       └── config.ts
```

#### Challenge 3: API Contract Alignment

**Solution: Generate Types from API Schemas**

```typescript
// packages/types/api/menu.types.ts
export interface MenuRequest {
  storeId: string;
  domainId?: string;
}

export interface MenuResponse {
  categories: Category[];
  items: Item[];
}

// Frontend uses these types
import { MenuRequest, MenuResponse } from "@oow/types";
```

---

## 4. Folder Structure

### Complete Structure

```
oow_codebase/
├── apps/
│   ├── backend/                    # Generic backend (JavaScript)
│   │   ├── controller/
│   │   ├── service/
│   │   ├── repository/
│   │   ├── helpers/
│   │   │   └── translator.helper.js
│   │   └── middleware/
│   ├── admin/                      # POS-agnostic admin (TypeScript)
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   ├── components/
│   │   │   └── config/
│   │   └── tsconfig.json
│   ├── retail-template/            # Retail customer site (TypeScript)
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   ├── components/
│   │   │   └── config/
│   │   └── tsconfig.json
│   └── restaurant-template/        # Restaurant customer site (future)
│
├── packages/
│   ├── models/                     # Generic models (JavaScript)
│   │   └── src/
│   ├── translator/                 # POS adapters (JavaScript)
│   │   └── src/
│   ├── plugins/                    # Plugin system
│   │   ├── core/
│   │   └── pos-plugins/
│   ├── types/                      # Shared TypeScript types
│   │   └── src/
│   ├── theme-configs/              # Theme configurations
│   │   ├── retail/
│   │   └── restaurant/
│   └── shared-utils/               # Shared utilities
│
└── template/                       # Legacy (keep as-is)
    └── oow_template_backend/
```

---

## 5. Theme Config System

### Theme Config Structure

```typescript
// packages/theme-configs/retail/config.ts
export interface ThemeConfig {
  routes: RouteConfig;
  features: FeatureConfig;
  ui: UIConfig;
}

export interface RouteConfig {
  home: string;
  login: string;
  signup: string;
  logout: string;
  menu: string;
  cart: string;
  checkout: string;
  profile: string;
}

export const retailConfig: ThemeConfig = {
  routes: {
    home: "/",
    login: "/login",
    signup: "/signup",
    logout: "/logout", // Redirects to /login
    menu: "/menu",
    cart: "/cart",
    checkout: "/checkout",
    profile: "/profile",
  },
  features: {
    requiresAuth: ["cart", "checkout", "profile"],
    guestAllowed: ["home", "menu", "login", "signup"],
  },
  ui: {
    theme: "retail",
    primaryColor: "#667eea",
  },
};
```

### Usage in Frontend

```typescript
// retail-template/src/config/routes.ts
import { retailConfig } from "@oow/theme-configs/retail";

export const routes = retailConfig.routes;

// In component
import { routes } from "../config/routes";
router.push(routes.login);
```

---

## 6. 15-Day Sprint Structure

### Sprint Breakdown

**Sprint Duration:** 15 days (3 weeks)

**Team Structure:**

- Pair 1: Backend + Models (API-focused)
- Pair 2: Frontend + Integration (UI-focused)
- Lead: Architecture + Code Review

### Sprint Planning Template

#### Day 1-2: Planning & Setup

- [ ] Architecture review
- [ ] Task breakdown
- [ ] Environment setup
- [ ] TypeScript config setup

#### Day 3-5: Foundation (Pair 1)

- [ ] Models implementation
- [ ] Repository layer
- [ ] Helper functions

#### Day 3-5: Foundation (Pair 2)

- [ ] Theme config setup
- [ ] TypeScript types
- [ ] Base UI components

#### Day 6-10: Core Features

- [ ] Feature 1 implementation
- [ ] Feature 2 implementation
- [ ] Integration testing

#### Day 11-13: Polish & Integration

- [ ] UI polish
- [ ] API integration
- [ ] Bug fixes

#### Day 14-15: Testing & Demo

- [ ] End-to-end testing
- [ ] Demo preparation
- [ ] Documentation

---

## 7. Helper Functions - Recommended Approach

### Where to Call Helpers

**Recommended: Service Layer**

```
Controller (HTTP) → Service (Business Logic) → Helper (Transform) → Repository (Data)
```

**Why?**

1. Controllers stay thin (just HTTP handling)
2. Services contain business logic
3. Helpers are reusable
4. Easy to test
5. Can be used from CLI, workers, etc.

### Base Service Class (Optional)

```javascript
// apps/backend/service/BaseService.js
const {
  transformRequest,
  transformResponse,
  getStoreFromRequest,
} = require("../helpers/translator.helper");

class BaseService {
  async getStore(req) {
    return await getStoreFromRequest(req);
  }

  async transformRequest(req, store) {
    return transformRequest(req, store);
  }

  async transformResponse(data, store) {
    return transformResponse(data, store);
  }
}

module.exports = BaseService;
```

```javascript
// apps/backend/service/menu.service.js
const BaseService = require("./BaseService");

class MenuService extends BaseService {
  async getMenu(req) {
    const store = await this.getStore(req);
    const canonicalRequest = await this.transformRequest(req, store);

    // Business logic
    const menu = await MenuRepository.find(store.store_id);

    return await this.transformResponse(menu, store);
  }
}
```

---

## 8. TypeScript Challenges & Solutions

### Challenge 1: Type Safety Across JS/TS Boundary

**Solution:**

- Use JSDoc in JavaScript for type hints
- Generate TypeScript declaration files
- Use `@types` packages

### Challenge 2: Shared Types

**Solution:**

- Create `packages/types` package
- Export TypeScript types
- Import in TypeScript projects
- Use JSDoc in JavaScript projects

### Challenge 3: Config Alignment

**Solution:**

- TypeScript configs in `packages/theme-configs`
- JavaScript can import and use (TypeScript compiles to JS)
- Or create JS versions alongside TS

### Challenge 4: API Contract

**Solution:**

- Define API types in `packages/types/api/`
- Use Zod for runtime validation
- Generate TypeScript types from Zod schemas

---

## 9. Standardization Checklist

### Code Standards

- [ ] ESLint config (shared)
- [ ] Prettier config (shared)
- [ ] Naming conventions document
- [ ] File structure guidelines

### API Standards

- [ ] Request/Response format
- [ ] Error handling format
- [ ] Authentication pattern
- [ ] Pagination pattern

### Testing Standards

- [ ] Unit test structure
- [ ] Integration test structure
- [ ] E2E test structure
- [ ] Coverage requirements

### Documentation Standards

- [ ] API documentation format
- [ ] Code comments format
- [ ] README structure

---

## 10. Next Steps

1. **Finalize Plugin Architecture**
   - Review Dukaan's plugin system
   - Define plugin interface
   - Create plugin manager

2. **Implement Helper Functions**
   - Create helper module
   - Implement in service layer
   - Add base service class (optional)

3. **TypeScript Setup**
   - Create types package
   - Setup theme configs
   - Configure build process

4. **15-Day Sprint Planning**
   - Break down stories
   - Assign to pairs
   - Set up tracking
