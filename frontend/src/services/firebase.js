import { initializeApp } from 'firebase/app'
import { getFirestore, doc, onSnapshot, collection, query, orderBy } from 'firebase/firestore'
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth'

const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
}

const app  = initializeApp(firebaseConfig)
export const db   = getFirestore(app)
export const auth = getAuth(app)

// ── Anonymous Auth ─────────────────────────────────────────────────────────
export async function signInAnon() {
  try {
    const cred = await signInAnonymously(auth)
    return cred.user.uid
  } catch (e) {
    console.error('Auth error:', e)
    return null
  }
}

export function onAuthChange(cb) {
  return onAuthStateChanged(auth, cb)
}

// ── Firestore Listeners ────────────────────────────────────────────────────
export function subscribeKPIs(venueId, cb) {
  const ref = doc(db, 'venues', venueId, 'kpis', 'current')
  return onSnapshot(ref, snap => snap.exists() && cb(snap.data()))
}

export function subscribePhase(venueId, cb) {
  const ref = doc(db, 'venues', venueId, 'meta', 'phase')
  return onSnapshot(ref, snap => snap.exists() && cb(snap.data()))
}

export function subscribePing(venueId, pingId, cb) {
  const ref = doc(db, 'venues', venueId, 'sos_pings', pingId)
  return onSnapshot(ref, snap => snap.exists() && cb(snap.data()))
}
