
import React, { useState } from 'react';
import Title from '../../components/Title';
import { useAppContext } from '../../conext/AppContext.jsx';
import { toast } from 'react-hot-toast';

// Existing Room Images
import roomImg1 from '../../assets/roomImg1.png';
import roomImg2 from '../../assets/roomImg2.png';
import roomImg3 from '../../assets/roomImg3.png';
import roomImg4 from '../../assets/roomImg4.png';

const AddRoom = () => {

    const { axios, getToken } = useAppContext();

    // Existing Images
    const roomImages = [
        roomImg1,
        roomImg2,
        roomImg3,
        roomImg4
    ];

    // Image Upload State
    const [images, setImages] = useState({
        1: null,
        2: null,
        3: null,
        4: null
    });

    // Room Details State
    const [inputs, setInputs] = useState({
        roomType: '',
        pricePerNight: 0,
        amenities: {
            'Free WiFi': false,
            'Free Breakfast': false,
            'Room Service': false,
            'Mountain View': false,
            'Pool Access': false
        }
    });

    const [loading, setLoading] = useState(false);

    // Submit Handler
    const onSubmitHandler = async (e) => {

        e.preventDefault();

        // Check if all inputs are filled
        if (
            !inputs.roomType ||
            !inputs.pricePerNight ||
            !Object.values(images).some(image => image)
        ) {
            toast.error("Please fill in all the details");
            return;
        }

        setLoading(true);

        try {

            const formData = new FormData();

            formData.append('roomType', inputs.roomType);
            formData.append('pricePerNight', inputs.pricePerNight);

            // Convert Amenities to Array
            const amenities = Object.keys(inputs.amenities).filter(
                key => inputs.amenities[key]
            );

            formData.append('amenities', JSON.stringify(amenities));

            // Adding Images to FormData
            Object.keys(images).forEach((key) => {
                if (images[key]) {
                    formData.append('images', images[key]);
                }
            });

            // API Request
            const { data } = await axios.post(
                '/api/rooms/',
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${await getToken()}`
                    }
                }
            );

            if (data.success) {

                toast.success(data.message);

                setInputs({
                    roomType: '',
                    pricePerNight: 0,
                    amenities: {
                        'Free WiFi': false,
                        'Free Breakfast': false,
                        'Room Service': false,
                        'Mountain View': false,
                        'Pool Access': false
                    }
                });

                setImages({
                    1: null,
                    2: null,
                    3: null,
                    4: null
                });

            } else {
                toast.error(data.message);
            }

        } catch (error) {

            toast.error(
                error.response?.data?.message || error.message
            );

        } finally {
            setLoading(false);
        }
    };

    // Component UI
    return (
        <form onSubmit={onSubmitHandler}>

            <div className='flex flex-col items-start'>

                {/* Page Title */}
                <Title
                    align='left'
                    font='outfit'
                    title='Add Room'
                    subTitle='Fill in the details carefully and accurate room details, pricing, and amenities, to enhance the user booking experience.'
                />

                {/* Images Section */}
                <p className='text-gray-800 mt-10'>
                    Images
                </p>

                <div className='flex gap-4 my-2 flex-wrap'>

                    {roomImages.map((image, index) => (

                        <label
                            htmlFor={`roomImage${index + 1}`}
                            key={index}
                            className='cursor-pointer'
                        >

                            <img
                                src={
                                    images[index + 1]
                                        ? URL.createObjectURL(images[index + 1])
                                        : image
                                }
                                alt='room'
                                className='w-24 h-16 object-cover rounded'
                            />

                            <input
                                type='file'
                                accept='image/*'
                                id={`roomImage${index + 1}`}
                                hidden
                                onChange={(e) => {

                                    const file = e.target.files[0];

                                    if (file) {
                                        setImages({
                                            ...images,
                                            [index + 1]: file
                                        });
                                    }

                                }}
                            />

                        </label>

                    ))}

                </div>

                {/* Room Type and Price */}
                <div className='flex flex-col sm:flex-row gap-5 mt-6'>

                    {/* Room Type */}
                    <div>

                        <p className='text-gray-800 mb-2'>
                            Room Type
                        </p>

                        <select
                            value={inputs.roomType}
                            onChange={(e) =>
                                setInputs({
                                    ...inputs,
                                    roomType: e.target.value
                                })
                            }
                            className='border border-gray-300 rounded px-3 py-2 outline-indigo-500'
                        >

                            <option value=''>
                                Select Room Type
                            </option>

                            <option value='Single Bed'>
                                Single Bed
                            </option>

                            <option value='Double Bed'>
                                Double Bed
                            </option>

                            <option value='Luxury Room'>
                                Luxury Room
                            </option>

                            <option value='Family Suite'>
                                Family Suite
                            </option>

                        </select>

                    </div>

                    {/* Price Per Night */}
                    <div>

                        <p className='text-gray-800 mb-2'>
                            Price / night
                        </p>

                        <input
                            type='number'
                            min='0'
                            value={inputs.pricePerNight}
                            onChange={(e) =>
                                setInputs({
                                    ...inputs,
                                    pricePerNight: e.target.value
                                })
                            }
                            placeholder='0'
                            className='border border-gray-300 rounded px-3 py-2 outline-indigo-500 w-32'
                        />

                    </div>

                </div>

                {/* Amenities */}
                <p className='text-gray-800 mt-4'>
                    Amenities
                </p>

                <div className='flex flex-col flex-wrap mt-1 text-gray-400 max-w-sm'>

                    {Object.keys(inputs.amenities).map((amenity, index) => (

                        <div key={index}>

                            <input
                                type="checkbox"
                                id={`amenities${index + 1}`}
                                checked={inputs.amenities[amenity]}
                                onChange={() =>
                                    setInputs({
                                        ...inputs,
                                        amenities: {
                                            ...inputs.amenities,
                                            [amenity]: !inputs.amenities[amenity]
                                        }
                                    })
                                }
                            />

                            <label htmlFor={`amenities${index + 1}`}>
                                {amenity}
                            </label>

                        </div>

                    ))}

                </div>

                {/* Submit Button */}
                <button
                    type='submit'
                    className='bg-primary text-white px-8 py-2 rounded mt-8 cursor-pointer'
                    disabled={loading}
                >
                    {loading ? 'Adding...' : 'Add Room'}
                </button>

            </div>

        </form>
    );
};

export default AddRoom;
