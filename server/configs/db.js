
import mongoose from "mongoose";

// Function to connect MongoDB database
const connectDB = async () => {
    try {

        // Listen for successful database connection
        mongoose.connection.on('connected', () => {
            console.log("Database connected");
        });

        // Connect to MongoDB using connection URL
        await mongoose.connect(
            `${process.env.MONGODB_URI}/hotel-booking`
        );

    } catch (error) {

        // Display database connection error
        console.log(error.message);

    }
};

// Export function to use in other files
export default connectDB;
