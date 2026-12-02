
import mongoose from "mongoose";
import env from "./env.js";

const connectDB = async () => {
  try {
    console.log("MongoDB URI diagnostic:", {
      exists: Boolean(env.MONGO_URI),
      startsCorrectly:
        typeof env.MONGO_URI === "string" &&
        (env.MONGO_URI.startsWith("mongodb://") ||
          env.MONGO_URI.startsWith("mongodb+srv://")),
      type: typeof env.MONGO_URI,
    });

    const connection = await mongoose.connect(env.MONGO_URI);

    console.log(`MongoDB Connected: ${connection.connection.host}`);
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
};

export default connectDB;
