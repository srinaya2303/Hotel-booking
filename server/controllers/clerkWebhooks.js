
import User from "../models/User.js";
import { Webhook } from "svix";

const clerkWebhooks = async (req, res) => {
    try {
        // Check webhook secret
        if (!process.env.CLERK_WEBHOOK_SECRET) {
            throw new Error("CLERK_WEBHOOK_SECRET is missing");
        }

        // Create Svix instance
        const whook = new Webhook(
            process.env.CLERK_WEBHOOK_SECRET
        );

        // Get webhook headers
        const headers = {
            "svix-id": req.headers["svix-id"],
            "svix-timestamp": req.headers["svix-timestamp"],
            "svix-signature": req.headers["svix-signature"],
        };

        // Verify raw request body
        const payload = req.body.toString("utf8");
        const evt = whook.verify(payload, headers);

        // Get event type and data
        const { type, data } = evt;

        // Check data
        if (!data || !data.id) {
            return res.status(400).json({
                success: false,
                message: "Invalid webhook data",
            });
        }

        // Get email safely
        const email = data.email_addresses?.find(
            (item) => item.email_address
        )?.email_address || "";

        // Prepare user details
        const userData = {
            _id: data.id,
            email: email,
            username: [data.first_name, data.last_name]
                .filter(Boolean)
                .join(" ") || "User",
            image: data.image_url || "",
        };

        // Handle Clerk events
        switch (type) {

            case "user.created": {
                await User.findByIdAndUpdate(
                    data.id,
                    { $set: userData },
                    { upsert: true, new: true, runValidators: true }
                );
                break;
            }

            case "user.updated": {
                await User.findByIdAndUpdate(
                    data.id,
                    { $set: userData },
                    { new: true, runValidators: true }
                );
                break;
            }

            case "user.deleted": {
                await User.findByIdAndDelete(data.id);
                break;
            }

            default:
                break;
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
