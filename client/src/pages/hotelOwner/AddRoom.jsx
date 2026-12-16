
import React, { useState } from 'react';
import Title from '../../components/Title';

// Existing Room Images
import roomImg1 from '../../assets/roomImg1.png';
import roomImg2 from '../../assets/roomImg2.png';
import roomImg3 from '../../assets/roomImg3.png';
import roomImg4 from '../../assets/roomImg4.png';

const AddRoom = () => {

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
            'Pool Access':false
        }
    });

    return (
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
<p className='text-gray-800 mt-4'>Amenities</p>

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

<button className='bg-primary text-white px-8 py-2 rounded mt-8 cursor-pointer'>
    Add Room
</button>
        </div>
    );
};

export default AddRoom;
