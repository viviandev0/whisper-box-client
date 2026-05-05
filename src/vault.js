/**
 * vault.js
 * Handles the secure local storage of the user's RSA Private Key.
 */

const DB_NAME = 'WhisperVault';
const STORE_NAME = 'keys';

export async function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = (e) => {
      e.target.result.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function savePrivateKey(key) {
  const db = await initDB();
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(key, 'self-private-key');
    tx.oncomplete = () => resolve();
  });
}

export async function getPrivateKey() {
  const db = await initDB();
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const request = tx.objectStore(STORE_NAME).get('self-private-key');
    request.onsuccess = () => resolve(request.result);
  });
}