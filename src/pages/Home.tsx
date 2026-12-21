import { Booking } from '../components/booking/Booking'
import { Brands } from '../components/sections/Brands'
import { Categories } from '../components/sections/Categories'
import { Collection } from '../components/sections/Collection'
import { Essence } from '../components/sections/Essence'
import { Hero } from '../components/sections/Hero'
import { Services } from '../components/sections/Services'
import { StyleQuiz } from '../components/sections/StyleQuiz'
import { WatchFeature } from '../components/sections/WatchFeature'

export function Home({ started }: { started: boolean }) {
  return (
    <>
      <Hero started={started} />
      <Categories />
      <Essence />
      <Collection />
      <WatchFeature />
      <StyleQuiz />
      <Services />
      <Booking />
      <Brands />
    </>
  )
}
