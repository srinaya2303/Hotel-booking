
import User from "../models/User.js";
import { Webhook } from "svix";

const clerkWebhooks = async (req, res) => {
    try {
        // 1. Check webhook secret
        const secret = process.env.CLERK_WEBHOOK_SECRET;

        if (!secret) {
            console.error("CLERK_WEBHOOK_SECRET is missing");

            return res.status(500).json({
                success: false,
                message: "Webhook secret is missing"
            });
        }

        // 2. Get Svix headers
        const svixId = req.headers["svix-id"];
        const svixTimestamp = req.headers["svix-timestamp"];
        const svixSignature = req.headers["svix-signature"];

        if (!svixId || !svixTimestamp || !svixSignature) {
            return res.status(400).json({
                success: false,
                message: "Missing Svix headers"
            });
        }

        // 3. Get raw request body
        const payload = Buffer.isBuffer(req.body)
            ? req.body.toString("utf8")
            : typeof req.body === "string"
                ? req.body
                : null;

        if (!payload) {
            return res.status(400).json({
                success: false,
                message: "Invalid webhook body. Raw body required."
            });
        }

        // 4. Verify webhook signature
        const whook = new Webhook(secret);

        let evt;

        try {
            evt = whook.verify(payload, {
                "svix-id": svixId,
                "svix-timestamp": svixTimestamp,
                "svix-signature": svixSignature
            });
        } catch (error) {
            console.error("Webhook verification failed:", error.message);

            return res.status(400).json({
                success: false,
                message: "Invalid webhook signature"
            });
        }

        const { type, data } = evt;

        if (!data?.id) {
            return res.status(400).json({
                success: false,
                message: "Invalid Clerk user data"
            });
        }

        console.log("WEBHOOK EVENT:", type);
        console.log("CLERK USER ID:", data.id);

        // 5. Extract email
        const emailAddresses = Array.isArray(data.email_addresses)
            ? data.email_addresses
            : [];

        const primaryEmail = emailAddresses.find(
            item => item?.id === data.primary_email_address_id
        );

        const email =
            primaryEmail?.email_address ||
            emailAddresses.find(item => item?.email_address)?.email_address ||
            "";

        // 6. Prepare user details
        const userData = {
            username:
                [data.first_name, data.last_name]
                    .filter(Boolean)
                    .join(" ") || "User",

            image: data.image_url || ""
        };

        // 7. Handle CRUD events
        switch (type) {

            // CREATE USER
            case "user.created": {

                if (!email) {
                    return res.status(400).json({
                        success: false,
                        message: "Email address not found"
                    });
                }

                const newUser = await User.findByIdAndUpdate(
                    data.id,
                    {
                        $set: {
                            ...userData,
                            email
                        },
                        $setOnInsert: {
                            _id: data.id,
                            role: "user",
                            recentSearchedCities: []
                        }
                    },
                    {
                        upsert: true,
                        new: true,
                        runValidators: true
                    }
                );

                console.log("USER CREATED:", newUser._id);
                break;
            }

            // UPDATE USER
            case "user.updated": {

                const updateData = {
                    ...userData
                };

                if (email) {
                    updateData.email = email;
                }

                const updatedUser = await User.findByIdAndUpdate(
                    data.id,
                    {
                        $set: updateData
                    },
                    {
                        new: true,
                        runValidators: true
                    }
                );

                if (!updatedUser) {
                    console.log("User not found for update:", data.id);
                } else {
                    console.log("USER UPDATED:", updatedUser._id);
                }

                break;
            }

            // DELETE USER
            case "user.deleted": {

                const deletedUser = await User.findByIdAndDelete(data.id);

                console.log(
                    deletedUser
                        ? "USER DELETED: " + data.id
                        : "USER NOT FOUND: " + data.id
                );

                break;
            }

            default: {
                console.log("Unhandled event:", type);
                break;
            }
        }

        return res.status(200).json({
            success: true,
            message: "Webhook processed successfully"
        });

    } catch (error) {
        console.error("Clerk Webhook Error:", error);

        return res.status(500).json({
            success: false,
            message: "Webhook processing failed"
        });
    }
};

export default clerkWebhooks;
