import { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './base.css'
import './Hero.css'
import { SiteHeader } from './SiteHeader'
import { Hero } from './Hero'
import { About, Barbers, BookingCTA, Contacts, Footer, Reviews, Services } from './Content'
import { FilmStripGallery } from './FilmStripGallery'
import { BeforeAfter } from './BeforeAfter'
import { business } from './data/content'
import { refreshMotionAfterFonts } from './motion'

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'HairSalon',
  name: business.name,
  telephone: business.phoneHref.replace('tel:', ''),
  address: {
    '@type': 'PostalAddress',
    streetAddress: business.address,
    addressLocality: business.city,
    addressRegion: 'Ульяновская область',
    addressCountry: 'RU',
  },
  sameAs: [business.vkUrl, business.mapUrl],
  hasMap: business.mapUrl,
  potentialAction: {
    '@type': 'ReserveAction',
    target: business.bookingUrl,
  },
}

function App() {
  useEffect(refreshMotionAfterFonts, [])

  return (
    <>
      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <About />
        <Services />
        <Barbers />
        <FilmStripGallery />
        <BeforeAfter />
        <Reviews />
        <BookingCTA />
        <Contacts />
      </main>
      <Footer />
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
