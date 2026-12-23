import express from "express";
import cors from "cors";
import healthRoutes from "./routes/health.routes.js";
import productRoutes from "./routes/product.routes.js";
import authRoutes from "./routes/auth.routes.js";
import { handleStripeWebhook } from "./controllers/orderController.js";
import orderRoutes from "./routes/order.routes.js";

const app = express();

const normalizeOrigin = (value) =>
  value?.trim().replace(/\/+$/, "");

const allowedOrigins = [
  "http://localhost:5173",
  ...(process.env.FRONTEND_URL
    ?.split(",")
    .map(normalizeOrigin)
    .filter(Boolean) || []),
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) {
        callback(null, true);
        return;
      }
      callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  }),
);

app.post(
  "/api/orders/webhook",
  express.raw({ type: "application/json" }),
  handleStripeWebhook
);
app.use(express.json());

app.use("/api/health", healthRoutes);

app.use("/api/products", productRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/orders", orderRoutes);

export default app;
