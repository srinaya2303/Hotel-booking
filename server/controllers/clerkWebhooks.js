
import User from "../models/User.js";
import { Webhook } from "svix";

const clerkWebhooks = async (req, res) => {
    try {
        if (!process.env.CLERK_WEBHOOK_SECRET) {
            throw new Error("CLERK_WEBHOOK_SECRET is missing");
        }

        const whook = new Webhook(process.env.CLERK_WEBHOOK_SECRET);

        const headers = {
            "svix-id": req.headers["svix-id"],
            "svix-timestamp": req.headers["svix-timestamp"],
            "svix-signature": req.headers["svix-signature"],
        };

        const payload = req.body.toString("utf8");
        const evt = whook.verify(payload, headers);

        const { type, data } = evt;

        // Debug logs
        console.log("WEBHOOK EVENT TYPE:", type);
        console.log(
            "WEBHOOK EMAIL DATA:",
            JSON.stringify(data?.email_addresses)
        );
        console.log("WEBHOOK USER ID:", data?.id);

        if (!data || !data.id) {
            return res.status(400).json({
                success: false,
                message: "Invalid webhook data",
            });
        }

        // Get primary email safely
        const email =
            data.email_addresses?.find(
                (item) => item?.id === data.primary_email_address_id
            )?.email_address ||
            data.email_addresses?.find(
                (item) => item?.email_address
            )?.email_address ||
            "";

        const userData = {
            username:
                [data.first_name, data.last_name]
                    .filter(Boolean)
                    .join(" ") || "User",
            image: data.image_url || "",
        };

        if (email) {
            userData.email = email;
        }

        switch (type) {
            case "user.created": {
                if (!email) {
                    return res.status(400).json({
                        success: false,
                        message: "Email not found in Clerk user data",
                    });
                }

                await User.findByIdAndUpdate(
                    data.id,
                    {
                        $set: {
                            ...userData,
                            email,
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

                break;
            }

            case "user.updated": {
                await User.findByIdAndUpdate(
                    data.id,
                    { $set: userData },
                    {
                        new: true,
                        runValidators: true,
                    }
                );

                break;
            }

            case "user.deleted": {
                await User.findByIdAndDelete(data.id);
                break;
            }

            default: {
                console.log("Unhandled Clerk event:", type);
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
