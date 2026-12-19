import express from "express";
import cors from "cors";
import helmet from "helmet";
import { apiRoutes } from "./routes/index.ts";
import { CLIENT_URL } from "./shared/constants/index.ts";
import { errorHandler } from "./middleware/error.middleware.ts";

const app = express();

app.disable("x-powered-by");

app.use(helmet());
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));
app.use("/api/v1", apiRoutes);
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});
app.use(errorHandler);

export default app;
