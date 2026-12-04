import { useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import type { Lang } from '@/data/types'
import { langFromPath, localePath } from '@/lib/routes'

/** Joriy til (URL'dan) va lokallashtirilgan yo'l yasovchi */
export function useLang() {
  const { pathname } = useLocation()
  const lang: Lang = langFromPath(pathname)
  const to = useCallback((path: string) => localePath(lang, path), [lang])
  return { lang, to }
}
