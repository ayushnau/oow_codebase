# OOW (Order On Web) Codebase

A generic, multi-POS backend system built with Turborepo for managing orders across different Point of Sale systems (Restaurant, Retail, Shopify, etc.).

## Architecture

This codebase follows a modular monorepo structure using Turborepo:

- **Core Domain Models** (`packages/models`): Generic, POS-agnostic data models
- **Translator Service** (`apps/translator`): Translates between canonical OOW format and POS-specific formats
- **Backend API** (`apps/backend`): Express.js backend with generic API endpoints
- **Frontend Templates** (`apps/oow_retail_template`): Retail-specific frontend template

## Structure

```
oow_codebase/
├── apps/
│   ├── backend/              # Generic backend API
│   ├── translator/           # POS adapter translator service
│   └── oow_retail_template/  # Retail POS frontend template
├── packages/
│   └── models/               # Generic User and domain models
└── package.json
```

## Getting Started

### Prerequisites

- Node.js >= 18
- npm >= 11.3.0
- MongoDB
- Redis

### Installation

```bash
# Install all dependencies
npm install

# Build all packages
npm run build
```

### Environment Variables

Create a `.env` file in `apps/backend/`:

```env
PORT=8080
DB_URL=mongodb://localhost:27017/oow
REDIS_URL=redis://localhost:6379
SECRET_KEY=your-secret-key
ACCESS_SECRET=your-access-secret
NODE_ENV=development
ENVIRONMENT=testing
```

### Running the Applications

```bash
# Run backend
npm run backend:dev

# Run retail template frontend
npm run retail:dev

# Run all in development mode
npm run dev
```

## Features Implemented

### ✅ Step 1: Generic User Model

- Created generic User model in `packages/models` that works for both Restaurant and Retail POS
- Includes authentication fields (email, phone, password)
- Supports multi-tenancy (tenantId, storeId, domainId)
- Flexible metadata field for POS-specific data

### ✅ Step 2: Translator Service

- Created translator project with POS adapter pattern
- Implemented `PosAdapter` interface
- Created `RestaurantAdapter` and `RetailAdapter` implementations
- Translator routes requests to appropriate adapter based on store configuration

### ✅ Step 3: Backend with Login Module

- Initialized Express.js backend similar to `oow_template_backend`
- Implemented authentication endpoints:
  - `POST /api/auth/login` - Generate OTP (phone/email)
  - `POST /api/auth/verify` - Verify OTP and login
  - `GET /api/auth/me` - Get current user
- Integrated with translator for POS-specific handling
- Uses generic User model from `@oow/models` package

### ✅ Step 4: Retail Template

- Created `oow_retail_template` React application
- Integrated with backend login APIs
- Login page with phone/email OTP flow
- Dashboard page showing user information
- Ready for retail-specific features

## API Endpoints

### Authentication

#### Generate OTP

```http
POST /api/auth/login
Content-Type: application/json

{
  "type": "phone",  // or "email"
  "phone": "1234567890",
  "countryCode": "+91",
  "storeId": "store-123",
  "domainId": "domain-123"
}
```

#### Verify OTP

```http
POST /api/auth/verify
Content-Type: application/json

{
  "type": "phone",
  "identifier": "1234567890",
  "token": "123456",
  "storeId": "store-123",
  "domainId": "domain-123"
}
```

#### Get Current User

```http
GET /api/auth/me
Cookie: access_token=<token>
```

## Design Patterns Used

1. **Adapter Pattern**: POS adapters translate between canonical and POS-specific formats
2. **Strategy Pattern**: Translator selects adapter strategy based on store configuration
3. **Repository Pattern**: Data access abstraction (to be implemented)
4. **Facade Pattern**: Translator acts as facade for POS adapters
5. **Domain-Driven Design**: Canonical domain models in `packages/models`

## Next Steps

- [ ] Implement Store model
- [ ] Add catalog sync endpoints
- [ ] Implement order creation endpoints
- [ ] Add inventory management
- [ ] Implement payment processing
- [ ] Add Shopify adapter
- [ ] Complete retail-specific features in frontend
- [ ] Add comprehensive error handling
- [ ] Add logging and monitoring
- [ ] Write tests

## Development

### Adding a New POS Adapter

1. Create adapter in `apps/translator/src/adapters/YourPosAdapter.js`
2. Extend `PosAdapter` class
3. Implement required methods
4. Register adapter in `Translator.js`

### Adding New Models

1. Add model to `packages/models/src/`
2. Export from `packages/models/index.js`
3. Use in backend: `const { YourModel } = require("@oow/models")`

## License

Private
