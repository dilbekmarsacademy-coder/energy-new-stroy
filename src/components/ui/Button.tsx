import { forwardRef, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { useMagnetic } from '@/hooks/useMagnetic'
import { Icon, type IconName } from './Icon'

type Variant = 'primary' | 'ghost' | 'link' | 'subtle'
type Size = 'sm' | 'md' | 'lg'

interface Common {
  variant?: Variant
  size?: Size
  icon?: IconName
  iconLeft?: IconName
  magnetic?: boolean
  className?: string
  children?: ReactNode
}

const base =
  'group/btn relative inline-flex items-center justify-center gap-2.5 font-sans font-semibold uppercase tracking-[0.04em] select-none transition-[background,color,border-color,box-shadow] duration-300 ease-[var(--ease-out)] disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap'

const variants: Record<Variant, string> = {
  primary:
    'bg-accent text-bg border border-accent hover:bg-amber hover:border-amber hover:shadow-[0_0_0_6px_rgba(255,178,36,0.12)]',
  ghost:
    'border border-line-strong text-text bg-transparent hover:border-amber hover:text-amber hover:bg-[rgba(255,178,36,0.04)]',
  link: 'text-text px-0! py-0! border-b border-transparent hover:text-amber hover:border-amber rounded-none',
  subtle: 'border border-line text-muted hover:text-text hover:border-line-strong bg-surface',
}
const sizes: Record<Size, string> = {
  sm: 'h-11 px-4 text-[14px] rounded-[4px]',
  md: 'h-12 px-6 text-[15px] rounded-[4px]',
  lg: 'h-14 px-8 text-[16px] rounded-[4px]',
}

function Inner({ icon, iconLeft, children }: Pick<Common, 'icon' | 'iconLeft' | 'children'>) {
  return (
    <>
      {iconLeft && <Icon name={iconLeft} size={16} />}
      {children && <span className="relative">{children}</span>}
      {icon && (
        <Icon
          name={icon}
          size={16}
          className="transition-transform duration-500 ease-[var(--ease-out)] group-hover/btn:translate-x-0.5"
        />
      )}
    </>
  )
}

export const Button = forwardRef<HTMLButtonElement, Common & ButtonHTMLAttributes<HTMLButtonElement>>(
  function Button({ variant = 'primary', size = 'md', icon, iconLeft, magnetic = false, className, children, ...rest }, fwd) {
    const local = useRef<HTMLButtonElement | null>(null)
    useMagnetic(local, 0.25, magnetic)
    return (
      <button
        ref={(el) => {
          local.current = el
          if (typeof fwd === 'function') fwd(el)
          else if (fwd) (fwd as React.MutableRefObject<HTMLButtonElement | null>).current = el
        }}
        type={rest.type ?? 'button'}
        className={clsx(base, variants[variant], variant !== 'link' && sizes[size], variant === 'link' && 'text-[15px] font-semibold', className)}
        {...rest}
      >
        <Inner icon={icon} iconLeft={iconLeft}>
          {children}
        </Inner>
      </button>
    )
  },
)

export function ButtonLink({
  to,
  href,
  variant = 'primary',
  size = 'md',
  icon,
  iconLeft,
  magnetic = false,
  className,
  children,
  ...rest
}: Common & { to?: string; href?: string; download?: boolean | string; target?: string; rel?: string; 'aria-label'?: string; onClick?: () => void }) {
  const ref = useRef<HTMLAnchorElement>(null)
  useMagnetic(ref, 0.25, magnetic)
  const cls = clsx(base, variants[variant], variant !== 'link' && sizes[size], variant === 'link' && 'text-[15px] font-semibold', className)
  if (to)
    return (
      <Link ref={ref} to={to} className={cls} {...rest}>
        <Inner icon={icon} iconLeft={iconLeft}>
          {children}
        </Inner>
      </Link>
    )
  return (
    <a ref={ref} href={href} className={cls} {...rest}>
      <Inner icon={icon} iconLeft={iconLeft}>
        {children}
      </Inner>
    </a>
  )
}

/** Ikonkali tugma. `text` berilsa — katta ekranda (xl) ikonka yonida yozuv ham ko'rinadi */
export const IconButton = forwardRef<
  HTMLButtonElement,
  { icon: IconName; label: string; active?: boolean; size?: number; text?: string } & ButtonHTMLAttributes<HTMLButtonElement>
>(function IconButton({ icon, label, active, size = 40, text, className, ...rest }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      className={clsx(
        'inline-flex shrink-0 items-center justify-center gap-2 rounded-[4px] border transition-colors duration-300',
        text && 'xl:justify-start xl:px-2.5',
        active ? 'border-accent bg-[rgba(47,140,255,0.12)] text-accent' : 'border-line text-muted hover:border-line-strong hover:text-text',
        className,
      )}
      style={{ minWidth: size, height: size }}
      {...rest}
    >
      <Icon name={icon} size={20} />
      {text && <span className="hidden text-[14px] font-medium whitespace-nowrap xl:inline">{text}</span>}
    </button>
  )
})
