import { initializeApp, getApps, getApp } from "firebase/app";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider, browserLocalPersistence, setPersistence } from "firebase/auth";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";
import { firebaseConfig } from "./firebase.config.js";

const alreadyInit = getApps().length > 0
const app = alreadyInit ? getApp() : initializeApp(firebaseConfig);
const isClientBuild = import.meta.env.VITE_APP_MODE === "client";

// App Check: seit Juli 2026 von Google für Firebase AI Logic (Vertex AI) erzwungen —
// ohne Debug-Token (dev) bzw. reCAPTCHA-Provider (prod) schlagen Vertex-AI-Calls mit 403 fehl.
// Im lokalen Coach-Build läuft Vertex über das lokale Backend; dort erzeugt
// App Check nur 403-Noise im Browser, weil kein Cloud-Client-Flow aktiv ist.
if (!alreadyInit && isClientBuild) {
  if (import.meta.env.DEV) {
    self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
  }
  const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;
  if (siteKey) {
    initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(siteKey),
      isTokenAutoRefreshEnabled: true,
    });
  }
}

export const db = alreadyInit
  ? getFirestore(app)
  : initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });

export const auth = getAuth(app);
// Wie src/apps/plan (dort läuft der Popup-Login auf iOS): Persistence früh festlegen. Vermutung: die
// asynchrone Persistence-Init lässt signInWithPopup sein Fenster erst nach dem Klick-Tick öffnen.
setPersistence(auth, browserLocalPersistence).catch(() => {});
export const googleProvider = new GoogleAuthProvider();

// Vertex AI initialization
import { getVertexAI } from "firebase/vertexai";
export const vertexAI = getVertexAI(app);

// FCM Initialization
import { getMessaging, isSupported as isMessagingSupported } from "firebase/messaging";

let messagingPromise;
export function getMessagingIfSupported() {
  if (!messagingPromise) {
    messagingPromise = Promise.resolve()
      .then(() => typeof window !== "undefined" && "serviceWorker" in navigator
        ? isMessagingSupported()
        : false)
      .then((supported) => supported ? getMessaging(app) : null)
      .catch(() => null);
  }
  return messagingPromise;
}
