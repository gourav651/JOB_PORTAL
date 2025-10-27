import "./config/instrument.js";
import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./config/db.js";
import * as Sentry from "@sentry/node";
import { clerkWebhooks } from "./controllers/webhooks.js";
import companyRoutes from "./routes/companyRoutes.js";
import connectCloudinary from "./config/cloudinary.js";
import jobRoutes from "./routes/jobRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import { clerkMiddleware } from "@clerk/express";

// Initialize app
const app = express();

// --------------------
// Initialize Sentry
// --------------------
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 1.0,
});

// --------------------
// Connect to DB & Cloudinary
// --------------------
try {
  await connectDB();
  await connectCloudinary();
  console.log("DB & Cloudinary connected successfully");
} catch (err) {
  console.error("Startup error:", err);
  process.exit(1);
}

// --------------------
// CORS
// --------------------
app.use(cors());

// --------------------
// Webhook route (RAW body for Svix/Clerk)
// -----------------------
app.post("/webhooks", express.json(), clerkWebhooks);

// --------------------
// Normal JSON routes
// --------------------
app.use(express.json());
app.use(clerkMiddleware());

// --------------------
// Routes
// --------------------
app.get("/", (req, res) => res.send("API is running perfectly..."));

app.get("/debug-sentry", (req, res) => {
  throw new Error("My first Sentry error!");
});

app.use("/api/company", companyRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/users", userRoutes);

// --------------------
// Manual Sentry error handler (safe for all versions)
// --------------------
app.use((err, req, res, next) => {
  Sentry.captureException(err);
  console.error(err); // log locally too
  res.status(500).json({ message: "Internal Server Error" });
});

// --------------------
// Start server
// --------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
