// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword, updateProfile, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
export function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";
import { getFunctions } from "firebase/functions";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported, type Analytics } from "firebase/analytics";

// Your web app's Firebase configuration (from .env)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

// Analytics is deferred so it never competes with first paint.
export let analytics: Analytics | undefined;
if (typeof window !== "undefined") {
  window.addEventListener("load", () => {
    window.setTimeout(() => {
      isSupported()
        .then((ok) => {
          if (ok) analytics = getAnalytics(app);
        })
        .catch(() => undefined);
    }, 3000);
  });
}

// IndexedDB cache lets repeat visits render Firestore data instantly.
function createDb() {
  try {
    return initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
  } catch {
    return getFirestore(app);
  }
}
export const db = createDb();
export const auth = getAuth(app);
export const storage = getStorage(app);
export const functions = getFunctions(app);

export const isFirebaseConfigured = true;

// Auth function exports (for compatibility)
export { signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword, updateProfile };

const USER_ID_KEY = "tinkro_user_id";

export function getUserId(): string {
  let userId = localStorage.getItem(USER_ID_KEY);
  if (!userId) {
    userId = crypto.randomUUID();
    localStorage.setItem(USER_ID_KEY, userId);
  }
  return userId;
}
