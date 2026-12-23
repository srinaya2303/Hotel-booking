import Booking from "../models/Booking.js";
import Room from "../models/Room.js";
import Hotel from "../models/Hotel.js";
import transporter from "../configs/nodemailer.js";
import stripe from "stripe";
// Check room availability
const checkAvailability = async ({
    checkInDate,
    checkOutDate,
    room
}) => {
    const bookings = await Booking.find({
        room,
        checkInDate: { $lt: checkOutDate },
        checkOutDate: { $gt: checkInDate },
        status: { $ne: "cancelled" }
    });

    return bookings.length === 0;
};


// Check availability API
export const checkAvailabilityAPI = async (req, res) => {
    try {
        const { room, checkInDate, checkOutDate } = req.body;

        if (!room || !checkInDate || !checkOutDate) {
            return res.status(400).json({
                success: false,
                message: "Please provide all details"
            });
        }

        const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);

        if (
            Number.isNaN(checkIn.getTime()) ||
            Number.isNaN(checkOut.getTime()) ||
            checkOut <= checkIn
        ) {
            return res.status(400).json({
                success: false,
                message: "Check-In Date should be less than Check-Out Date"
            });
        }

        const roomData = await Room.findById(room).populate("hotel");

        if (roomData && !roomData.isAvailable) {
            return res.json({
                success: true,
                isAvailable: false
            });
        }

        const isAvailable = await checkAvailability({
            checkInDate: checkIn,
            checkOutDate: checkOut,
            room
        });

        return res.json({
            success: true,
            isAvailable
        });

    } catch (error) {
        console.log("Check Availability Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Create new booking
export const createBooking = async (req, res) => {
    try {
        const { room, checkInDate, checkOutDate, guests, paymentMethod } = req.body;

        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated"
            });
        }

        if (!room || !checkInDate || !checkOutDate || !guests) {
            return res.status(400).json({
                success: false,
                message: "Please provide all booking details"
            });
        }

        const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);

        if (
            Number.isNaN(checkIn.getTime()) ||
            Number.isNaN(checkOut.getTime()) ||
            checkOut <= checkIn
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid check-in or check-out date"
            });
        }

        const roomData = await Room.findById(room).populate("hotel");

        if (roomData && !roomData.isAvailable) {
            return res.status(400).json({
                success: false,
                message: "Room is not available"
            });
        }

        const isAvailable = await checkAvailability({
            checkInDate: checkIn,
            checkOutDate: checkOut,
            room
        });

        if (!isAvailable) {
            return res.status(400).json({
                success: false,
                message: "Room is not available for these dates"
            });
        }

        const nights = Math.ceil(
            (checkOut.getTime() - checkIn.getTime()) /
            (1000 * 60 * 60 * 24)
        );

        const pricePerNight = roomData ? roomData.pricePerNight : (Number(req.body.pricePerNight) || 299);
        const totalPrice = pricePerNight * nights;
        const fallbackHotel = !roomData ? await Hotel.findOne() : null;
        const hotelId = roomData ? roomData.hotel._id || roomData.hotel : (fallbackHotel?._id || room);
        const hotelName = roomData?.hotel?.name || req.body.hotelName || "Urbanza Suites";
        const hotelAddress = roomData?.hotel?.address || req.body.hotelAddress || "Main Road 123 Street, 23 Colony";

        const booking = await Booking.create({
            user: req.user._id,
            room: roomData ? roomData._id : room,
            hotel: hotelId,
            guests: Number(guests),
            checkInDate: checkIn,
            checkOutDate: checkOut,
            totalPrice,
            paymentMethod: paymentMethod || "Pay At Hotel"


        });
       const mailOptions = {
    from: process.env.SENDER_EMAIL,
    to: req.user.email,
    subject: 'Hotel Booking Details',
    html: `
        <h2>Your Booking Details</h2>
        <p>Dear ${req.user.username},</p>
        <p>Thank you for your booking! Here are your details:</p>
        <ul>
            <li><strong>Booking ID:</strong> ${booking._id}</li>
            <li><strong>Hotel Name:</strong> ${hotelName}</li>
            <li><strong>Location:</strong> ${hotelAddress}</li>
            <li><strong>Date:</strong> ${booking.checkInDate.toDateString()}</li>
            <li><strong>Booking Amount:</strong> ${process.env.CURRENCY || '$'} ${booking.totalPrice} /night</li>
        </ul>
    <p>We look forward to welcomong you!</p>
    <p>If you need to make any changes ,feel free to contact us.</p>

    `
};
        try {
            await transporter.sendMail(mailOptions);
            console.log("Booking confirmation email sent to:", req.user.email);
        } catch (emailError) {
            console.error("Booking confirmation email error:", emailError);
        }
        return res.status(201).json({
            success: true,
            message: "Booking created successfully",
            booking
        });

    } catch (error) {
        console.log("Create Booking Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get hotel owner bookings - Dashboard API
export const getHotelBookings = async (req, res) => {
    try {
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
                message: "No Hotel found for this owner"
            });
        }

        const bookings = await Booking.find({
            hotel: hotel._id
        })
            .populate("user", "username email image")
            .populate("room", "roomType pricePerNight")
            .sort({ createdAt: -1 });

        const totalBookings = bookings.length;

        const totalRevenue = bookings.reduce(
            (total, booking) => total + booking.totalPrice,
            0
        );

        return res.status(200).json({
            success: true,
            dashboardData: {
                totalBookings,
                totalRevenue,
                bookings
            }
        });

    } catch (error) {
        console.log("Get Hotel Bookings Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get logged-in user's bookings
export const getUserBookings = async (req, res) => {
    try {
        const user = req.user._id;

        const bookings = await Booking.find({ user })
            .populate("room")
            .populate("hotel")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            bookings
        });

    } catch (error) {
        console.log("Get User Bookings Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
export const stripePayment = async (req, res) => {
  try {
    const { bookingId } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.json({ success: false, message: "Booking not found" });
    }

    const roomData = await Room.findById(booking.room).populate('hotel');
    const totalPrice = booking.totalPrice;
    const origin = req.headers.origin || "http://localhost:5173";

    const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY);

    const line_items = [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: roomData?.hotel?.name || "Hotel Booking",
          },
          unit_amount: Math.round(totalPrice * 100),
        },
        quantity: 1,
      },
    ];

    // Create Checkout Session
    const session = await stripeInstance.checkout.sessions.create({
      line_items,
      mode: "payment",
      success_url: `${origin}/loader/my-bookings?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/my-bookings`,
      metadata: {
        bookingId,
      },
    });

    res.json({ success: true, url: session.url });

  } catch (error) {
    console.error("Stripe Payment Error:", error);
    res.json({ success: false, message: error.message || "Payment Failed" });
  }
};

// Verify Stripe payment after checkout redirect
export const verifyStripePayment = async (req, res) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) {
      return res.status(400).json({ success: false, message: "Session ID is required" });
    }

    const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripeInstance.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === "paid" && session.metadata?.bookingId) {
      await Booking.findByIdAndUpdate(session.metadata.bookingId, {
        isPaid: true,
        paymentMethod: "Stripe",
      });
      return res.json({ success: true, message: "Payment verified successfully" });
    }

    return res.json({ success: false, message: "Payment not completed yet" });
  } catch (error) {
    console.error("Verify Stripe Payment Error:", error);
    return res.status(500).json({ success: false, message: error.message || "Payment verification failed" });
  }
};