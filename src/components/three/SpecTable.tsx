import { useTranslation } from 'react-i18next'
import clsx from 'clsx'
import type { Product } from '@/data/types'
import { specRows } from '@/lib/format'
import { useLang } from '@/hooks/useLang'

/** Katalog jadvali formatidagi parametrlar (3D uchun matnli muqobil ham) */
export function SpecTable({ product, className, caption, compact = false }: { product: Product; className?: string; caption?: string; compact?: boolean }) {
  const { t } = useTranslation()
  const { lang } = useLang()
  const rows = specRows(product, t, lang)
  return (
    <table className={clsx('w-full border-collapse text-left', className)}>
      {caption && <caption className="sr-only">{caption}</caption>}
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} className="border-b border-line align-top last:border-b-0">
            <th scope="row" className={clsx('pr-4 font-normal text-muted', compact ? 'py-2 text-[15px]' : 'py-3 text-[16px]')}>
              {r.label}
              {r.ru && <span className="t-mono mt-0.5 block text-[13px] text-subtle">{r.ru}</span>}
            </th>
            <td className={clsx('t-mono text-right text-text', compact ? 'py-2 text-[14px]' : 'py-3 text-[15px]', r.key === 'note' && 'text-left font-sans text-[15px] text-muted')}>
              {r.value}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
