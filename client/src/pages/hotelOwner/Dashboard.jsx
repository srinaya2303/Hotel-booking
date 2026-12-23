
import React, { useEffect, useState } from 'react';
import Title from '../../components/Title';
import { assets } from '../../assets/assets';
import { useAppContext } from '../../conext/AppContext';

const Dashboard = () => {

    const { axios, getToken } = useAppContext();

    const [dashboardData, setDashboardData] = useState({
        totalBookings: 0,
        totalRevenue: 0,
        bookings: []
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError('');

            const token = await getToken();

            const { data } = await axios.get('/api/bookings/hotel', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (data.success) {
                setDashboardData(data.dashboardData);
            } else {
                setError(data.message || 'Unable to load bookings');
            }

        } catch (error) {
            console.log('Dashboard Error:', error.response?.data || error.message);

            setError(
                error.response?.data?.message || 'Failed to load dashboard'
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    return (
        <div className="pt-9">

            <Title
                align="left"
                font="outfit"
                title="Dashboard"
                subTitle="Monitor your room listings, track bookings and analyze revenue—all in one place. Stay updated with real-time insights to ensure smooth operations."
            />

            {/* Dashboard Cards */}
            <div className="flex gap-4 my-8 flex-wrap">

                {/* Total Bookings */}
                <div className="bg-primary/3 border border-primary/10 rounded flex p-4 pr-8">

                    <img
                        src={assets.totalBookingIcon}
                        alt="Total Bookings"
                        className="max-sm:hidden h-10"
                    />

                    <div className="flex flex-col sm:ml-4 font-medium">

                        <p className="text-blue-500 text-lg">
                            Total Bookings
                        </p>

                        <p className="text-neutral-400 text-base">
                            {loading ? '...' : dashboardData.totalBookings}
                        </p>

                    </div>
                </div>

                {/* Total Revenue */}
                <div className="bg-primary/3 border border-primary/10 rounded flex p-4 pr-8">

                    <img
                        src={assets.totalRevenueIcon}
                        alt="Total Revenue"
                        className="max-sm:hidden h-10"
                    />

                    <div className="flex flex-col sm:ml-4 font-medium">

                        <p className="text-blue-500 text-lg">
                            Total Revenue
                        </p>

                        <p className="text-neutral-400 text-base">
                            {loading ? '...' : `$ ${dashboardData.totalRevenue}`}
                        </p>

                    </div>
                </div>

            </div>

            {/* Recent Bookings */}
            <div className="w-full max-w-3xl text-left border border-gray-300 rounded-lg max-h-80 overflow-y-auto">

                <table className="w-full">

                    <thead className="bg-gray-50 sticky top-0">
                        <tr>

                            <th className="py-3 px-4 text-gray-800 font-medium">
                                User Name
                            </th>

                            <th className="py-3 px-4 text-gray-800 font-medium max-sm:hidden">
                                Room Name
                            </th>

                            <th className="py-3 px-4 text-gray-800 font-medium text-center">
                                Total Amount
                            </th>

                            <th className="py-3 px-4 text-gray-800 font-medium text-center">
                                Payment Status
                            </th>

                        </tr>
                    </thead>

                    <tbody className="text-sm">

                        {loading ? (

                            <tr>
                                <td colSpan="4" className="py-6 text-center text-gray-500">
                                    Loading bookings...
                                </td>
                            </tr>

                        ) : error ? (

                            <tr>
                                <td colSpan="4" className="py-6 text-center text-red-500">
                                    {error}
                                </td>
                            </tr>

                        ) : dashboardData.bookings.length === 0 ? (

                            <tr>
                                <td colSpan="4" className="py-6 text-center text-gray-500">
                                    No bookings available yet.
                                </td>
                            </tr>

                        ) : (

                            dashboardData.bookings.map((item) => (

                                <tr key={item._id}>

                                    <td className="py-3 px-4 text-gray-700 border-t border-gray-300">
                                        {item.user?.username || 'Unknown User'}
                                    </td>

                                    <td className="py-3 px-4 text-gray-700 border-t border-gray-300 max-sm:hidden">
                                        {item.room?.roomType || 'Unknown Room'}
                                    </td>

                                    <td className="py-3 px-4 text-gray-700 border-t border-gray-300 text-center">
                                        $ {item.totalPrice}
                                    </td>

                                    <td className="py-3 px-4 border-t border-gray-300 text-center">

                                        <span
                                            className={`py-1 px-3 text-xs rounded-full ${
                                                item.isPaid
                                                    ? 'bg-green-200 text-green-600'
                                                    : 'bg-amber-200 text-yellow-600'
                                            }`}
                                        >
                                            {item.isPaid ? 'Completed' : 'Pending'}
                                        </span>

                                    </td>

                                </tr>

                            ))

                        )}

                    </tbody>

                </table>
            </div>

        </div>
    );
};

export default Dashboard;
