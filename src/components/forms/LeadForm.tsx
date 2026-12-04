import { useId, useMemo, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { categories, voltageClasses } from '@/data/categories'
import { productBySlug } from '@/data/products'
import { useRequestList } from '@/store/useRequestList'
import { toast } from '@/store/useToast'
import { Button, Icon } from '@/components/ui'

const MAX_FILE = 20 * 1024 * 1024
const ALLOWED = ['pdf', 'dwg', 'dxf', 'doc', 'docx', 'xls', 'xlsx', 'zip', 'rar']
export const LEADS_STORAGE_KEY = 'ens-leads'

/** +998 90 123 45 67 ko'rinishida formatlash */
function formatPhone(v: string) {
  let d = v.replace(/\D/g, '').slice(0, 15)
  // "+" bilan boshlanmasa — mahalliy O'zbekiston raqami deb hisoblaymiz (90 123 45 67 → +998 90 123 45 67)
  if (d && !v.trim().startsWith('+') && !d.startsWith('998')) d = ('998' + d).slice(0, 12)
  if (d.startsWith('998')) {
    const p = [d.slice(0, 3), d.slice(3, 5), d.slice(5, 8), d.slice(8, 10), d.slice(10, 12)].filter(Boolean)
    return '+' + p.join(' ')
  }
  return d ? '+' + d : ''
}

export function LeadForm({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { t } = useTranslation()
  const uid = useId()
  const items = useRequestList((s) => s.items)
  const clearList = useRequestList((s) => s.clear)
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const hasList = items.length > 0

  const schema = useMemo(
    () =>
      z.object({
        name: z.string().trim().min(2, t('form.errors.name')).max(80, t('form.errors.name')),
        company: z.string().trim().max(120).optional(),
        phone: z
          .string()
          .trim()
          .refine((v) => {
            const d = v.replace(/\D/g, '')
            return (d.startsWith('998') && d.length === 12) || (!d.startsWith('998') && d.length >= 10 && d.length <= 15)
          }, t('form.errors.phone')),
        product: z.string().refine((v) => hasList || v.length > 0, t('form.errors.product')),
        message: z.string().max(2000, t('form.errors.message')).optional(),
      }),
    [t, hasList],
  )
  type Values = z.infer<typeof schema>

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), mode: 'onTouched', defaultValues: { name: '', company: '', phone: '', product: '', message: '' } })

  const onFile = (f: File | null) => {
    setFileError(null)
    if (!f) return setFile(null)
    const ext = f.name.split('.').pop()?.toLowerCase() ?? ''
    if (!ALLOWED.includes(ext)) {
      setFileError(t('form.errors.fileType'))
      return setFile(null)
    }
    if (f.size > MAX_FILE) {
      setFileError(t('form.errors.fileSize'))
      return setFile(null)
    }
    setFile(f)
  }

  const onSubmit = async (v: Values) => {
    if (fileError) return
    const payload = {
      ...v,
      file: file ? { name: file.name, size: file.size, type: file.type } : null,
      items: items.map((i) => ({ slug: i.slug, marking: productBySlug(i.slug)?.marking, qty: i.qty })),
      createdAt: new Date().toISOString(),
      page: window.location.pathname,
    }
    // TODO: API ulash — bu yerda POST /api/leads (multipart, fayl bilan) yuboriladi.
    await new Promise((r) => setTimeout(r, 700))
    console.info('[ENS] Lead (lokal, backend ulanmagan):', payload)
    try {
      const prev = JSON.parse(localStorage.getItem(LEADS_STORAGE_KEY) || '[]') as unknown[]
      localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify([...prev, payload]))
    } catch {
      /* storage to'la yoki yopiq */
    }
    toast({ title: t('toast.sent'), description: t('form.successText'), tone: 'success' })
    setSent(true)
    clearList()
    reset()
    setFile(null)
  }

  const field = (name: keyof Values, label: string, input: React.ReactNode, optional = false) => {
    const err = errors[name]?.message as string | undefined
    return (
      <div className="flex flex-col gap-2">
        <label htmlFor={`${uid}-${name}`} className="t-label flex items-center justify-between text-[10.5px] text-muted">
          <span>
            {label}
            {!optional && <span className="ml-1 text-amber" aria-hidden="true">*</span>}
          </span>
        </label>
        {input}
        <AnimatePresence>
          {err && (
            <motion.p id={`${uid}-${name}-err`} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-1.5 text-[13px] text-danger" role="alert">
              <Icon name="close" size={13} /> {err}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    )
  }
  const aria = (name: keyof Values) => ({
    id: `${uid}-${name}`,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${uid}-${name}-err` : undefined,
  })

  if (sent)
    return (
      <div className={clsx('relative flex min-h-[420px] flex-col items-start justify-center rounded-[4px] border border-line bg-surface p-8 md:p-12', className)} role="status" aria-live="polite">
        <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true">
          <motion.circle cx="60" cy="60" r="54" fill="none" stroke="var(--c-line)" strokeWidth="1" />
          <motion.path d="M6 60 H40" stroke="var(--c-accent)" strokeWidth="1.5" fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5 }} />
          <motion.path d="M40 60 L54 76 L86 42" stroke="var(--c-amber)" strokeWidth="2.5" fill="none" strokeLinecap="square" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.45, ease: [0.22, 1, 0.36, 1] }} />
          <motion.path d="M86 42 L114 42" stroke="var(--c-accent)" strokeWidth="1.5" fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 1 }} />
        </svg>
        <h3 className="t-h3 mt-8">{t('form.successTitle')}</h3>
        <p className="mt-3 max-w-[44ch] text-muted">{t('form.successText')}</p>
        <Button variant="ghost" className="mt-8" iconLeft="plus" onClick={() => setSent(false)}>
          {t('form.another')}
        </Button>
      </div>
    )

  const productOptions = (
    <>
      <option value="">{t('form.productPh')}</option>
      <optgroup label={t('categories.lep-tayanchlari.name')}>
        {voltageClasses.map((v) => (
          <option key={v} value={`lep-${v}`}>
            {t('categories.lep-tayanchlari.name')} {v} {t('common.unitKv')}
          </option>
        ))}
      </optgroup>
      <optgroup label={t('nav.catalog')}>
        {categories
          .filter((c) => c.slug !== 'lep-tayanchlari')
          .map((c) => (
            <option key={c.slug} value={c.slug}>
              {t(`categories.${c.slug}.name`)}
            </option>
          ))}
      </optgroup>
      <option value="other">{t('form.productOther')}</option>
    </>
  )

  return (
    <form id="lead-form" noValidate onSubmit={handleSubmit(onSubmit)} className={clsx('relative rounded-[4px] border border-line bg-surface p-6 md:p-10', className)} aria-label={t('form.title')}>
      <div className="mb-8 flex items-center justify-between">
        <p className="t-label text-[10.5px] text-accent">{t('form.title')}</p>
        <span className="t-mono text-[10.5px] text-muted">FORM / ENS-01</span>
      </div>

      {hasList && (
        <div className="mb-8 rounded-[2px] border border-amber/30 bg-[rgba(255,178,36,0.04)] p-4">
          <p className="t-label mb-3 text-[10px] text-amber">{t('form.requestItems')}</p>
          <ul className="flex flex-wrap gap-2">
            {items.map((i) => (
              <li key={i.slug} className="t-mono rounded-[2px] border border-line bg-bg px-2.5 py-1 text-[12px]">
                {productBySlug(i.slug)?.marking} <span className="text-muted">× {i.qty}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={clsx('grid gap-6', !compact && 'md:grid-cols-2')}>
        {field('name', t('form.name'), <input {...register('name')} {...aria('name')} autoComplete="name" placeholder={t('form.namePh')} className="field" />)}
        {field('company', t('form.company'), <input {...register('company')} {...aria('company')} autoComplete="organization" placeholder={t('form.companyPh')} className="field" />, true)}
        {field(
          'phone',
          t('form.phone'),
          <input
            {...register('phone', { onChange: (e) => setValue('phone', formatPhone(e.target.value)) })}
            {...aria('phone')}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder={t('form.phonePh')}
            className="field t-mono"
          />,
        )}
        {field(
          'product',
          t('form.product'),
          <div className="relative">
            <select {...register('product')} {...aria('product')} className="field appearance-none pr-10">
              {productOptions}
            </select>
            <Icon name="arrowDown" size={15} className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-muted" />
          </div>,
          hasList,
        )}
        <div className={clsx(!compact && 'md:col-span-2')}>
          {field('message', t('form.message'), <textarea {...register('message')} {...aria('message')} rows={4} placeholder={t('form.messagePh')} className="field resize-y" />, true)}
        </div>
        <div className={clsx('flex flex-col gap-2', !compact && 'md:col-span-2')}>
          <span className="t-label text-[10.5px] text-muted" id={`${uid}-file-label`}>
            {t('form.file')}
          </span>
          <div
            className={clsx(
              'bg-blueprint flex flex-col gap-3 rounded-[2px] border border-dashed p-4 sm:flex-row sm:items-center sm:justify-between',
              fileError ? 'border-danger' : 'border-line-strong',
            )}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              onFile(e.dataTransfer.files?.[0] ?? null)
            }}
          >
            <div className="flex min-w-0 items-center gap-3">
              <Icon name="file" className="shrink-0 text-muted" />
              {file ? (
                <span className="t-mono truncate text-[12.5px]">
                  {file.name} <span className="text-muted">· {(file.size / 1024 / 1024).toFixed(2)} MB</span>
                </span>
              ) : (
                <span className="text-[13.5px] text-muted">{t('form.fileHint')}</span>
              )}
            </div>
            <div className="flex shrink-0 gap-2">
              {file && (
                <Button variant="subtle" size="sm" onClick={() => onFile(null)} aria-label={t('form.fileRemove')} iconLeft="close">
                  {t('common.remove')}
                </Button>
              )}
              <Button variant="ghost" size="sm" iconLeft="plus" onClick={() => fileInput.current?.click()} aria-describedby={`${uid}-file-label`}>
                {t('form.fileChoose')}
              </Button>
              <input
                ref={fileInput}
                type="file"
                className="sr-only"
                tabIndex={-1}
                accept={ALLOWED.map((x) => '.' + x).join(',')}
                onChange={(e) => onFile(e.target.files?.[0] ?? null)}
                aria-labelledby={`${uid}-file-label`}
              />
            </div>
          </div>
          {fileError && (
            <p className="text-[13px] text-danger" role="alert">
              {fileError}
            </p>
          )}
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-4 border-t border-line pt-6 md:flex-row md:items-center md:justify-between">
        <p className="max-w-[52ch] text-[12.5px] text-muted">{t('form.privacy')}</p>
        <Button type="submit" size="lg" icon="arrowRight" magnetic disabled={isSubmitting}>
          {isSubmitting ? t('form.sending') : t('form.submit')}
        </Button>
      </div>
    </form>
  )
}
