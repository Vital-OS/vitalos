import { initializeApp, getApps, getApp } from "firebase/app";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider, browserLocalPersistence, setPersistence } from "firebase/auth";
import { isSupported, getMessaging } from "firebase/messaging";
import { getVertexAI as createVertexAI } from "firebase/vertexai";
import { config } from "@firebase-config";
import { isCapacitorNative, resolveShellAuthDomain } from "./authDomain.js";

// Same-origin nur auf der Allowlist (Redirect-URI belegt). Localhost, Preview-
// Channels, andere Domains und Capacitor behalten fitness-aos.firebaseapp.com.
const pageHost = typeof location !== "undefined" ? location.hostname : "";
const resolvedAuthDomain = resolveShellAuthDomain(config.authDomain, pageHost, {
  native: isCapacitorNative(),
});
const appConfig = { ...config, authDomain: resolvedAuthDomain };

// Guard gegen Doppel-Init: im Local-Build können Sub-Repo-firebase.js-Module
// (journal/habits) vor diesem Modul evaluieren — dann existiert die App schon
// und initializeFirestore() mit eigenen Optionen würde werfen (Tab-Hänger).
const alreadyInit = getApps().length > 0;
export const app = alreadyInit ? getApp() : initializeApp(appConfig);

// Firestore with IndexedDB-backed persistent cache.
// Reads served from cache while offline; writes queued locally and
// flushed when connectivity returns. Multi-tab safe.
//
// Note: This enables an offline-first UX for the shell/PWA. Writes made
// while offline are stored in the local IndexedDB queue and will be
// synchronized when connectivity is restored. No additional queue
// management is required here — Firestore handles it internally.
export const db = alreadyInit
  ? getFirestore(app)
  : initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    });

export const auth = getAuth(app);
// Keep user signed in across reloads — needed for PWA offline UX.
setPersistence(auth, browserLocalPersistence).catch(() => {});

export const googleProvider = new GoogleAuthProvider();

// src/apps/fuel (seit a87a883) importiert authDomain für die iOS-Redirect-Prüfung
// (sameSiteAuth). Wert ist die Domain, mit der diese App initialisiert wurde.
export const authDomain = app.options?.authDomain ?? resolvedAuthDomain;

// Vertex AI — fuel-dev (ScannerModal, LogView, MicrosAiCoach) erwartet diesen
// Export, da deren firebase.js im Firebase-Build hierauf umgeleitet wird.
export const vertexAI = createVertexAI(app);
// src/apps/fitness Firebase-Layer importiert im Shell-Build weiterhin getVertexAI
// aus ../firebase.js. Die Shell stellt deshalb denselben Entry-Point bereit.
export function getVertexAI() {
  return vertexAI;
}

// Messaging ist nicht in jedem Kontext verfügbar (z.B. Safari < 16.4, kein
// installiertes PWA-Icon) — isSupported() vorher prüfen, sonst wirft
// getMessaging() in nicht unterstützten Browsern.
// Fuel imports the instance as a live binding; shell callers await the getter.
export let messaging = null;
export async function getMessagingIfSupported() {
  if (messaging) return messaging;
  if (!(await isSupported())) return null;
  messaging = getMessaging(app);
  return messaging;
}
// Prepare Fuel's compatible export without throwing during app startup on
// unsupported/private browsers. Explicit callers can still surface failures.
getMessagingIfSupported().catch(() => {});
