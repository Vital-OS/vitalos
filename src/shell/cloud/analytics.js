// Analytics — Firebase GA4 + PostHog, lazy initialisiert.
// Aktiv nur wenn die jeweiligen Env-Keys gesetzt sind (VITE_GA_MEASUREMENT_ID,
// VITE_POSTHOG_KEY). Ohne Keys bleibt alles ein No-Op — kein Script-Tag,
// kein Netzwerk-Request, kein Fehler im Dev-Local-Mode.
//
// Aufruf: initAnalytics() einmalig in main.jsx; danach trackPageView() /
// trackEvent() von überall.

import { app } from './firebase.js'

let gaInitialized = false
let posthogInitialized = false
let analyticsInstance = null
let posthogInstance = null

// Fuel's AI retry wrapper uses this shared instance in shell builds.
// Standalone Fuel registers its own cookieless instance in main.jsx.
const POSTHOG_GLOBAL_KEY = '__vitalos_posthog_instance__'

function gaMeasurementId() {
  return import.meta.env.VITE_GA_MEASUREMENT_ID || null
}

function posthogKey() {
  return import.meta.env.VITE_POSTHOG_KEY || null
}

function posthogHost() {
  return import.meta.env.VITE_POSTHOG_HOST || 'https://eu.i.posthog.com'
}

/** Einmalig beim App-Start aufrufen. Idempotent. */
export async function initAnalytics() {
  const mid = gaMeasurementId()
  if (mid && !gaInitialized) {
    try {
      const { getAnalytics, isSupported, setAnalyticsCollectionEnabled } = await import('firebase/analytics')
      if (await isSupported()) {
        analyticsInstance = getAnalytics(app)
        // GA4: IP-Anonymisierung ist bei GA4 default; Consent-Mode v2 optional.
        setAnalyticsCollectionEnabled(analyticsInstance, true)
        gaInitialized = true
        console.info('[analytics] Firebase GA4 aktiv:', mid)
      }
    } catch (err) {
      console.warn('[analytics] GA4 init fehlgeschlagen:', err?.message || err)
    }
  }

  const pkey = posthogKey()
  if (pkey && !posthogInitialized) {
    try {
      const { default: posthog } = await import('posthog-js')
      posthog.init(pkey, {
        api_host: posthogHost(),
        person_profiles: 'identified_only', // nur eingeloggte User mit ID
        capture_pageview: false,            // wir rufen trackPageView manuell
        capture_pageleave: true,
        disable_session_recording: true,    // Privacy: kein Recording in v1
        autocapture: false,                 // kein Autocapture, nur explizite Events
        persistence: 'memory',              // kein Cookie — Session-only
      })
      posthogInstance = posthog
      if (typeof window !== 'undefined') {
        globalThis[POSTHOG_GLOBAL_KEY] = posthog
      }
      posthogInitialized = true
      console.info('[analytics] PostHog aktiv:', posthogHost())
    } catch (err) {
      console.warn('[analytics] PostHog init fehlgeschlagen:', err?.message || err)
    }
  }
}

/** Seitenaufruf tracken (Tab-Wechsel in der Shell). */
export function trackPageView(path, title) {
  const page = path || (typeof location !== 'undefined' ? location.pathname + location.hash : '/')
  const pageTitle = title || (typeof document !== 'undefined' ? document.title : '')

  if (gaInitialized && analyticsInstance) {
    import('firebase/analytics').then(({ logEvent }) => {
      logEvent(analyticsInstance, 'page_view', {
        page_path: page,
        page_title: pageTitle,
      })
    }).catch(() => {})
  }

  if (posthogInitialized && posthogInstance) {
    posthogInstance.capture('$pageview', {
      $current_url: typeof location !== 'undefined' ? location.href : page,
      page_path: page,
      page_title: pageTitle,
    })
  }
}

/** Custom Event an beide Backends senden. */
export function trackEvent(name, properties = {}) {
  if (gaInitialized && analyticsInstance) {
    import('firebase/analytics').then(({ logEvent }) => {
      logEvent(analyticsInstance, name, properties)
    }).catch(() => {})
  }

  if (posthogInitialized && posthogInstance) {
    posthogInstance.capture(name, properties)
  }
}

/** eingeloggten User identifizieren (nach Auth-Login). */
export function identifyUser(uid, properties = {}) {
  if (posthogInitialized && posthogInstance && uid) {
    posthogInstance.identify(uid, properties)
  }
  // GA4: user_id setzen für cross-device
  if (gaInitialized && analyticsInstance && uid) {
    import('firebase/analytics').then(({ setUserId }) => {
      setUserId(analyticsInstance, uid)
    }).catch(() => {})
  }
}

/** User bei Logout zurücksetzen. */
export function resetAnalyticsUser() {
  if (posthogInitialized && posthogInstance) {
    posthogInstance.reset()
  }
}

/** Status für Debug/Settings-Anzeige. */
export function analyticsStatus() {
  return {
    ga4: gaInitialized ? gaMeasurementId() : null,
    posthog: posthogInitialized ? { host: posthogHost(), keyPrefix: (posthogKey() || '').slice(0, 8) + '…' } : null,
  }
}
