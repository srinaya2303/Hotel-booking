import React, { useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useClerk } from '@clerk/react';
import toast from 'react-hot-toast';
import { assets, facilityIcons, formatImageUrl, roomCommonData, roomsDummyData } from '../assets/assets';
import StarRating from '../components/StarRating';
import { useAppContext } from '../conext/AppContext';

const RoomDetails = () => {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const { openSignIn } = useClerk();
    const { rooms, getToken, axios, navigate, currency, user } = useAppContext();

    const room = useMemo(
        () => rooms.find(item => item._id === id) || roomsDummyData.find(item => item._id === id) || null,
        [rooms, id]
    );

    const [selectedImage, setSelectedImage] = useState(null);
    const [checkInDate, setCheckInDate] = useState(searchParams.get('checkIn') || '');
    const [checkOutDate, setCheckOutDate] = useState(searchParams.get('checkOut') || '');
    const [guests, setGuests] = useState(Number(searchParams.get('guests')) || 1);
    const [isAvailable, setIsAvailable] = useState(false);
    const [checking, setChecking] = useState(false);

    const today = useMemo(() => new Date().toISOString().split('T')[0], []);

    const mainImage =
        selectedImage && room?.images?.includes(selectedImage)
            ? selectedImage
            : room?.images?.[0] || null;

    // Check if the Room is Available
    const checkAvailability = async () => {
        try {
            if (!checkInDate || !checkOutDate) {
                toast.error('Please select Check-In and Check-Out dates');
                return;
            }

            // Check-in Date should be less than Check-out Date
            if (checkInDate >= checkOutDate) {
                toast.error('Check-In Date should be less than Check-Out Date');
                return;
            }

            setChecking(true);

            const { data } = await axios.post(
                '/api/bookings/check-availability',
                { room: id, checkInDate, checkOutDate }
            );

            if (data.success) {
                if (data.isAvailable) {
                    setIsAvailable(true);
                    toast.success('Room is available');
                } else {
                    setIsAvailable(false);
                    toast.error('Room is not available');
                }
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        } finally {
            setChecking(false);
        }
    };

    const onSubmitHandler = async (e) => {
        e.preventDefault();

        if (!isAvailable) {
            await checkAvailability();
            return;
        }

        if (!user) {
            toast.error('Please login to book this room');
            openSignIn({});
            return;
        }

        try {
            setChecking(true);
            const token = await getToken();

            if (!token) {
                toast.error('Please login to book this room');
                openSignIn({});
                return;
            }

            const { data } = await axios.post(
                '/api/bookings/book',
                {
                    room: id,
                    checkInDate,
                    checkOutDate,
                    guests: Number(guests),
                    paymentMethod: "Pay At Hotel"
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (data.success) {
                toast.success(data.message || 'Booking created successfully');
                navigate('/my-bookings');
                window.scrollTo(0, 0);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        } finally {
            setChecking(false);
        }
    };

    if (!room) {
        return (
            <div className='py-36 px-4 md:px-16 lg:px-24 xl:px-32 text-center text-gray-500'>
                Loading room details...
            </div>
        );
    }

    return (
        <div className='py-28 md:py-35 px-4 md:px-16 lg:px-24 xl:px-32'>

            {/* Room Details */}
            <div className='flex flex-col md:flex-row items-start md:items-center gap-2'>

                <h1 className='text-3xl md:text-4xl font-playfair'>
                    {room.hotel?.name}{' '}
                    <span className='font-inter text-sm'>
                        ({room.roomType})
                    </span>
                </h1>

                <p className='text-xs font-inter py-1.5 px-3 text-white bg-orange-500 rounded-full'>
                    20% OFF
                </p>

            </div>

            {/* Room Rating */}
            <div className='flex items-center mt-2'>
                <StarRating />
                <p className='ml-2'>200+ reviews</p>
            </div>

            {/* Room Location */}
            <div className='flex items-center gap-1 text-gray-500 mt-2'>
                <img src={assets.locationIcon} alt="location-icon" />
                <span>{room.hotel?.address}{room.hotel?.city ? `, ${room.hotel.city}` : ''}</span>
            </div>

            {/* Room Images */}
            <div className='flex flex-col lg:flex-row mt-6 gap-6'>

                <div className='lg:w-1/2 w-full'>
                    <img
                        src={formatImageUrl(mainImage)}
                        alt="Room Image"
                        className='w-full h-96 rounded-xl shadow-lg object-cover'
                    />
                </div>

                {room.images?.length > 1 && (
                    <div className='grid grid-cols-2 gap-4 lg:w-1/2 w-full'>
                        {room.images.map((image, index) => (
                            <img
                                onClick={() => setSelectedImage(image)}
                                key={index}
                                src={formatImageUrl(image)}
                                alt="Room Image"
                                className={`w-full h-44 rounded-xl shadow-md object-cover cursor-pointer ${
                                    mainImage === image ? 'outline-3 outline-orange-500' : ''
                                }`}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Room Highlights */}
            <div className='flex flex-col md:flex-row md:justify-between mt-10'>

                <div className='flex flex-col'>

                    <h1 className='text-3xl md:text-4xl font-playfair'>
                        Experience Luxury Like Never Before
                    </h1>

                    <div className='flex flex-wrap items-center mt-3 mb-6 gap-4'>
                        {room.amenities?.map((item, index) => (
                            <div
                                key={index}
                                className='flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100'
                            >
                                {facilityIcons[item] && (
                                    <img
                                        src={facilityIcons[item]}
                                        alt={item}
                                        className='w-5 h-5'
                                    />
                                )}
                                <p className='text-xs'>{item}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <p className='text-2xl font-medium'>
                    {currency}{room.pricePerNight}/night
                </p>

            </div>

            {/* CheckIn CheckOut Form */}
            <form
                onSubmit={onSubmitHandler}
                className='flex flex-col md:flex-row items-start md:items-center justify-between bg-white shadow-[0px_0px_20px_rgba(0,0,0,0.15)] p-6 rounded-xl mx-auto mt-16 max-w-6xl'
            >

                <div className='flex flex-col flex-wrap md:flex-row items-start md:items-center gap-4 md:gap-10 text-gray-500'>

                    {/* Check-In */}
                    <div className='flex flex-col'>
                        <label htmlFor="checkInDate" className='font-medium'>
                            Check-In
                        </label>
                        <input
                            value={checkInDate}
                            onChange={(e) => {
                                setCheckInDate(e.target.value);
                                setIsAvailable(false);
                                if (checkOutDate && e.target.value >= checkOutDate) {
                                    setCheckOutDate('');
                                }
                            }}
                            min={today}
                            type="date"
                            id="checkInDate"
                            placeholder='Check-In'
                            className='w-full rounded border border-gray-300 px-3 py-2 mt-1.5 outline-none'
                            required
                        />
                    </div>

                    {/* Check-Out */}
                    <div className='flex flex-col'>
                        <label htmlFor="checkOutDate" className='font-medium'>
                            Check-Out
                        </label>
                        <input
                            value={checkOutDate}
                            onChange={(e) => {
                                setCheckOutDate(e.target.value);
                                setIsAvailable(false);
                            }}
                            min={checkInDate || today}
                            disabled={!checkInDate}
                            type="date"
                            id="checkOutDate"
                            placeholder='Check-Out'
                            className='w-full rounded border border-gray-300 px-3 py-2 mt-1.5 outline-none disabled:bg-gray-100'
                            required
                        />
                    </div>

                    {/* Guests */}
                    <div className='flex flex-col'>
                        <label htmlFor="guests" className='font-medium'>
                            Guests
                        </label>
                        <input
                            onChange={(e) => setGuests(e.target.value)}
                            value={guests}
                            type="number"
                            id="guests"
                            placeholder='1'
                            min="1"
                            max="10"
                            className='max-w-20 rounded border border-gray-300 px-3 py-2 mt-1.5 outline-none'
                            required
                        />
                    </div>

                </div>

                {/* Check Availability / Book Now Button */}
                <button
                    type='submit'
                    disabled={checking}
                    className='bg-primary hover:bg-primary-dull active:scale-95 transition-all text-white rounded-md max-md:w-full max-md:mt-4 px-8 py-3 cursor-pointer disabled:opacity-60'
                >
                    {checking
                        ? "Please wait..."
                        : isAvailable
                            ? "Book Now"
                            : "Check Availability"}
                </button>

            </form>

            {/* Common Specifications */}
            <div className="mt-25 space-y-4">
                {roomCommonData.map((spec, index) => (
                    <div key={index} className="flex items-start gap-2">
                        <img
                            src={spec.icon}
                            alt={`${spec.title}-icon`}
                            className="w-6.5"
                        />

                        <div>
                            <p className="text-base">{spec.title}</p>
                            <p className="text-gray-500">{spec.description}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Room Description */}
            <div className="mt-16 max-w-4xl">
                <hr className="border-gray-200 mb-8" />

                <p className="text-gray-600 leading-7">
                    {room.hotel?.description || room.description || "Guests will be allocated on the ground floor according to availability. You get a comfortable apartment that has a true city feeling. The price quoted is for two guests; at the guest slot please mark the number of guests to get the exact price for groups."}
                </p>

                <hr className="border-gray-200 mt-8 mb-10" />
            </div>

            {/* Hosted By Section */}
            <div className="max-w-4xl">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-black flex items-center justify-center text-white text-2xl font-bold">
                        {room.hotel?.name?.charAt(0) || 'H'}
                    </div>

                    <div>
                        <p className="text-lg font-medium">
                            Hosted by {room.hotel?.name}
                        </p>

                        <div className="flex items-center gap-2 mt-1">
                            <StarRating />
                            <p className="text-sm text-gray-600">
                                200+ reviews
                            </p>
                        </div>
                    </div>
                </div>

                <button
                    type="button"
                    className="mt-7 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-md transition-all active:scale-95 cursor-pointer"
                >
                    Contact Now
                </button>
            </div>

        </div>
    );
};

export default RoomDetails;
