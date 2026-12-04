import clsx from 'clsx'
import { productBySlug } from '@/data/products'
import { LazyBlueprintSketch as BlueprintSketch } from '@/components/three/lazy'

/** Blueprint uslubidagi bo'sh kadr (TODO_REPLACE: haqiqiy rasm). Hover'da o'lcham chiziqlari paydo bo'ladi. */
export function BlueprintFrame({ previewSlug, title, meta, index, className, image }: { previewSlug: string; title: string; meta: string; index: string; className?: string; image?: string | null }) {
  const p = productBySlug(previewSlug)
  return (
    <figure className={clsx('group/fr relative isolate overflow-hidden rounded-[4px] border border-line bg-surface', className)}>
      <div className="bg-blueprint absolute inset-0" aria-hidden="true" />
      {image ? (
        <img src={image} alt={title} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        p && (
          <div className="absolute inset-[14%] opacity-70 transition-[opacity,transform] duration-700 ease-[var(--ease-out)] group-hover/fr:scale-[1.03] group-hover/fr:opacity-100">
            <BlueprintSketch params={p.generatorParams} />
          </div>
        )
      )}
      {/* burchak belgilari */}
      {['top-3 left-3 border-t border-l', 'top-3 right-3 border-t border-r', 'bottom-3 left-3 border-b border-l', 'bottom-3 right-3 border-r border-b'].map((c) => (
        <span key={c} aria-hidden="true" className={clsx('absolute h-4 w-4 border-accent/50', c)} />
      ))}
      {/* o'lcham chiziqlari (hover) */}
      <span aria-hidden="true" className="absolute top-8 right-10 left-10 flex items-center text-amber/80 opacity-0 transition-all duration-500 group-hover/fr:top-6 group-hover/fr:opacity-100">
        <span className="h-2.5 w-px bg-current" />
        <span className="h-px flex-1 bg-current" />
        <span className="t-mono px-2 text-[10px]">L</span>
        <span className="h-px flex-1 bg-current" />
        <span className="h-2.5 w-px bg-current" />
      </span>
      <span aria-hidden="true" className="absolute top-12 bottom-16 left-8 flex flex-col items-center text-amber/80 opacity-0 transition-all duration-500 group-hover/fr:left-6 group-hover/fr:opacity-100">
        <span className="h-px w-2.5 bg-current" />
        <span className="w-px flex-1 bg-current" />
        <span className="t-mono py-2 text-[10px]">H</span>
        <span className="w-px flex-1 bg-current" />
        <span className="h-px w-2.5 bg-current" />
      </span>
      <span className="t-mono absolute top-5 right-6 text-[10.5px] text-muted">{index}</span>
      <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-[rgb(var(--bg-rgb)/0.92)] to-transparent p-5 pt-12">
        <span>
          <span className="block text-[15px] text-text">{title}</span>
          <span className="t-label mt-1 block text-[10px] text-muted">{meta}</span>
        </span>
        <span className="t-label rounded-[2px] border border-dashed border-line-strong px-2 py-1 text-[9.5px] text-muted">TODO_REPLACE</span>
      </figcaption>
    </figure>
  )
}
