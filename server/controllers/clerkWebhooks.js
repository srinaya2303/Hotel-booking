
import User from "../models/User.js";
import { Webhook } from "svix";

const clerkWebhooks = async (req, res) => {
    try {
        // Create Svix instance using Clerk webhook secret
        const whook = new Webhook(process.env.CLERK_WEBHOOK_SECRET);

        // Get webhook headers
        const headers = {
            "svix-id": req.headers["svix-id"],
            "svix-timestamp": req.headers["svix-timestamp"],
            "svix-signature": req.headers["svix-signature"],
        };

        // Verify original raw request body
        const payload = req.body.toString("utf8");
        const evt = whook.verify(payload, headers);

        // Get event type and data
        const { type, data } = evt;

        // Get email safely
        const email = data.email_addresses?.[0]?.email_address;

        // Prepare user details
        const userData = {
            _id: data.id,
            email: email || "",
            username: [data.first_name, data.last_name]
                .filter(Boolean)
                .join(" "),
            image: data.image_url || "",
        };

        // Handle different Clerk events
        switch (type) {

            case "user.created": {
                if (!email) {
                    return res.status(400).json({
                        success: false,
                        message: "Email address not found",
                    });
                }

                await User.create(userData);
                break;
            }

            case "user.updated": {
                await User.findByIdAndUpdate(data.id, userData);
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
        console.log("Clerk Webhook Error:", error.message);

        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

export default clerkWebhooks;
