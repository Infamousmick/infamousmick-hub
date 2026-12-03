import mongoose from "mongoose";
import pc from "picocolors";
import { env } from "./env";

export const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(env.MONGO_URI);
    console.log(
      pc.green(`✅ MongoDB connected: ${pc.cyan(conn.connection.host)}`),
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(pc.red(`❌ MongoDB connection failed: ${message}`));
    process.exit(1);
  }
};
