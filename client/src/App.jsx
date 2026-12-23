
import React from "react";
import Navbar from './components/Navbar';
import { useLocation, Routes, Route, Navigate } from "react-router-dom";

import Home from './pages/Home';
import Footer from "./components/Footer";
import AllRooms from './pages/AllRooms';
import RoomDetails from './pages/RoomDetails';
import MyBookings from "./pages/MyBookings";
import HotelReg from "./components/HotelReg";
import Loader from "./components/Loader";

import Layout from "./pages/hotelOwner/Layout";
import AddRoom from "./pages/hotelOwner/AddRoom";
import ListRoom from "./pages/hotelOwner/ListRoom";
import Dashboard from "./pages/hotelOwner/Dashboard";

import { Toaster } from 'react-hot-toast';
import { useAppContext } from "./conext/AppContext";

const App = () => {

    const location = useLocation();

    const {
        showHotelReg,
        isOwner,
        isUserDataLoaded,
        user
    } = useAppContext();

    const isOwnerPath = location.pathname.startsWith("/owner");

    return (
        <div>
            <Toaster />

            {!isOwnerPath && <Navbar />}

            {showHotelReg && <HotelReg />}

            <div className='min-h-[70vh]'>

                <Routes>

                    <Route path='/' element={<Home />} />

                    <Route path='/rooms' element={<AllRooms />} />

                    <Route path='/rooms/:id' element={<RoomDetails />} />

                    <Route path='/my-bookings' element={<MyBookings />} />
                      <Route path='/loader/:nextUrl' element={<Loader />} />


                    <Route
                        path='/owner'
                        element={
                            !isUserDataLoaded && user
                                ? <div className="pt-32 text-center">Loading Dashboard...</div>
                                : isOwner
                                    ? <Layout />
                                    : <Navigate to="/" replace />
                        }
                    >
                        <Route index element={<Dashboard />} />
                        <Route path="add-room" element={<AddRoom />} />
                        <Route path="list-room" element={<ListRoom />} />
                    </Route>

                </Routes>

            </div>

            <Footer />
        </div>
    );
};

export default App;
