
import React, { useEffect, useState } from 'react';
import Title from '../../components/Title';
import { useAppContext } from '../../conext/AppContext.jsx';
import { toast } from 'react-hot-toast';

const AddRoom = () => {

    const { axios, getToken, fetchRooms } = useAppContext();

    // Selected images
    const [images, setImages] = useState([null, null, null, null]);

    // Image preview URLs
    const [previews, setPreviews] = useState([null, null, null, null]);

    // Room details
    const [inputs, setInputs] = useState({
        roomType: '',
        pricePerNight: '',
        amenities: {
            'Free WiFi': false,
            'Free Breakfast': false,
            'Room Service': false,
            'Mountain View': false,
            'Pool Access': false
        }
    });

    const [loading, setLoading] = useState(false);

    // Clean up preview URLs
    useEffect(() => {
        return () => {
            previews.forEach(url => {
                if (url) URL.revokeObjectURL(url);
            });
        };
    }, [previews]);

    // Select image
    const handleImageChange = (e, index) => {

        const file = e.target.files[0];

        if (!file) return;

        if (!file.type.startsWith('image/')) {
            toast.error('Please select an image file');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image size must be below 5 MB');
            return;
        }

        const previewUrl = URL.createObjectURL(file);

        setImages(prev => {
            const updated = [...prev];
            updated[index] = file;
            return updated;
        });

        setPreviews(prev => {
            const updated = [...prev];
            updated[index] = previewUrl;
            return updated;
        });

        // Allow selecting the same file again
        e.target.value = '';
    };

    // Remove selected image
    const removeImage = (index) => {

        setImages(prev => {
            const updated = [...prev];
            updated[index] = null;
            return updated;
        });

        setPreviews(prev => {
            const updated = [...prev];
            updated[index] = null;
            return updated;
        });
    };

    // Add room
    const onSubmitHandler = async (e) => {

        e.preventDefault();

        if (!inputs.roomType) {
            toast.error('Please select room type');
            return;
        }

        if (!inputs.pricePerNight || Number(inputs.pricePerNight) <= 0) {
            toast.error('Please enter a valid room price');
            return;
        }

        if (!images.some(image => image !== null)) {
            toast.error('Please upload at least one image');
            return;
        }

        setLoading(true);

        try {

            const formData = new FormData();

            formData.append('roomType', inputs.roomType);

            formData.append(
                'pricePerNight',
                inputs.pricePerNight
            );

            const selectedAmenities = Object.keys(inputs.amenities)
                .filter(amenity => inputs.amenities[amenity]);

            formData.append(
                'amenities',
                JSON.stringify(selectedAmenities)
            );

            // Add selected images
            images.forEach(image => {
                if (image) {
                    formData.append('images', image);
                }
            });

            const token = await getToken();

            const { data } = await axios.post(
                '/api/rooms/',
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (data.success) {

                toast.success(data.message || 'Room added successfully');

                setInputs({
                    roomType: '',
                    pricePerNight: '',
                    amenities: {
                        'Free WiFi': false,
                        'Free Breakfast': false,
                        'Room Service': false,
                        'Mountain View': false,
                        'Pool Access': false
                    }
                });

                setImages([null, null, null, null]);
                setPreviews([null, null, null, null]);
                fetchRooms();

            } else {
                toast.error(data.message || 'Unable to add room');
            }

        } catch (error) {

            console.log(
                'Add Room Error:',
                error.response?.data || error.message
            );

            toast.error(
                error.response?.data?.message || error.message
            );

        } finally {
            setLoading(false);
        }
    };

    return (

        <form onSubmit={onSubmitHandler}>

            <div className="flex flex-col items-start">

                <Title
                    align="left"
                    font="outfit"
                    title="Add Room"
                    subTitle="Fill in the details carefully and accurate room details, pricing, and amenities, to enhance the user booking experience."
                />

                {/* Image Upload */}
                <p className="text-gray-800 mt-10">
                    Images
                </p>

                <div className="flex gap-4 my-2 flex-wrap">

                    {images.map((image, index) => (

                        <div
                            key={index}
                            className="relative"
                        >

                            <label
                                htmlFor={`roomImage${index}`}
                                className="w-24 h-16 border border-gray-300 rounded bg-gray-50 flex flex-col items-center justify-center cursor-pointer overflow-hidden hover:border-blue-500"
                            >

                                {previews[index] ? (

                                    <img
                                        src={previews[index]}
                                        alt={`Room ${index + 1}`}
                                        className="w-full h-full object-cover"
                                    />

                                ) : (

                                    <>
                                        <span className="text-xl text-gray-400">
                                            ⇧
                                        </span>

                                        <span className="text-xs text-gray-500">
                                            Upload
                                        </span>
                                    </>

                                )}

                            </label>

                            <input
                                type="file"
                                id={`roomImage${index}`}
                                accept="image/*"
                                hidden
                                onChange={(e) => handleImageChange(e, index)}
                            />

                            {image && (

                                <button
                                    type="button"
                                    onClick={() => removeImage(index)}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white w-5 h-5 rounded-full text-xs"
                                    title="Remove image"
                                >
                                    X
                                </button>

                            )}

                        </div>

                    ))}

                </div>

                {/* Room Type and Price */}
                <div className="flex flex-col sm:flex-row gap-5 mt-6">

                    <div>

                        <p className="text-gray-800 mb-2">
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
                            className="border border-gray-300 rounded px-3 py-2 outline-indigo-500"
                        >

                            <option value="">
                                Select Room Type
                            </option>

                            <option value="Single Bed">
                                Single Bed
                            </option>

                            <option value="Double Bed">
                                Double Bed
                            </option>

                            <option value="Luxury Room">
                                Luxury Room
                            </option>

                            <option value="Family Suite">
                                Family Suite
                            </option>

                        </select>

                    </div>

                    <div>

                        <p className="text-gray-800 mb-2">
                            Price / night
                        </p>

                        <input
                            type="number"
                            min="1"
                            value={inputs.pricePerNight}
                            onChange={(e) =>
                                setInputs({
                                    ...inputs,
                                    pricePerNight: e.target.value
                                })
                            }
                            placeholder="0"
                            className="border border-gray-300 rounded px-3 py-2 outline-indigo-500 w-32"
                        />

                    </div>

                </div>

                {/* Amenities */}
                <p className="text-gray-800 mt-4">
                    Amenities
                </p>

                <div className="flex flex-col mt-1 text-gray-500 max-w-sm">

                    {Object.keys(inputs.amenities).map((amenity, index) => (

                        <div key={amenity}>

                            <input
                                type="checkbox"
                                id={`amenity${index}`}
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

                            <label
                                htmlFor={`amenity${index}`}
                                className="ml-2"
                            >
                                {amenity}
                            </label>

                        </div>

                    ))}

                </div>

                {/* Submit */}
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-primary text-white px-8 py-2 rounded mt-8 cursor-pointer disabled:opacity-50"
                >

                    {loading ? 'Adding Room...' : 'Add Room'}

                </button>

            </div>

        </form>

    );
};

export default AddRoom;
