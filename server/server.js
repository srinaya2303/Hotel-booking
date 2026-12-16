// Import Express framework to create backend server
import express from "express";

// Load environment variables from .env file
import "dotenv/config";

// Import CORS to allow frontend and backend communication
import cors from "cors";
import connectDB from "./configs/db.js";
import { clerkMiddleware } from '@clerk/express'
import clerkWebhooks from "./controllers/clerkWebhooks.js";
connectDB()//connect the project in mongodb

// Create an Express application
const app = express();

// Enable CORS to allow requests from frontend
app.use(cors());


//Middleware
app.use(express.json())//request will be passed using json method
app.use(clerkMiddleware())
//API to listen to clerk webhook
app.use("/api/clerk",clerkWebhooks);

// Middleware to read JSON data sent from frontend
app.use(express.json());

// Create a GET API endpoint for testing the backend
app.get('/', (req, res) => {

    // Send a response to the browser when API is accessed
    res.send("API is working");

});

// Get port number from .env file; use 3000 if not available
const PORT = process.env.PORT || 3000;

// Start the backend server and listen for incoming requests
app.listen(PORT, () => {

    // Display server running message in terminal
    console.log(`Server running on port ${PORT}`);

});