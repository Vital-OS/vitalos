import { useEffect } from 'react'

const PAPER = '#f6f6f2'

/**
 * Game/Door-v2 Raster: Shell übernimmt Papier-Hintergrund + theme-color,
 * solange der Tab aktiv ist (embedded Views setzen das bewusst nicht selbst).
 */
export function useRasterShellSkin(active) {
  useEffect(() => {
    if (!active || typeof document === 'undefined') return undefined
    const root = document.documentElement
    const body = document.body
    const shell = document.querySelector('.app-shell')
    const meta = document.querySelector('meta[name="theme-color"]')
    const prev = {
      skin: root.dataset.shellSkin,
      html: root.style.background,
      body: body.style.background,
      shell: shell?.style.background || '',
      meta: meta?.getAttribute('content'),
    }
    root.dataset.shellSkin = 'raster'
    root.style.background = PAPER
    body.style.background = PAPER
    if (shell) shell.style.background = PAPER
    meta?.setAttribute('content', PAPER)
    return () => {
      if (prev.skin) root.dataset.shellSkin = prev.skin
      else delete root.dataset.shellSkin
      root.style.background = prev.html
      body.style.background = prev.body
      if (shell) shell.style.background = prev.shell
      const themeBg = getComputedStyle(root).getPropertyValue('--bg').trim()
      if (meta) meta.setAttribute('content', themeBg || prev.meta || '')
    }
  }, [active])
}
