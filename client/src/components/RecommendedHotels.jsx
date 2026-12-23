import React, { useMemo } from 'react'
import Title from './Title'
import HotelCard from '../assets/HotelCard'
import { useAppContext } from '../conext/AppContext'
import { roomsDummyData } from '../assets/assets'

const RecommendedHotels = () => {
    const { rooms, searchedCities } = useAppContext()

    const recommended = useMemo(() => {
        let base = rooms;

        if (searchedCities.length) {
            const normalizedCities = searchedCities
                .filter(Boolean)
                .map(city => city.trim().toLowerCase())

            const filtered = rooms.filter(room => {
                const hotelCity = room.hotel?.city?.toLowerCase() || ''
                const hotelName = room.hotel?.name?.toLowerCase() || ''
                const hotelAddress = room.hotel?.address?.toLowerCase() || ''

                return normalizedCities.some(
                    city =>
                        hotelCity.includes(city) ||
                        hotelName.includes(city) ||
                        hotelAddress.includes(city)
                )
            })

            if (filtered.length > 0) base = filtered;
        }

        if (base.length >= 4) return base.slice(0, 4)

        const existingIds = new Set(base.map(r => r._id))
        const extras = roomsDummyData.filter(r => !existingIds.has(r._id))
        return [...base, ...extras].slice(0, 4)
    }, [rooms, searchedCities])

    return recommended.length > 0 && (
        <div className='flex flex-col items-center px-6 md:px-16 lg:px-24 bg-slate-50 py-20'>

            <Title
                title='Recommended Hotels'
                subTitle='Discover the perfect stay for your next journey. Explore our handpicked hotels and enjoy comfort, convenience, and unforgettable experiences.'
            />

            <div className='flex flex-wrap items-center justify-center gap-6 mt-20'>

                {recommended.slice(0, 4).map((room, index) => (
                    <HotelCard
                        key={room._id}
                        room={room}
                        index={index}
                    />
                ))}

            </div>

        </div>
    )
}

export default RecommendedHotels
