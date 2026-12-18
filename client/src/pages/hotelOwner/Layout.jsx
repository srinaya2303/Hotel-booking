
import React, { useEffect } from 'react';
import Navbar from '../../components/Navbar';
import { Outlet } from 'react-router-dom';
import Sidebar from '../../components/hotelOwner/Sidebar';
import { useAppContext } from '../../conext/AppContext.jsx';

const Layout = () => {

    const { isOwner, navigate } = useAppContext();

    useEffect(() => {
        if (!isOwner) {
            navigate('/');
        }
    }, [isOwner, navigate]);

    // Only the owner can access the dashboard

    return (
        <div className='min-h-screen flex flex-col'>

            <Navbar />

            <div className='flex flex-1 pt-24'>

                <Sidebar />

                <div className='flex-1 min-w-0 p-4 md:px-10 md:py-8 overflow-y-auto'>
                    <Outlet />
                </div>

            </div>

        </div>
    );
};

export default Layout;
