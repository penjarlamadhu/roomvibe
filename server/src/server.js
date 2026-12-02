
import http from "http";

import app from "./app.js";
import connectDB from "./config/db.js";
import env from "./config/env.js";
import  initializeSocket  from "./sockets/chatSocket.js";
const startServer = async () => {
  try {
    // Connect MongoDB
    await connectDB();

    // Create HTTP server
    const httpServer = http.createServer(app);

    // Initialize Socket.IO
    const io = initializeSocket(httpServer);

    // Start server
    httpServer.listen(env.PORT, () => {
      console.log("----------------------------------");
      console.log("       ROOMVIBE BACKEND");
      console.log("----------------------------------");
      console.log(`Server: http://localhost:${env.PORT}`);
      console.log(`API: http://localhost:${env.PORT}/api`);
      console.log(`Health: http://localhost:${env.PORT}/api/health`);
      console.log(`Environment: ${env.NODE_ENV}`);
      console.log("Socket.IO: Connected");
      console.log("----------------------------------");
    });

    // Handle unexpected server errors
    httpServer.on("error", (error) => {
      console.error("HTTP Server Error:", error.message);
      process.exit(1);
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      console.log(`${signal} received. Shutting down RoomVibe...`);

      io.close();

      httpServer.close(async () => {
        const mongoose = await import("mongoose");
        await mongoose.default.connection.close();

        console.log("MongoDB disconnected.");
        console.log("Server closed successfully.");

        process.exit(0);
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));

  } catch (error) {
    console.error("Failed to start RoomVibe:", error.message);
    process.exit(1);
  }
};

startServer();
