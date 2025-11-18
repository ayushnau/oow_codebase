const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const { DateTime } = require("luxon");
require("dotenv").config();

const { ConnectDB } = require("./config/mongodb.config");
const { errorHandler, notFound } = require("./utils/ErrorHandler");
const indexRoutes = require("./routes/index.routes");

// Initialize express app
const app = express();

// CORS Configuration
const corsAllowedList = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:3000",
  "https://newwebsitestaging.petpooja.site",
  "https://themeonestaging.petpooja.com",
  "https://websiteadminstaging.petpooja.com",
];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (process.env.ENVIRONMENT === "testing") {
      callback(null, true);
    } else if (
      origin.includes("petpooja.site") ||
      origin.includes("petpooja.com")
    ) {
      callback(null, true);
    } else if (corsAllowedList.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
};

// Middleware
app.use(helmet());
app.use(cors(corsOptions));
app.use(cookieParser());
app.use(morgan("dev"));
app.use(express.json({ extended: true, limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Rate limiting
const globalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 500, // limit each IP to 500 requests per windowMs
  message: {
    status: 429,
    error: "Too many requests, please try again after a minute",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(globalLimiter);

// Translator middleware - transforms POS-specific requests/responses
const translatorMiddleware = require("./middleware/translator.middleware.js");
app.use("/api", translatorMiddleware);

// Routes
app.use("/api", indexRoutes);

// 404 handler
app.use(notFound);

// Error handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 8080;

const startServer = async () => {
  try {
    // Connect to MongoDB
    await ConnectDB();

    // Start HTTP server
    app.listen(PORT, () => {
      console.log(
        `🚀 Server running on port ${PORT} - ${DateTime.now()
          .setZone("Asia/Calcutta")
          .toISO()}`
      );
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
