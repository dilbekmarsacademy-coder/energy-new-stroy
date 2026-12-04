import type { ReactNode } from 'react'
import { RevealText, SectionLabel } from '@/components/ui'

/** Ichki sahifalar sarlavhasi: mono yorliq + katta condensed sarlavha + lead */
export function PageHeader({ label, title, lead, children, id = 'page-title' }: { label: string; title: string; lead?: string; children?: ReactNode; id?: string }) {
  return (
    <div className="container-x pt-[calc(var(--header-h)+56px)] pb-10 md:pt-[calc(var(--header-h)+88px)] md:pb-14">
      <SectionLabel tone="accent">{label}</SectionLabel>
      <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end">
        <RevealText id={id} as="h1" text={title} immediate className="t-display lg:col-span-8" />
        {lead && <p className="max-w-[48ch] text-muted lg:col-span-4">{lead}</p>}
      </div>
      {children}
    </div>
  )
}
