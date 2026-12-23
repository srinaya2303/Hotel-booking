import React from 'react'
import Title from './Title'
import HotelCard from '../assets/HotelCard'
import { useAppContext } from '../conext/AppContext'

const FeatureDestination = () => {
  const { rooms, navigate } = useAppContext()

  return rooms.length > 0 && (
    <div className='flex flex-col items-center px-6 md:px-16 lg:px-24 bg-slate-50 py-20'>

      <Title
        title='Featured Destination'
        subTitle='Discover our handpicked selection of exceptional properties around the world, offering unparalleled luxury and unforgettable experiences.'
      />

      <div className='flex flex-wrap items-center justify-center gap-6 mt-20'>
        {rooms.slice(0, 4).map((room, index) => (
          <HotelCard
            key={room._id}
            room={room}
            index={index}
          />
        ))}
      </div>

      <button
        onClick={() => {
          navigate('/rooms')
          window.scrollTo(0, 0)
        }}
        className="my-16 px-8 py-2.5 text-sm font-medium border border-gray-300 rounded bg-white hover:bg-gray-50 transition-all cursor-pointer"
      >
        View All Destinations
      </button>

    </div>
  )
}

export default FeatureDestination
