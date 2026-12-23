
import User from "../models/User.js";
import { clerkClient, getAuth } from "@clerk/express";

export const protect = async (req, res, next) => {
    try {
        const { userId } = getAuth(req);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Not authenticated"
            });
        }

        let user = await User.findById(userId);

        if (!user) {
            const clerkUser = await clerkClient.users.getUser(userId);
            const email = clerkUser.emailAddresses?.[0]?.emailAddress || "";
            const username =
                `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim() ||
                clerkUser.username ||
                email.split("@")[0] ||
                "User";

            user = await User.create({
                _id: userId,
                email,
                username,
                image: clerkUser.imageUrl || ""
            });
        }

        req.user = user;
        next();

    } catch (error) {
        console.log("Auth error:", error.message);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
