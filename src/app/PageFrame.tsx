import { Suspense, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { useReducedMotion } from '@/hooks/useMedia'
import { Skeleton } from '@/components/ui'

/** Sahifa almashishida chiziqli "sweep" o'tish: panel + yetakchi ko'k chiziq */
/** Sahifa almashishi: qisqa va yumshoq fade (kutib qolmaslik uchun) */
export function PageFrame({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className="relative"
      initial={{ opacity: reduced ? 1 : 0 }}
      animate={{ opacity: 1, transition: { duration: 0.18 } }}
      exit={{ opacity: reduced ? 1 : 0, transition: { duration: 0.12 } }}
    >
      <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
    </motion.div>
  )
}

export function PageSkeleton() {
  return (
    <div className="container-x pt-[calc(var(--header-h)+48px)] pb-24">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-6 h-24 w-3/4" />
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        <Skeleton className="h-64" label="ENS" />
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    </div>
  )
}
