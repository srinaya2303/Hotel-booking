
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { roomsDummyData, assets, facilityIcons } from '../assets/assets';
import StarRating from '../components/StarRating';

const AllRooms = () => {

    const navigate = useNavigate();

    const [openFilters, setOpenFilters] = React.useState(false);

    const [selectedRoomTypes, setSelectedRoomTypes] = React.useState([]);
    const [selectedPriceRanges, setSelectedPriceRanges] = React.useState([]);
    const [selectedSort, setSelectedSort] = React.useState('');

    const roomTypes = [
        "Single Bed",
        "Double Bed",
        "Luxury Room",
        "Family Suite",
    ];

    const priceRanges = [
        '0 to 500',
        '500 to 1000',
        '1000 to 2000',
        '2000 to 3000',
    ];

    const sortOptions = [
        "Price Low to High",
        "Price High to Low",
        "Newest First"
    ];

    const CheckBox = ({ label, selected, onChange }) => {
        return (
            <label className="flex gap-3 items-center cursor-pointer mt-2 text-sm">
                <input
                    type="checkbox"
                    checked={selected}
                    onChange={(e) => onChange(e.target.checked, label)}
                />
                <span className="font-light select-none">
                    {label}
                </span>
            </label>
        );
    };

    const RadioButton = ({ label, selected, onChange }) => {
        return (
            <label className="flex gap-3 items-center cursor-pointer mt-2 text-sm">
                <input
                    type="radio"
                    name="sortOption"
                    checked={selected}
                    onChange={() => onChange(label)}
                />
                <span className="font-light select-none">
                    {label}
                </span>
            </label>
        );
    };

    const handleRoomTypeChange = (checked, label) => {
        setSelectedRoomTypes(prev =>
            checked
                ? [...prev, label]
                : prev.filter(item => item !== label)
        );
    };

    const handlePriceChange = (checked, label) => {
        setSelectedPriceRanges(prev =>
            checked
                ? [...prev, label]
                : prev.filter(item => item !== label)
        );
    };

    const clearFilters = () => {
        setSelectedRoomTypes([]);
        setSelectedPriceRanges([]);
        setSelectedSort('');
    };

    const filteredRooms = roomsDummyData
        .filter(room => {
            if (selectedRoomTypes.length === 0) return true;
            return selectedRoomTypes.some(type =>
                room.roomType === type
            );
        })
        .filter(room => {
            if (selectedPriceRanges.length === 0) return true;

            return selectedPriceRanges.some(range => {
                const [min, max] = range.split(' to ').map(Number);
                return room.pricePerNight >= min &&
                    room.pricePerNight <= max;
            });
        })
        .sort((a, b) => {
            if (selectedSort === 'Price Low to High') {
                return a.pricePerNight - b.pricePerNight;
            }

            if (selectedSort === 'Price High to Low') {
                return b.pricePerNight - a.pricePerNight;
            }

            return 0;
        });

    return (
        <div className='flex flex-col-reverse lg:flex-row items-start justify-between pt-20 md:pt-24 px-4 md:px-16 lg:px-24 xl:px-32'>

            {/* Rooms Section */}
            <div className='w-full flex flex-col items-start text-left'>

                {/* Title */}
                <div className='flex flex-col items-start text-left'>
                    <h1 className='font-playfair text-4xl md:text-[40px]'>
                        Hotel Rooms
                    </h1>

                    <p className='text-sm md:text-base text-gray-500/90 mt-2 max-w-174'>
                        Take advantage of our limited-time offers and special packages to enhance your stay and create unforgettable memories.
                    </p>
                </div>

                {/* Rooms List */}
                <div className='flex flex-col gap-6 mt-8 w-full lg:w-[75%] mr-auto'>

                    {filteredRooms.length > 0 ? (
                        filteredRooms.map((room) => (

                            <div
                                key={room._id}
                                className='flex flex-col md:flex-row gap-6 w-full'
                            >

                                {/* Room Image */}
                                <img
                                    onClick={() => {
                                        navigate(`/rooms/${room._id}`);
                                        window.scrollTo(0, 0);
                                    }}
                                    src={room.images[0]}
                                    alt="hotel-img"
                                    title="View Room Details"
                                    className='w-full md:w-1/2 h-65 rounded-xl shadow-lg object-cover cursor-pointer'
                                />

                                {/* Room Details */}
                                <div className='md:w-1/2 flex flex-col gap-2'>

                                    <p className='text-gray-500'>
                                        {room.hotel.city}
                                    </p>

                                    <p
                                        onClick={() => {
                                            navigate(`/rooms/${room._id}`);
                                            window.scrollTo(0, 0);
                                        }}
                                        className='text-gray-800 text-3xl font-playfair cursor-pointer'
                                    >
                                        {room.hotel.name}
                                    </p>

                                    <div className='flex items-center'>
                                        <StarRating />
                                        <p className='ml-2'>200+ reviews</p>
                                    </div>

                                    <div className='flex items-center gap-1 text-gray-500 mt-2 text-sm'>
                                        <img
                                            src={assets.locationIcon}
                                            alt="location-icon"
                                        />
                                        <span>{room.hotel.address}</span>
                                    </div>

                                    {/* Room Amenities */}
                                    <div className='flex flex-wrap items-center my-3 mb-6 gap-4'>

                                        {room.amenities?.map((item, index) => (

                                            <div
                                                key={index}
                                                className='flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F5F5FF]/70'
                                            >
                                                <div>
                                                    <img
                                                        src={facilityIcons[item]}
                                                        alt={item}
                                                        className='w-5 h-5'
                                                    />

                                                    <p className='text-xs'>
                                                        {item}
                                                    </p>
                                                </div>
                                            </div>

                                        ))}

                                    </div>

                                    {/* Room Price */}
                                    <p className='text-xl font-medium text-gray-700'>
                                        ${room.pricePerNight} /night
                                    </p>

                                </div>

                            </div>

                        ))
                    ) : (
                        <p className='text-gray-500 mt-8'>
                            No rooms found matching your filters.
                        </p>
                    )}

                </div>

            </div>

            {/* Filters Section */}
            <div className='bg-white w-full lg:w-80 border border-gray-300 text-gray-600 max-lg:mb-8 lg:mt-16 rounded-lg'>

                {/* Popular Filters */}
                <div className='px-5 py-4 border-b border-gray-300'>

                    <p className='text-base font-medium text-gray-800'>
                        Popular filters
                    </p>

                    {roomTypes.map((room, index) => (
                        <CheckBox
                            key={index}
                            label={room}
                            selected={selectedRoomTypes.includes(room)}
                            onChange={handleRoomTypeChange}
                        />
                    ))}

                </div>

                {/* Price Range */}
                <div className='px-5 py-4 border-b border-gray-300'>

                    <p className='text-base font-medium text-gray-800'>
                        Price Range
                    </p>

                    {priceRanges.map((range, index) => (
                        <CheckBox
                            key={index}
                            label={`$ ${range}`}
                            selected={selectedPriceRanges.includes(range)}
                            onChange={(checked) =>
                                handlePriceChange(checked, range)
                            }
                        />
                    ))}

                </div>

                {/* Sort By */}
                <div className='px-5 py-4 border-b border-gray-300'>

                    <p className='text-base font-medium text-gray-800'>
                        Sort By
                    </p>

                    {sortOptions.map((option, index) => (
                        <RadioButton
                            key={index}
                            label={option}
                            selected={selectedSort === option}
                            onChange={setSelectedSort}
                        />
                    ))}

                </div>

                {/* Show / Hide / Clear */}
                <div className='flex items-center justify-between px-5 py-3 text-xs'>

                    <span
                        onClick={() => setOpenFilters(!openFilters)}
                        className='lg:hidden cursor-pointer'
                    >
                        {openFilters ? 'HIDE' : 'SHOW'}
                    </span>

                    <span
                        onClick={clearFilters}
                        className='cursor-pointer'
                    >
                        CLEAR
                    </span>

                </div>

            </div>

        </div>
    );
};

export default AllRooms;
