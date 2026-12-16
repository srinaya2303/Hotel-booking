
import express from "express";
import "dotenv/config";
import cors from "cors";
import connectDB from "./configs/db.js";
import { clerkMiddleware } from "@clerk/express";
import clerkWebhooks from "./controllers/clerkWebhooks.js";

const app = express();

// Connect MongoDB
connectDB();

// Enable CORS
app.use(cors());

// Clerk Webhook Route
// IMPORTANT: This must come before express.json()
app.post(
    "/api/clerk",
    express.raw({ type: "application/json" }),
    clerkWebhooks
);

// Normal JSON middleware
app.use(express.json());

// Clerk authentication middleware
app.use(clerkMiddleware());

// Test API
app.get("/", (req, res) => {
    res.send("API is working");
});

// Server port
const PORT = process.env.PORT || 3000;

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
