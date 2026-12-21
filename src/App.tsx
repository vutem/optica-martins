import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import hero from './assets/img/hero.jpg'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { Loader } from './components/layout/Loader'
import { Panels } from './components/layout/Panels'
import { ease } from './lib/motion'
import { RouterProvider, scrollToSection, useRouter } from './lib/router'
import { Home } from './pages/Home'
import { LegalPage } from './pages/LegalPage'
import { ProductPage } from './pages/ProductPage'
import { WatchesPage } from './pages/WatchesPage'
import { ShopProvider } from './store/shop'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider>
        <ShopProvider>
          <Shell />
        </ShopProvider>
      </RouterProvider>
    </MotionConfig>
  )
}

function Shell() {
  const { route } = useRouter()
  const [imgReady, setImgReady] = useState(false)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const img = new Image()
    img.onload = img.onerror = () => setImgReady(true)
    img.src = hero
  }, [])

  const pageKey = route.name === 'product' ? `p-${route.slug}` : route.name

  // rolagem: seção da home ou topo da página
  useEffect(() => {
    if (route.name !== 'home') {
      scrollTo({ top: 0 })
      return
    }
    if (!route.section) return
    const t = setTimeout(() => scrollToSection(route.section!), 60)
    return () => clearTimeout(t)
  }, [route])

  return (
    <>
      <Loader ready={imgReady} onDone={() => setStarted(true)} />
      <a href="#colecao" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-ice focus:px-4 focus:py-2 focus:text-ink">Pular para a coleção</a>
      <Header />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={pageKey}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.6, ease }}
        >
          {route.name === 'home' && <Home started={started} />}
          {route.name === 'product' && <ProductPage slug={route.slug} />}
          {route.name === 'privacy' && <LegalPage kind="privacy" />}
          {route.name === 'terms' && <LegalPage kind="terms" />}
          {route.name === 'watches' && <WatchesPage />}
        </motion.main>
      </AnimatePresence>
      <Footer />
      <Panels />
    </>
  )
}
