import { db } from '../firebase';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
} from 'firebase/firestore';

const CAPY_STATE_COLLECTION = 'capyState';

/**
 * Get or create a persistent user id (stored in localStorage).
 * Used to scope capy state per browser/user without auth.
 */
export function getOrCreateUserId() {
  const key = 'capy_user_id';
  let userId = localStorage.getItem(key);
  if (!userId) {
    userId = `user_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    localStorage.setItem(key, userId);
  }
  return userId;
}

/**
 * Reference to the current user's capy state document.
 */
export function capyStateDocRef(userId) {
  return doc(db, CAPY_STATE_COLLECTION, userId);
}

/**
 * Get current capy state from Firestore (petCount, mood, selectedCapyId).
 */
export async function getCapyState(userId) {
  const ref = capyStateDocRef(userId);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    return { id: snap.id, ...snap.data() };
  }
  return null;
}

/**
 * Set full capy state (overwrites existing document).
 */
export async function setCapyState(userId, data) {
  const ref = capyStateDocRef(userId);
  await setDoc(ref, {
    ...data,
    updatedAt: new Date().toISOString(),
  });
}

/**
 * Update only provided fields in capy state.
 */
export async function updateCapyState(userId, updates) {
  const ref = capyStateDocRef(userId);
  await updateDoc(ref, {
    ...updates,
    updatedAt: new Date().toISOString(),
  });
}

/**
 * Subscribe to real-time capy state changes.
 * @param {string} userId
 * @param {(data) => void} callback - receives { id, ...data } or null
 * @returns {() => void} unsubscribe function
 */
export function subscribeCapyState(userId, callback) {
  const ref = capyStateDocRef(userId);
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        callback({ id: snap.id, ...snap.data() });
      } else {
        callback(null);
      }
    },
    (err) => {
      console.error('Firestore capy state subscription error:', err);
      callback(null);
    }
  );
}
