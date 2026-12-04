import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import '@fontsource/barlow-condensed/latin-500.css'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/barlow-condensed/latin-ext-600.css'
import '@fontsource/roboto-condensed/cyrillic-500.css'
import '@fontsource/roboto-condensed/cyrillic-600.css'
import '@fontsource/roboto-condensed/cyrillic-700.css'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/cyrillic-400.css'
import '@fontsource/inter/cyrillic-500.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import '@fontsource/jetbrains-mono/latin-500.css'
import '@fontsource/jetbrains-mono/cyrillic-400.css'
import '@fontsource/jetbrains-mono/cyrillic-500.css'
import '@/styles/index.css'

// @react-three/fiber v8 ichida THREE.Clock ishlatiladi; three r18x undan "deprecated" ogohlantirishini chiqaradi.
// Bu kutubxona ichki ogohlantirishi (funksionallikka ta'sir qilmaydi) — faqat shu bitta xabar filtrlanadi.
// TODO: @react-three/fiber v9+ (React 19) ga o'tilganda bu filtrni olib tashlang.
{
  const warn = console.warn.bind(console)
  console.warn = (...args: unknown[]) => {
    if (typeof args[0] === 'string' && args[0].startsWith('THREE.Clock: This module has been deprecated')) return
    warn(...args)
  }
}
import { i18nReady } from '@/lib/i18n'
import { App } from '@/app/App'

// Faol til (ru/en bo'lsa) yuklanmaguncha render qilmaymiz — matn "miltillashi" bo'lmasin
await i18nReady

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>,
)
