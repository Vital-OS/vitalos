import { DESIGNS, readDesign } from '../../../src/apps/plan/training/6pack/skills/designs/index.js'

/** Resolve skills:design for theming SessionGate (tokens only, no Shadow-DOM mount). */
export function resolveSkillsDesignTheme(designId = readDesign()) {
  if (!designId || designId === 'classic') {
    return { id: 'classic', name: 'Original', bg: null, accent: null, accent2: null, fonts: null }
  }
  const design = DESIGNS.find((item) => item.id === designId)
  if (!design) {
    return { id: 'classic', name: 'Original', bg: null, accent: null, accent2: null, fonts: null }
  }
  const [bg, accent, accent2] = design.swatch || [design.bg, null, null]
  return {
    id: design.id,
    name: design.name,
    bg: design.bg || bg,
    accent: accent || null,
    accent2: accent2 || null,
    fonts: design.fonts || null,
  }
}

export function skillsDesignCssVars(theme) {
  if (!theme || theme.id === 'classic') return undefined
  return {
    '--skills-design-bg': theme.bg,
    '--skills-design-accent': theme.accent,
    '--skills-design-accent-2': theme.accent2,
    '--skills-design-card': theme.bg,
    '--skills-design-ink': theme.id === 'c' ? '#1a1520' : '#f4f4f0',
    '--skills-design-dim': theme.id === 'c' ? 'rgba(26,21,32,0.55)' : 'rgba(244,244,240,0.55)',
  }
}

export function ensureSkillsDesignFonts(theme) {
  if (!theme?.fonts || theme.id === 'classic') return
  const id = `skills-font-gate-${theme.id}`
  if (typeof document === 'undefined' || document.getElementById(id)) return
  const link = document.createElement('link')
  link.id = id
  link.rel = 'stylesheet'
  link.href = theme.fonts
  document.head.appendChild(link)
}
