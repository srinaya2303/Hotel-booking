
import React from 'react'
import { roomsDummyData } from '../assets/assets'
import HotelCard from '../assets/HotelCard'
import Title from './Title'
import { useNavigate } from 'react-router-dom'

const FeatureDestination = () => {

  const navigate = useNavigate()

  return (
    <div className='flex flex-col items-center px-6 md:px-16 lg:px-24 bg-slate-50 py-20'>

      <Title
        title='Featured Destinations'
        subTitle='Discover the perfect stay for your next journey. Explore our handpicked hotels and enjoy comfort, convenience, and unforgettable experiences.'
      />

      <div className='flex flex-wrap items-center justify-center gap-6 mt-20'>
        {roomsDummyData.slice(0, 4).map((room, index) => (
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
