import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { assets, facilityIcons, formatImageUrl, roomsDummyData } from '../assets/assets';
import StarRating from '../components/StarRating';
import { useAppContext } from '../conext/AppContext';

const AllRooms = () => {

    const [searchParams, setSearchParams] = useSearchParams();

    const {
        rooms,
        fetchRooms,
        navigate,
        currency
    } = useAppContext();

    const [loading, setLoading] = useState(rooms.length === 0);
    const [openFilters, setOpenFilters] = useState(false);

    const [selectedFilters, setSelectedFilters] = useState({
        roomType: [],
        priceRange: []
    });

    const [selectedSort, setSelectedSort] = useState('');

    // Room types
    const roomTypes = [
        'Single Bed',
        'Double Bed',
        'Luxury Room',
        'Family Suite'
    ];

    // Price ranges
    const priceRanges = [
        '0 to 500',
        '500 to 1000',
        '1000 to 2000',
        '2000 to 3000'
    ];

    // Sorting options
    const sortOptions = [
        'Price Low to High',
        'Price High to Low',
        'Newest First'
    ];

    // Refresh rooms from database
    useEffect(() => {
        let isMounted = true;

        const load = async () => {
            await fetchRooms();
            if (isMounted) setLoading(false);
        };

        load();

        return () => {
            isMounted = false;
        };
    }, [fetchRooms]);

    // Destination & booking query params
    const destination = (searchParams.get('destination') || '').trim();
    const checkIn = searchParams.get('checkIn') || '';
    const checkOut = searchParams.get('checkOut') || '';
    const guests = searchParams.get('guests') || '';

    // Build link to RoomDetails preserving selected dates/guests
    const getRoomDetailsUrl = (roomId) => {
        const params = new URLSearchParams();
        if (checkIn) params.set('checkIn', checkIn);
        if (checkOut) params.set('checkOut', checkOut);
        if (guests) params.set('guests', guests);
        const query = params.toString();
        return query ? `/rooms/${roomId}?${query}` : `/rooms/${roomId}`;
    };

    // Handle filter changes
    const handleFilterChange = (checked, value, type) => {
        setSelectedFilters(prev => {
            const currentValues = prev[type];

            return {
                ...prev,
                [type]: checked
                    ? [...currentValues, value]
                    : currentValues.filter(item => item !== value)
            };
        });
    };

    // Handle sorting
    const handleSortChange = (option) => {
        setSelectedSort(option);
    };

    const allRooms = useMemo(() => {
        if (rooms.length >= 4) return rooms;
        const existingIds = new Set(rooms.map(r => r._id));
        const extras = roomsDummyData.filter(r => !existingIds.has(r._id));
        return [...rooms, ...extras].slice(0, 4);
    }, [rooms]);

    // Filter and sort rooms
    const filteredRooms = useMemo(() => {
        const normalizedDest = destination.toLowerCase();

        let result = allRooms.filter(room => {
            const matchesRoomType =
                selectedFilters.roomType.length === 0 ||
                selectedFilters.roomType.includes(room.roomType);

            const matchesPriceRange =
                selectedFilters.priceRange.length === 0 ||
                selectedFilters.priceRange.some(range => {
                    const [min, max] = range.split(' to ').map(Number);

                    return (
                        room.pricePerNight >= min &&
                        room.pricePerNight <= max
                    );
                });

            const matchesDestination =
                !normalizedDest ||
                (room.hotel?.city || '').toLowerCase().includes(normalizedDest) ||
                (room.hotel?.name || '').toLowerCase().includes(normalizedDest) ||
                (room.hotel?.address || '').toLowerCase().includes(normalizedDest);

            return (
                matchesRoomType &&
                matchesPriceRange &&
                matchesDestination
            );
        });

        // Sorting
        if (selectedSort === 'Price Low to High') {
            result = [...result].sort((a, b) => a.pricePerNight - b.pricePerNight);
        } else if (selectedSort === 'Price High to Low') {
            result = [...result].sort((a, b) => b.pricePerNight - a.pricePerNight);
        } else if (selectedSort === 'Newest First') {
            result = [...result].sort(
                (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
            );
        }

        return result;
    }, [rooms, selectedFilters, selectedSort, destination]);

    // Clear filters
    const clearFilters = () => {
        setSelectedFilters({
            roomType: [],
            priceRange: []
        });

        setSelectedSort('');
        setSearchParams({});
    };

    // Checkbox component
    const CheckBox = ({ label, selected, onChange }) => (
        <label className="flex gap-3 items-center cursor-pointer mt-2 text-sm">
            <input
                type="checkbox"
                checked={selected}
                onChange={e => onChange(e.target.checked)}
            />
            <span className="font-light select-none">{label}</span>
        </label>
    );

    // Radio button component
    const RadioButton = ({ label, selected, onChange }) => (
        <label className="flex gap-3 items-center cursor-pointer mt-2 text-sm">
            <input
                type="radio"
                name="roomSort"
                checked={selected}
                onChange={onChange}
            />
            <span className="font-light select-none">{label}</span>
        </label>
    );

    return (
        <div className="flex flex-col-reverse lg:flex-row items-start justify-between pt-20 md:pt-24 px-4 md:px-16 lg:px-24 xl:px-32 pb-16">

            {/* Rooms Section */}
            <div className="w-full flex flex-col items-start text-left">

                <div>
                    <h1 className="font-playfair text-4xl md:text-[40px]">
                        Hotel Rooms
                    </h1>

                    <p className="text-sm md:text-base text-gray-500/90 mt-2 max-w-174">
                        Take advantage of our limited-time offers and special packages to enhance your stay and create unforgettable memories.
                    </p>

                    {destination && (
                        <div className="flex items-center gap-3 mt-4">
                            <span className="text-sm bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                                Search destination: <strong>{destination}</strong>
                            </span>
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="text-xs underline text-gray-600 cursor-pointer"
                            >
                                Clear
                            </button>
                        </div>
                    )}
                </div>

                {/* Rooms List */}
                <div className="flex flex-col gap-6 mt-8 w-full lg:w-[88%] mr-auto">

                    {loading ? (
                        <p className="text-gray-500">Loading rooms...</p>
                    ) : filteredRooms.length > 0 ? (
                        filteredRooms.map(room => (
                            <div
                                key={room._id}
                                className="flex flex-col md:flex-row gap-6 w-full pb-8 border-b border-gray-200 last:border-0"
                            >

                                {/* Room Image */}
                                <img
                                    onClick={() => {
                                        navigate(getRoomDetailsUrl(room._id));
                                        window.scrollTo(0, 0);
                                    }}
                                    src={formatImageUrl(room.images?.[0])}
                                    alt={room.hotel?.name || "Hotel room"}
                                    className="w-full md:w-1/2 h-65 rounded-xl shadow-lg object-cover cursor-pointer"
                                />

                                {/* Room Details */}
                                <div className="md:w-1/2 flex flex-col gap-2">

                                    <p className="text-gray-500">
                                        {room.hotel?.city}
                                    </p>

                                    <p
                                        onClick={() => {
                                            navigate(getRoomDetailsUrl(room._id));
                                            window.scrollTo(0, 0);
                                        }}
                                        className="text-gray-800 text-3xl font-playfair cursor-pointer"
                                    >
                                        {room.hotel?.name}
                                    </p>

                                    <div className="flex items-center">
                                        <StarRating />
                                        <p className="ml-2">200+ reviews</p>
                                    </div>

                                    <div className="flex items-center gap-1 text-gray-500 mt-2 text-sm">
                                        <img
                                            src={assets.locationIcon}
                                            alt="Location"
                                        />
                                        <span>{room.hotel?.address}</span>
                                    </div>

                                    {/* Amenities */}
                                    <div className="flex flex-wrap items-center my-3 mb-4 gap-3">
                                        {room.amenities?.map((item, index) => (
                                            <div
                                                key={index}
                                                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F5F5FF]/70"
                                            >
                                                {facilityIcons[item] && (
                                                    <img
                                                        src={facilityIcons[item]}
                                                        alt={item}
                                                        className="w-5 h-5"
                                                    />
                                                )}
                                                <p className="text-xs">{item}</p>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Price & Book Now */}
                                    <div className="flex items-center justify-between mt-auto pt-2">
                                        <p className="text-xl font-medium text-gray-700">
                                            {currency}{room.pricePerNight} /night
                                        </p>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                navigate(getRoomDetailsUrl(room._id));
                                                window.scrollTo(0, 0);
                                            }}
                                            className="px-5 py-2 text-sm font-medium bg-primary hover:bg-primary-dull text-white rounded-md transition-all cursor-pointer active:scale-95"
                                        >
                                            Book Now
                                        </button>
                                    </div>

                                </div>

                            </div>
                        ))
                    ) : (
                        <div className="text-gray-500 mt-8">
                            <p>
                                No rooms found{destination ? ` for "${destination}"` : " matching your filters"}.
                            </p>
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="mt-3 px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50 cursor-pointer"
                            >
                                Show All Rooms
                            </button>
                        </div>
                    )}

                </div>

            </div>

            {/* Filters Section */}
            <div className="bg-white w-full lg:w-80 border border-gray-300 text-gray-600 max-lg:mb-8 lg:mt-16 rounded-lg shrink-0">

                {/* Filter Header */}
                <div className="flex items-center justify-between px-5 py-2.5 border-b border-gray-300">
                    <p className="text-base font-medium text-gray-800">
                        FILTERS
                    </p>
                    <div className="text-xs cursor-pointer">
                        <span
                            onClick={() => setOpenFilters(!openFilters)}
                            className="lg:hidden"
                        >
                            {openFilters ? 'HIDE' : 'SHOW'}
                        </span>
                        <span
                            onClick={clearFilters}
                            className="hidden lg:block"
                        >
                            CLEAR
                        </span>
                    </div>
                </div>

                <div className={`${openFilters ? 'h-auto' : 'h-0 lg:h-auto'} overflow-hidden transition-all duration-300`}>
                    {/* Room Type */}
                    <div className="px-5 py-4 border-b border-gray-300">
                        <p className="text-base font-medium text-gray-800">
                            Popular filters
                        </p>

                        {roomTypes.map(room => (
                            <CheckBox
                                key={room}
                                label={room}
                                selected={selectedFilters.roomType.includes(room)}
                                onChange={checked =>
                                    handleFilterChange(checked, room, 'roomType')
                                }
                            />
                        ))}
                    </div>

                    {/* Price Range */}
                    <div className="px-5 py-4 border-b border-gray-300">
                        <p className="text-base font-medium text-gray-800">
                            Price Range
                        </p>

                        {priceRanges.map(range => (
                            <CheckBox
                                key={range}
                                label={`${currency}${range}`}
                                selected={selectedFilters.priceRange.includes(range)}
                                onChange={checked =>
                                    handleFilterChange(checked, range, 'priceRange')
                                }
                            />
                        ))}
                    </div>

                    {/* Sort By */}
                    <div className="px-5 py-4">
                        <p className="text-base font-medium text-gray-800">
                            Sort By
                        </p>

                        {sortOptions.map(option => (
                            <RadioButton
                                key={option}
                                label={option}
                                selected={selectedSort === option}
                                onChange={() => handleSortChange(option)}
                            />
                        ))}
                    </div>
                </div>

            </div>

        </div>
    );
};

export default AllRooms;
