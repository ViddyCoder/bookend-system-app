import { useEffect, useState } from 'react'
import { version } from '../package.json'

const CHECK_EVERY_MS = 30 * 60 * 1000 // while the app stays open

// Only the installed app checks: in a browser tab a normal refresh does the job.
const isInstalled = () =>
  window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true

/**
 * Checks version.json (written by the build, see vite.config.js) for a newer
 * deploy than the running page, when the app opens, when it comes back to the
 * foreground and every 30 minutes. Returns the new version, or null.
 * Only runs in the installed app's production build.
 */
export function useUpdateCheck() {
  const [newVersion, setNewVersion] = useState(null)

  useEffect(() => {
    if (!import.meta.env.PROD || !isInstalled()) return

    const check = async () => {
      try {
        const response = await fetch('./version.json', { cache: 'no-store' })
        if (!response.ok) return
        const latest = (await response.json()).version
        if (latest && latest !== version) setNewVersion(latest)
      } catch {
        // offline: try again next time
      }
    }
    const onVisible = () => document.visibilityState === 'visible' && check()

    check()
    const timer = setInterval(check, CHECK_EVERY_MS)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  return newVersion
}
