import { Component, type ReactNode } from 'react'
import i18n from '@/lib/i18n'

/** Lazy chunk yuklanmasa (offline) yoki render xatosi — tushunarli holat va qayta urinish */
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  componentDidCatch(error: Error) {
    console.error('[ENS] render error', error)
  }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="container-x flex min-h-[70vh] flex-col items-start justify-center pt-[var(--header-h)]">
        <p className="t-label text-amber">ERROR</p>
        <h1 className="t-h2 mt-4">{i18n.t('common.error')}</h1>
        <p className="mt-4 max-w-[50ch] text-muted">{navigator.onLine ? this.state.error.message : i18n.t('common.offline')}</p>
        <button type="button" onClick={() => window.location.reload()} className="t-label mt-8 h-11 rounded-[2px] border border-line-strong px-5 text-[14px] hover:border-amber hover:text-amber">
          {i18n.t('common.retry')}
        </button>
      </div>
    )
  }
}
