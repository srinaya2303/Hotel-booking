import mongoose from "mongoose";

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            dbName: "hotel-booking"
        });

        console.log("Database connected!");
        console.log("Host:", mongoose.connection.host);
        console.log("Database:", mongoose.connection.name);

    } catch (error) {
        console.log("Database connection error:", error.message);
    }
};

export default connectDB;