import { lazy, useEffect } from 'react'
import { useLocation, useRoutes, type RouteObject } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { scrollToTop, ScrollTrigger } from '@/lib/scroll'
import { PageFrame } from './PageFrame'

const Home = lazy(() => import('@/pages/Home'))
const Catalog = lazy(() => import('@/pages/Catalog'))
const ProductPage = lazy(() => import('@/pages/Product'))
const Company = lazy(() => import('@/pages/Company'))
const Projects = lazy(() => import('@/pages/Projects'))
const Contact = lazy(() => import('@/pages/Contact'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const Dev3D = lazy(() => import('@/pages/Dev3D'))

const pageRoutes: RouteObject[] = [
  { index: true, element: <Home /> },
  { path: 'katalog', element: <Catalog /> },
  { path: 'katalog/:category/:slug', element: <ProductPage /> },
  { path: 'kompaniya', element: <Company /> },
  { path: 'loyihalar', element: <Projects /> },
  { path: 'aloqa', element: <Contact /> },
  { path: 'dev/3d', element: <Dev3D /> },
  { path: '*', element: <NotFound /> },
]

const routes: RouteObject[] = [
  { path: '/ru', children: pageRoutes },
  { path: '/en', children: pageRoutes },
  { path: '/', children: pageRoutes },
]

export function AppRoutes() {
  const location = useLocation()
  const element = useRoutes(routes, location)

  useEffect(() => {
    // yangi sahifa: ScrollTrigger o'lchamlarini yangilash, fokusni asosiy kontentga
    const t = setTimeout(() => {
      ScrollTrigger.refresh()
      if (location.hash) {
        document.querySelector(location.hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }, 900)
    return () => clearTimeout(t)
  }, [location.pathname, location.hash])

  return (
    <AnimatePresence
      mode="wait"
      onExitComplete={() => {
        scrollToTop(true)
        document.getElementById('main')?.focus({ preventScroll: true })
      }}
    >
      <PageFrame key={location.pathname}>{element}</PageFrame>
    </AnimatePresence>
  )
}
