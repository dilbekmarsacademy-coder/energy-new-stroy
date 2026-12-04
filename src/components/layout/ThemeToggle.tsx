import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { useUI } from '@/store/useUI'
import { Icon } from '@/components/ui'

/** Yorug' / qorong'u mavzu almashtirgich */
export function ThemeToggle({ className }: { className?: string }) {
  const { t } = useTranslation()
  const theme = useUI((s) => s.theme)
  const setTheme = useUI((s) => s.setTheme)
  const next = theme === 'dark' ? 'light' : 'dark'
  const label = next === 'light' ? t('nav.themeLight') : t('nav.themeDark')
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={label}
      title={label}
      className={clsx(
        'relative inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[2px] border border-line text-muted transition-colors hover:border-line-strong hover:text-text',
        className,
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ y: 14, opacity: 0, rotate: -40 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: -14, opacity: 0, rotate: 40 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="grid place-items-center"
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
