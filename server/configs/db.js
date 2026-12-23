import mongoose from "mongoose";

let cachedPromise = null;

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) return;

    if (!cachedPromise) {
        cachedPromise = mongoose.connect(process.env.MONGODB_URI, {
            dbName: "hotel-booking",
            serverSelectionTimeoutMS: 10000
        }).then((m) => {
            console.log("Database connected!");
            return m;
        }).catch((error) => {
            cachedPromise = null;
            console.log("Database connection error:", error.message);
            throw error;
        });
    }

    await cachedPromise;
};

export default connectDB;