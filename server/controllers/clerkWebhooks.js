
import User from "../models/User.js";
import { Webhook } from "svix";

const clerkWebhooks = async (req, res) => {
    try {
        // Check webhook secret
        if (!process.env.CLERK_WEBHOOK_SECRET) {
            throw new Error("CLERK_WEBHOOK_SECRET is missing");
        }

        // Create webhook instance
        const whook = new Webhook(process.env.CLERK_WEBHOOK_SECRET);

        // Get Svix headers
        const headers = {
            "svix-id": req.headers["svix-id"],
            "svix-timestamp": req.headers["svix-timestamp"],
            "svix-signature": req.headers["svix-signature"],
        };

        // Verify webhook payload
        const payload = req.body.toString("utf8");
whook.verify(payload, headers);
const evt = JSON.parse(payload);

const { type, data } = evt;

        console.log("WEBHOOK EVENT TYPE:", type);
        console.log("WEBHOOK USER ID:", data?.id);
        console.log(
            "WEBHOOK EMAIL DATA:",
            JSON.stringify(data?.email_addresses)
        );

        // Validate user data
        if (!data || !data.id) {
            return res.status(400).json({
                success: false,
                message: "Invalid webhook data",
            });
        }

        // Safely get email addresses
        const emailAddresses = Array.isArray(data.email_addresses)
            ? data.email_addresses
            : [];

        const primaryEmail = emailAddresses.find(
            (item) => item?.id === data.primary_email_address_id
        );

        const email =
            primaryEmail?.email_address ||
            emailAddresses.find(
                (item) => item?.email_address
            )?.email_address ||
            "";

        // User details
        const userData = {
            username:
                [data.first_name, data.last_name]
                    .filter(Boolean)
                    .join(" ") || "User",

            image: data.image_url || "",
        };

        // Handle webhook events
        switch (type) {

            case "user.created": {

                if (!email) {
                    return res.status(400).json({
                        success: false,
                        message: "Email address not found in Clerk data",
                    });
                }

                const savedUser = await User.findByIdAndUpdate(
                    data.id,
                    {
                        $set: {
                            ...userData,
                            email: email,
                        },
                        $setOnInsert: {
                            _id: data.id,
                            role: "user",
                            recentSearchedCities: [],
                        },
                    },
                    {
                        upsert: true,
                        new: true,
                        runValidators: true,
                    }
                );

                console.log("USER SAVED:", savedUser);

                break;
            }

            case "user.updated": {

                const updatedUser = await User.findByIdAndUpdate(
                    data.id,
                    {
                        $set: {
                            ...userData,
                            ...(email ? { email: email } : {}),
                        },
                    },
                    {
                        new: true,
                        runValidators: true,
                    }
                );

                console.log("USER UPDATED:", updatedUser);

                break;
            }

            case "user.deleted": {

                await User.findByIdAndDelete(data.id);

                console.log("USER DELETED:", data.id);

                break;
            }

            default: {
                console.log("Unhandled webhook event:", type);
                break;
            }
        }

        return res.status(200).json({
            success: true,
            message: "Webhook Received",
        });

    } catch (error) {

        console.log("Clerk Webhook Error:", error);

        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

export default clerkWebhooks;
