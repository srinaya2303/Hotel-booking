
import Hotel from "../models/Hotel.js";
import Room from "../models/Room.js";
import cloudinary from "cloudinary";
import fs from "fs";

// API to create a new room
export const createRoom = async (req, res) => {
    try {
        const { roomType, pricePerNight, amenities } = req.body;

        // Check logged-in user
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated"
            });
        }

        // Find hotel using Clerk user ID
        const hotel = await Hotel.findOne({
            owner: req.user._id
        });

        if (!hotel) {
            return res.status(404).json({
                success: false,
                message: "No Hotel found. Please register your hotel first."
            });
        }

        // Validate room details
        if (!roomType || !pricePerNight || !amenities || !req.files?.length) {
            return res.json({
                success: false,
                message: "Please fill in all the details"
            });
        }

        // Upload images to Cloudinary (with base64 fallback if Cloudinary fails)
        const images = await Promise.all(
            req.files.map(async (file) => {
                try {
                    const result = await cloudinary.v2.uploader.upload(file.path);
                    return result.secure_url;
                } catch (uploadErr) {
                    console.log("Cloudinary upload failed, using base64 fallback:", uploadErr.message);
                    const fileData = fs.readFileSync(file.path);
                    return `data:${file.mimetype};base64,${fileData.toString("base64")}`;
                }
            })
        );

        // Create room
        await Room.create({
            hotel: hotel._id,
            roomType,
            pricePerNight: Number(pricePerNight),
            amenities: JSON.parse(amenities),
            images
        });

        return res.json({
            success: true,
            message: "Room created successfully"
        });

    } catch (error) {
        console.log("Create Room Error:", error.message);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// API to get all available rooms
export const getRooms = async (req, res) => {
    try {
        const rooms = await Room.find({
            isAvailable: true
        })
        .populate({
            path: "hotel",
            populate: {
                path: "owner",
                select: "image"
            }
        })
        .sort({ createdAt: -1 });

        return res.json({
            success: true,
            rooms: rooms.filter((room) => room.hotel)
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// API to get rooms belonging to logged-in hotel owner
export const getOwnerRooms = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated"
            });
        }

        const hotelData = await Hotel.findOne({
            owner: req.user._id
        });

        if (!hotelData) {
            return res.status(404).json({
                success: false,
                message: "No Hotel found. Please register your hotel first."
            });
        }

        const rooms = await Room.find({
            hotel: hotelData._id
        })
        .populate("hotel")
        .sort({ createdAt: -1 });

        return res.json({
            success: true,
            rooms: rooms.filter((room) => room.hotel)
        });

    } catch (error) {
        console.log("Get Owner Rooms Error:", error.message);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// API to toggle room availability
export const toggleRoomAvailability = async (req, res) => {
    try {
        const { roomId } = req.body;

        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated"
            });
        }

        const hotel = await Hotel.findOne({
            owner: req.user._id
        });

        if (!hotel) {
            return res.status(404).json({
                success: false,
                message: "Hotel not found"
            });
        }

        const roomData = await Room.findOne({
            _id: roomId,
            hotel: hotel._id
        });

        if (!roomData) {
            return res.status(404).json({
                success: false,
                message: "Room not found"
            });
        }

        roomData.isAvailable = !roomData.isAvailable;

        await roomData.save();

        return res.json({
            success: true,
            message: "Room availability updated"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
