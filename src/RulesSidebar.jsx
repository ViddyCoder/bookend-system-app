import { useEffect } from 'react'
import { marked } from 'marked'
// Built into the page (?raw), like the dictionaries.
import rulesMarkdown from './assets/bookend-system.md?raw'

// The doc is our own file, so rendering its HTML directly is safe.
const rulesHtml = marked.parse(rulesMarkdown)

/** Slide-out panel on the left showing bookend-system.md. */
export function RulesSidebar({ open, onClose }) {
  // Escape closes the panel
  useEffect(() => {
    if (!open) return
    const onKeyDown = e => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  return (
    <>
      <div className={`sidebar-backdrop${open ? ' open' : ''}`} onClick={onClose} />
      <aside id="rules-sidebar" className={`sidebar${open ? ' open' : ''}`} inert={!open} aria-label="Rules">
        <div className="sidebar-header">
          <span>Rules</span>
          <button type="button" className="sidebar-close" onClick={onClose} aria-label="Close rules">
            ×
          </button>
        </div>
        <div className="sidebar-content" dangerouslySetInnerHTML={{ __html: rulesHtml }} />
      </aside>
    </>
  )
}
