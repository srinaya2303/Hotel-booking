import React from 'react'
import Hero from '../assets/Hero'
import FeatureDestination from '../components/FeatureDestination'
import ExclusiveOffers from '../components/ExclusiveOffers'
import Testimonial from '../components/Testimonial'
import NewsLetter from '../components/NewsLetter'
import RecommendedHotels from '../components/RecommendedHotels'
const Home = () => {
  return (
    <>
      <Hero /> {/* To mount Hero component */}
      <RecommendedHotels/>
      <ExclusiveOffers />
      <Testimonial />
      <NewsLetter/>
    </>
  )
}

export default Home
//Hero.jsx = Design create pannura place.

//Home.jsx = Andha design-ah home page-la display pannura place.