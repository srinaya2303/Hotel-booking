import React, { useMemo, useState } from 'react'
import { useAppContext } from '../conext/AppContext'
import { cities } from '../assets/assets'

const Hero = () => {

  const {
    navigate,
    getToken,
    axios,
    user,
    rooms,
    setSearchedCities
  } = useAppContext()

  const [destination, setDestination] = useState("")
  const [checkIn, setCheckIn] = useState("")
  const [checkOut, setCheckOut] = useState("")
  const [guests, setGuests] = useState(1)

  const today = useMemo(() => new Date().toISOString().split('T')[0], [])

  // Include cities from actual database rooms + default cities
  const destinationOptions = useMemo(() => {
    const dbCities = rooms
      .map(room => room.hotel?.city)
      .filter(Boolean)

    const defaults = [
      ...cities,
      "Chennai",
      "Coimbatore",
      "Bangalore",
      "Mumbai",
      "Delhi",
      "Hyderabad",
      "Kochi",
      "Ooty"
    ]

    return Array.from(new Set([...dbCities, ...defaults]))
  }, [rooms])

  const onSearch = async (e) => {
    e.preventDefault()

    const city = destination.trim()

    if (!city) return

    const params = new URLSearchParams()
    params.set('destination', city)
    if (checkIn) params.set('checkIn', checkIn)
    if (checkOut) params.set('checkOut', checkOut)
    if (guests) params.set('guests', String(guests))

    // Navigate to rooms page
    navigate(`/rooms?${params.toString()}`)
    window.scrollTo(0, 0)

    // Update local recent searched cities immediately
    setSearchedCities((prev) => {
      const updated = [
        city,
        ...prev.filter(item => item.toLowerCase() !== city.toLowerCase())
      ]
      return updated.slice(0, 3)
    })

    // Save recent search to backend if logged in
    if (user) {
      try {
        const token = await getToken()
        if (token) {
          await axios.post(
            '/api/user/store-recent-search',
            { recentSearchedCity: city },
            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          )
        }
      } catch (error) {
        console.log(
          "Recent search error:",
          error.response?.data || error.message
        )
      }
    }
  }

  return (
    <div className='flex flex-col items-start justify-center px-6 md:px-16 lg:px-24 xl:px-32 text-white bg-[url("/src/assets/heroImage.png")] bg-no-repeat bg-cover bg-center h-screen'>

      <p className='bg-[#49B9FF]/50 px-3.5 py-1 rounded-full mt-20'>
        The Ultimate Hotel Experience
      </p>

      <h1 className='font-playfair text-2xl md:text-5xl md:text-[56px] md:leading-[56px] font-bold md:font-extrabold max-w-xl mt-4'>
        Discover Your Perfect Gateway Destination
      </h1>

      <p className='max-w-130 mt-2 text-sm md:text-base'>
        Unparalleled luxury and comfort await at the world&apos;s most exclusive hotels and resorts. Start your journey today.
      </p>

      <form
        onSubmit={onSearch}
        className='bg-white text-gray-500 rounded-lg px-6 py-4 mt-8 flex flex-col md:flex-row max-md:items-start gap-4 max-md:mx-auto'
      >

        {/* Destination */}
        <div>
          <div className='flex items-center gap-2'>
            <label htmlFor="destinationInput">Destination</label>
          </div>

          <input
            onChange={(e) => setDestination(e.target.value)}
            value={destination}
            list='destinations'
            id="destinationInput"
            type="text"
            className="rounded border border-gray-200 px-3 py-1.5 mt-1.5 text-sm outline-none"
            placeholder="Type here"
            required
          />

          <datalist id="destinations">
            {destinationOptions.map((city) => (
              <option key={city} value={city} />
            ))}
          </datalist>
        </div>

        {/* Check In */}
        <div>
          <div className='flex items-center gap-2'>
            <label htmlFor="checkIn">Check in</label>
          </div>

          <input
            id="checkIn"
            type="date"
            value={checkIn}
            min={today}
            onChange={(e) => {
              setCheckIn(e.target.value)
              if (checkOut && e.target.value >= checkOut) {
                setCheckOut("")
              }
            }}
            className="rounded border border-gray-200 px-3 py-1.5 mt-1.5 text-sm outline-none"
          />
        </div>

        {/* Check Out */}
        <div>
          <div className='flex items-center gap-2'>
            <label htmlFor="checkOut">Check out</label>
          </div>

          <input
            id="checkOut"
            type="date"
            value={checkOut}
            min={checkIn || today}
            onChange={(e) => setCheckOut(e.target.value)}
            className="rounded border border-gray-200 px-3 py-1.5 mt-1.5 text-sm outline-none"
          />
        </div>

        {/* Guests */}
        <div className='flex md:flex-col max-md:gap-2 max-md:items-center'>
          <label htmlFor="guests">Guests</label>

          <input
            min={1}
            max={4}
            id="guests"
            type="number"
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            className="rounded border border-gray-200 px-3 py-1.5 mt-1.5 text-sm outline-none max-w-16"
            placeholder="1"
          />
        </div>

        {/* Search Button */}
        <button
          type="submit"
          className='flex items-center justify-center gap-1 rounded-md bg-black py-3 px-4 text-white my-auto cursor-pointer max-md:w-full max-md:py-1'
        >
          <span>⌕</span>
          <span>Search</span>
        </button>

      </form>

    </div>
  )
}

export default Hero
