import "./config/instrument.js";
import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./config/db.js";
import * as Sentry from "@sentry/node"; //use to handle the errors fastly
import { clerkWebhooks } from "./controllers/webhooks.js";

//Initialize express app
const app = express();

//connect to database
await connectDB();

//Middlewares
app.use(cors());
app.use(express.json());

//Routes
app.get("/", (req, res) => {
  res.send("API is running perfectly...");
});
app.get("/debug-sentry",function mainHandler(req, res) {
  throw new Error("My first Sentry error!");
});
app.post("/webhooks",clerkWebhooks)

//Port
const PORT = process.env.PORT || 5000;

Sentry.setupExpressErrorHandler(app);

//Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
