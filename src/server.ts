import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { connectDB, seedData } from "@config/seed";
import routes from "@/route";
import { logMiddleware } from "@middleware/log.middleware";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
const MONGO_URL =
  process.env.MONGO_URL || "mongodb://localhost:27017/bus-booking";

connectDB();
seedData();

app.use(express.json());
app.use(logMiddleware);
app.use(cors());

app.use("/api", routes);

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`🔗 Database: ${MONGO_URL}`);
});
