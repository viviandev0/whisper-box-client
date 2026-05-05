/**
 * crypto.js
 * Core logic for Key Generation and Encryption.
 */

// 1. Generate RSA Key Pair for the User
export async function generateIdentity() {
  const keyPair = await window.crypto.subtle.generateKey(
    {
      name: "RSA-OAEP",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256",
    },
    true, // extractable (so we can save the private key to IndexedDB)
    ["encrypt", "decrypt"]
  );
  return keyPair;
}

// 2. Export Public Key to JSON format (to upload to Whisperbox)
export async function exportPublicKey(key) {
  const exported = await window.crypto.subtle.exportKey("jwk", key);
  return exported;
}

// 3. Import a friend's Public Key from JSON
export async function importPublicKey(jwk) {
  return await window.crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSA-OAEP", hash: "SHA-256" },
    true,
    ["encrypt"]
  );
}

/**
 * Encrypts a message for a specific recipient.
 * @param {string} plaintext - The message to send.
 * @param {CryptoKey} recipientPubKey - The recipient's RSA Public Key.
 */
export async function encryptMessage(plaintext, recipientPubKey) {
  // 1. Generate a random AES-GCM session key
  const aesKey = await window.crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );

  // 2. Encrypt the plaintext with AES-GCM
  const encoder = new TextEncoder();
  const iv = window.crypto.getRandomValues(new Uint8Array(12)); // Initialization Vector
  const encryptedContent = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv },
    aesKey,
    encoder.encode(plaintext)
  );

  // 3. Wrap (Encrypt) the AES key with the recipient's RSA Public Key
  const exportedAesKey = await window.crypto.subtle.exportKey("raw", aesKey);
  const wrappedAesKey = await window.crypto.subtle.encrypt(
    { name: "RSA-OAEP" },
    recipientPubKey,
    exportedAesKey
  );

  // 4. Return the "Package" as Base64 strings for transmission
  return {
    ciphertext: btoa(String.fromCharCode(...new Uint8Array(encryptedContent))),
    wrappedKey: btoa(String.fromCharCode(...new Uint8Array(wrappedAesKey))),
    iv: btoa(String.fromCharCode(...iv))
  };
}


/**
 * Decrypts an incoming message blob.
 * @param {Object} blob - The encrypted package (ciphertext, wrappedKey, iv).
 * @param {CryptoKey} myPrivKey - Your RSA Private Key from IndexedDB.
 */
export async function decryptMessage(blob, myPrivKey) {
  try {
    // 1. Convert Base64 back to Uint8Arrays
    const encryptedContent = Uint8Array.from(atob(blob.ciphertext), c => c.charCodeAt(0));
    const wrappedKey = Uint8Array.from(atob(blob.wrappedKey), c => c.charCodeAt(0));
    const iv = Uint8Array.from(atob(blob.iv), c => c.charCodeAt(0));

    // 2. Unwrap (Decrypt) the AES key using your Private RSA Key
    const decryptedAesKeyRaw = await window.crypto.subtle.decrypt(
      { name: "RSA-OAEP" },
      myPrivKey,
      wrappedKey
    );

    const aesKey = await window.crypto.subtle.importKey(
      "raw",
      decryptedAesKeyRaw,
      { name: "AES-GCM" },
      false,
      ["decrypt"]
    );

    // 3. Decrypt the content with the unwrapped AES key
    const decryptedContent = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: iv },
      aesKey,
      encryptedContent
    );

    return new TextDecoder().decode(decryptedContent);
  } catch (error) {
    console.error("Decryption failed:", error);
    return "⚠️ [Decryption Error: Key mismatch or tampered data]";
  }
}