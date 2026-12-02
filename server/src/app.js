
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

// Configuration
import env from "./config/env.js";

// Middleware
import {
  notFound,
  errorHandler,
} from "./middleware/errorMiddleware.js";

import { generalLimiter } from "./middleware/rateLimitMiddleware.js";

// Routes
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import listingRoutes from "./routes/listingRoutes.js";
import connectionRoutes from "./routes/connectionRoutes.js";
import matchingRoutes from "./routes/matchingRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

const app = express();

const clientOrigin = new URL(env.CLIENT_URL);
const allowedOrigins = [clientOrigin.origin];

if (clientOrigin.hostname === "localhost") {
  clientOrigin.hostname = "127.0.0.1";
  allowedOrigins.push(clientOrigin.origin);
} else if (clientOrigin.hostname === "127.0.0.1") {
  clientOrigin.hostname = "localhost";
  allowedOrigins.push(clientOrigin.origin);
}

if (env.NODE_ENV !== "production") {
  allowedOrigins.push("http://localhost:5174", "http://127.0.0.1:5174");
}

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Request logging
if (env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Body parsing
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// General API rate limiting
app.use("/api", generalLimiter);

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "RoomVibe API is running.",
    environment: env.NODE_ENV,
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/connections", connectionRoutes);
app.use("/api/matches", matchingRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportRoutes);

// Handle unknown routes
app.use(notFound);

// Global error handler
app.use(errorHandler);

export default app;
