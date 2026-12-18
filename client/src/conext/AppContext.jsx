
import axios from "axios";
import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";
import { useNavigate } from "react-router-dom";
import { useUser, useAuth } from "@clerk/react";
import { toast } from "react-hot-toast";

axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL;

const AppContext = createContext();

export const AppProvider = ({ children }) => {

    const currency = import.meta.env.VITE_CURRENCY || "$";
    const navigate = useNavigate();

    const { user, isLoaded: userLoaded } = useUser();
    const {
        getToken,
        isLoaded: authLoaded,
        isSignedIn
    } = useAuth();

    const [isOwner, setIsOwner] = useState(false);
    const [showHotelReg, setShowHotelReg] = useState(false);
    const [searchedCities, setSearchedCities] = useState([]);

    // Fetch user data
    const fetchUser = async () => {
        try {
            const token = await getToken();

            const { data } = await axios.get("/api/user", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            // Check user data
            console.log("USER DATA:", data);
            console.log("USER ROLE:", data.role);

            if (data.success) {
                setIsOwner(data.role === "hotelOwner");
                setSearchedCities(data.recentSearchedCities || []);
            }

        } catch (error) {
            console.log(
                "Fetch user error:",
                error.response?.data || error.message
            );

            toast.error(
                error.response?.data?.message || error.message
            );
        }
    };

    // Check authentication before fetching user
    useEffect(() => {
        if (userLoaded && authLoaded && isSignedIn) {
            fetchUser();
        }
    }, [userLoaded, authLoaded, isSignedIn, user]);

    const value = {
        currency,
        navigate,
        user,
        getToken,
        isOwner,
        setIsOwner,
        axios,
        showHotelReg,
        setShowHotelReg,
        searchedCities,
        setSearchedCities
    };

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
};

// Custom hook
export const useAppContext = () => useContext(AppContext);
