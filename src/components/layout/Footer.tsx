import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { categories } from '@/data/categories'
import { paths } from '@/lib/routes'
import { scrollToTop } from '@/lib/scroll'
import { useLang } from '@/hooks/useLang'
import { ButtonLink, DimensionDivider, Icon, Logo, type IconName } from '@/components/ui'

export function Footer() {
  const { t } = useTranslation()
  const { to } = useLang()
  const social: { icon: IconName; label: string; href: string }[] = [
    { icon: 'telegram', label: 'Telegram', href: '#TODO_REPLACE' },
    { icon: 'instagram', label: 'Instagram', href: '#TODO_REPLACE' },
    { icon: 'youtube', label: 'YouTube', href: '#TODO_REPLACE' },
    { icon: 'linkedin', label: 'LinkedIn', href: '#TODO_REPLACE' },
  ]
  const nav = [
    { to: paths.catalog, label: t('nav.catalog') },
    { to: paths.company, label: t('nav.company') },
    { to: paths.projects, label: t('nav.projects') },
    { to: paths.contact, label: t('nav.contact') },
  ]
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-line bg-[linear-gradient(180deg,transparent,rgb(var(--surface-rgb)/0.9))]">
      <div className="container-x pt-16 pb-8">
        <div className="grid-12 gap-y-12">
          <div className="col-span-12 lg:col-span-5">
            <Logo />
            <p className="mt-6 max-w-[42ch] text-muted">{t('footer.tagline')}</p>
            <div className="mt-8">
              <ButtonLink href="/catalog-ens.pdf" download variant="ghost" iconLeft="download">
                {t('footer.downloadPdf')}
              </ButtonLink>
            </div>
          </div>
          <div className="col-span-6 md:col-span-4 lg:col-span-2 lg:col-start-7">
            <p className="t-label mb-4 text-[10px] text-muted">{t('footer.navigation')}</p>
            <ul className="space-y-2.5">
              {nav.map((n) => (
                <li key={n.to}>
                  <Link to={to(n.to)} className="text-text/90 transition-colors hover:text-amber">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-span-6 md:col-span-4 lg:col-span-2">
            <p className="t-label mb-4 text-[10px] text-muted">{t('nav.catalog')}</p>
            <ul className="space-y-2.5">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link to={to(`${paths.catalog}?cat=${c.slug}`)} className="text-[15px] text-text/90 transition-colors hover:text-amber">
                    {t(`categories.${c.slug}.name`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-span-12 md:col-span-4 lg:col-span-2">
            <p className="t-label mb-4 text-[10px] text-muted">{t('footer.contacts')}</p>
            <ul className="space-y-3 text-[14px] text-text/90">
              <li className="flex gap-2.5"><Icon name="pin" size={16} className="mt-1 shrink-0 text-muted" />{t('footer.address')}</li>
              <li className="flex gap-2.5"><Icon name="phone" size={16} className="mt-1 shrink-0 text-muted" />{t('footer.phone')}</li>
              <li className="flex gap-2.5"><Icon name="mail" size={16} className="mt-1 shrink-0 text-muted" />{t('footer.email')}</li>
              <li className="flex gap-2.5"><Icon name="clock" size={16} className="mt-1 shrink-0 text-muted" />{t('footer.hours')}</li>
            </ul>
            <p className="t-label mt-6 mb-3 text-[10px] text-muted">{t('footer.social')}</p>
            <ul className="flex gap-2">
              {social.map((s) => (
                <li key={s.icon}>
                  <a href={s.href} aria-label={s.label} className="grid h-10 w-10 place-items-center rounded-[2px] border border-line text-muted transition-colors hover:border-amber hover:text-amber">
                    <Icon name={s.icon} size={17} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <DimensionDivider label="L = ENERGY NEW STROY" className="mt-20 mb-4" />
        <p className="font-display text-outline pointer-events-none text-center text-[11.4vw] leading-[0.85] font-bold whitespace-nowrap uppercase select-none" aria-hidden="true">
          Energy New Stroy
        </p>

        <div className="mt-10 flex flex-col gap-4 border-t border-line pt-6 text-[13px] text-muted md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {t('meta.legalName')}. {t('footer.rights')}
          </p>
          <button type="button" onClick={() => scrollToTop(false)} className="t-label inline-flex items-center gap-2 text-[10.5px] hover:text-amber">
            {t('footer.toTop')} <Icon name="arrowDown" size={14} className="rotate-180" />
          </button>
        </div>
      </div>
    </footer>
  )
}
