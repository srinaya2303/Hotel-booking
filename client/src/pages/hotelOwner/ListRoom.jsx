
import React, { useState } from 'react';
import Title from '../../components/Title';
import { roomsDummyData } from '../../assets/assets';

const ListRoom = () => {

    const [rooms, setRooms] = useState(roomsDummyData);

    // Toggle Room Availability
    const toggleAvailability = (id) => {
        setRooms((prevRooms) =>
            prevRooms.map((room) =>
                room._id === id
                    ? { ...room, isAvailable: !room.isAvailable }
                    : room
            )
        );
    };

    return (
        <div className='flex-1'>

            {/* Page Title */}
            <Title
                align='left'
                font='outfit'
                title='Room Listings'
                subTitle='View, edit, or manage all listed rooms. Keep the information up-to-date to provide the best experience for users.'
            />

            {/* All Rooms */}
            <p className='text-gray-500 mt-8'>
                All Rooms
            </p>

            {/* Room Table */}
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

                        {rooms.map((room, index) => (

                            <tr key={room._id || index}>

                                {/* Room Name */}
                                <td className='py-3 px-4 text-gray-700 border-t border-gray-300'>
                                    {room.roomType}
                                </td>

                                {/* Facilities */}
                                <td className='py-3 px-4 text-gray-600 border-t border-gray-300 max-sm:hidden'>
                                    {room.amenities.join(', ')}
                                </td>

                                {/* Price */}
                                <td className='py-3 px-4 text-gray-700 border-t border-gray-300'>
                                    {room.pricePerNight}
                                </td>

                                {/* Availability Toggle */}
                                <td className='py-3 px-4 border-t border-gray-300 text-center'>

                                    <label className='relative inline-flex items-center cursor-pointer'>

                                        <input
                                            type='checkbox'
                                            checked={room.isAvailable}
                                            onChange={() =>
                                                toggleAvailability(room._id)
                                            }
                                            className='sr-only peer'
                                        />

                                        <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5">
                                        </div>

                                    </label>

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

        </div>
    );
};

export default ListRoom;
