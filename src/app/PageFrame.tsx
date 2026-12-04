import { Suspense, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { useReducedMotion } from '@/hooks/useMedia'
import { Skeleton } from '@/components/ui'

const ease = [0.76, 0, 0.24, 1] as const

/** Sahifa almashishida chiziqli "sweep" o'tish: panel + yetakchi ko'k chiziq */
export function PageFrame({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()
  return (
    <motion.div initial="initial" animate="enter" exit="exit" className="relative">
      {!reduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[80] bg-surface"
          variants={{
            initial: { scaleX: 1, transformOrigin: '100% 50%' },
            enter: { scaleX: 0, transformOrigin: '100% 50%', transition: { duration: 0.65, ease, delay: 0.05 } },
            exit: { scaleX: 1, transformOrigin: '0% 50%', transition: { duration: 0.5, ease } },
          }}
        >
          <span className="absolute inset-y-0 right-0 w-px bg-accent shadow-[0_0_24px_rgba(47,140,255,0.8)]" />
          <span className="t-label absolute bottom-8 left-8 text-[10px] text-muted">ENERGY NEW STROY</span>
        </motion.div>
      )}
      <motion.div
        variants={{
          initial: { opacity: reduced ? 1 : 0 },
          enter: { opacity: 1, transition: { duration: 0.4, delay: 0.2 } },
          exit: { opacity: reduced ? 1 : 0.6, transition: { duration: 0.4 } },
        }}
      >
        <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
      </motion.div>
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
