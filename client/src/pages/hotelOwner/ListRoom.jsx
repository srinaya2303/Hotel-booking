
import React, { useState, useEffect } from 'react';
import Title from '../../components/Title';
import { useAppContext } from '../../conext/AppContext';
import { toast } from 'react-hot-toast';

const ListRoom = () => {

    const [rooms, setRooms] = useState([]);

    const { axios, getToken, user, fetchRooms: fetchAllRooms } = useAppContext();

    // Fetch rooms of hotel owner
    const fetchRooms = async () => {
        try {
            const { data } = await axios.get('/api/rooms/owner', {
                headers: {
                    Authorization: `Bearer ${await getToken()}`
                }
            });

            if (data.success) {
                setRooms(data.rooms || []);
            } else {
                toast.error(data.message);
            }

        } catch (error) {
            console.log("Fetch rooms error:", error);
            toast.error(error.response?.data?.message || error.message);
        }
    };

    // Toggle room availability
    const toggleAvailability = async (roomId) => {
        try {
            const { data } = await axios.post(
                '/api/rooms/toggle-availability',
                { roomId },
                {
                    headers: {
                        Authorization: `Bearer ${await getToken()}`
                    }
                }
            );

            if (data.success) {
                toast.success(data.message);
                fetchRooms();
                fetchAllRooms();
            } else {
                toast.error(data.message);
            }

        } catch (error) {
            console.log("Toggle error:", error);
            toast.error(error.response?.data?.message || error.message);
        }
    };

    // Load rooms when user is available
    useEffect(() => {
        if (user) {
            fetchRooms();
        }
    }, [user]);

    return (
        <div className='flex-1'>

            <Title
                align='left'
                font='outfit'
                title='Room Listings'
                subTitle='View, edit, or manage all listed rooms. Keep the information up-to-date to provide the best experience for users.'
            />

            <p className='text-gray-500 mt-8'>
                All Rooms
            </p>

            <div className='w-full max-w-3xl text-left border border-gray-300 rounded-lg max-h-80 overflow-y-scroll mt-3'>

                <table className='w-full'>

                    <thead className='bg-gray-50'>
                        <tr>
                            <th className='py-3 px-4 text-gray-800 font-medium'>
                                Name
                            </th>

                            <th className='py-3 px-4 text-gray-800 font-medium max-sm:hidden'>
                                Facility
                            </th>

                            <th className='py-3 px-4 text-gray-800 font-medium'>
                                Price / night
                            </th>

                            <th className='py-3 px-4 text-gray-800 font-medium text-center'>
                                Actions
                            </th>
                        </tr>
                    </thead>

                    <tbody className='text-sm'>

                        {rooms.length > 0 ? (
                            rooms.map((room, index) => (

                                <tr key={room._id || index}>

                                    <td className='py-3 px-4 text-gray-700 border-t border-gray-300'>
                                        {room.roomType}
                                    </td>

                                    <td className='py-3 px-4 text-gray-600 border-t border-gray-300 max-sm:hidden'>
                                        {Array.isArray(room.amenities)
                                            ? room.amenities.join(', ')
                                            : ''}
                                    </td>

                                    <td className='py-3 px-4 text-gray-700 border-t border-gray-300'>
                                        {room.pricePerNight}
                                    </td>

                                    <td className='py-3 px-4 border-t border-gray-300 text-center'>

                                        <label className='relative inline-flex items-center cursor-pointer'>

                                            <input
                                                type='checkbox'
                                                checked={!!room.isAvailable}
                                                onChange={() => toggleAvailability(room._id)}
                                                className='sr-only peer'
                                            />

                                            <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5">
                                            </div>

                                        </label>

                                    </td>

                                </tr>

                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" className='text-center py-6 text-gray-500'>
                                    No rooms found
                                </td>
                            </tr>
                        )}

                    </tbody>

                </table>

            </div>

        </div>
    );
};

export default ListRoom;
