
import mongoose from "mongoose";
import { MONGODB_URI } from "../shared/constants/index.ts";

const connectDatabase = async (): Promise<void> => {
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured");
  }

  await mongoose.connect(MONGODB_URI);

  console.log("MongoDB connected successfully");
  console.log(`Database: ${mongoose.connection.name}`);
};

export default connectDatabase;