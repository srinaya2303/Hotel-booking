// GET /api/user/

export const getUserData = async (req, res) => {
    try {
        const role = req.user.role;
        const recentSearchedCities = req.user.recentSearchedCities;

        res.json({
            success: true,
            role,
            recentSearchedCities
        });
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        });
    }
};

// Store User Recent Searched Cities
export const storeRecentSearchedCities = async (req, res) => {
    try {
        const rawCity =
            req.body.recentSearchedCity || req.body.recentSearchCity;

        if (!rawCity || typeof rawCity !== "string" || !rawCity.trim()) {
            return res.status(400).json({
                success: false,
                message: "City is required"
            });
        }

        const city = rawCity.trim();
        const user = req.user;

        const updated = [
            city,
            ...(user.recentSearchedCities || []).filter(
                (item) => item && item.toLowerCase() !== city.toLowerCase()
            )
        ].slice(0, 3);

        user.recentSearchedCities = updated;
        await user.save();

        res.json({ success: true, message: "City added" });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
