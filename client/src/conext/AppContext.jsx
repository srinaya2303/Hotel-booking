import axios from "axios";
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState
} from "react";
import { useNavigate } from "react-router-dom";
import { useUser, useAuth } from "@clerk/react";
import { toast } from "react-hot-toast";

axios.defaults.baseURL = (
    import.meta.env.VITE_BACKEND_URL || "http://localhost:3000"
).trim();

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
    const [isUserDataLoaded, setIsUserDataLoaded] = useState(false);

    const [showHotelReg, setShowHotelReg] = useState(false);
    const [searchedCities, setSearchedCities] = useState([]);
    const [rooms, setRooms] = useState([]);

    // Fetch all available rooms for Home, AllRooms, and RoomDetails
    const fetchRooms = useCallback(async () => {
        try {
            const { data } = await axios.get("/api/rooms");

            if (data.success) {
                setRooms(data.rooms || []);
            } else {
                toast.error(data.message || "Failed to load rooms");
            }
        } catch (error) {
            console.log(
                "Fetch rooms error:",
                error.response?.data || error.message
            );
        }
    }, []);

    // Fetch logged-in user data
    const fetchUser = useCallback(async () => {
        try {
            const token = await getToken();

            if (!token) {
                setIsOwner(false);
                return;
            }

            const { data } = await axios.get("/api/user", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (data.success) {
                setIsOwner(data.role === "hotelOwner");
                setSearchedCities(data.recentSearchedCities || []);
            } else {
                setIsOwner(false);
            }

        } catch (error) {
            console.log(
                "Fetch user error:",
                error.response?.data || error.message
            );

            setIsOwner(false);

            if (error.response?.status !== 404) {
                toast.error(
                    error.response?.data?.message || error.message
                );
            }
        } finally {
            setIsUserDataLoaded(true);
        }
    }, [getToken]);

    // Load rooms on initial mount
    useEffect(() => {
        fetchRooms();
    }, [fetchRooms]);

    // Check authentication
    useEffect(() => {
        if (!userLoaded || !authLoaded) {
            return;
        }

        if (isSignedIn && user) {
            setIsUserDataLoaded(false);
            fetchUser();
        } else {
            setIsOwner(false);
            setSearchedCities([]);
            setIsUserDataLoaded(true);
        }
    }, [userLoaded, authLoaded, isSignedIn, user, fetchUser]);

    // Context values
    const value = {
        currency,
        navigate,
        user,
        getToken,

        isOwner,
        setIsOwner,
        isUserDataLoaded,

        axios,

        showHotelReg,
        setShowHotelReg,

        searchedCities,
        setSearchedCities,

        rooms,
        setRooms,
        fetchRooms
    };

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
};

// Custom hook
export const useAppContext = () => useContext(AppContext);
