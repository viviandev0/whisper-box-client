/**
 * src/api.js
 * Wrapper for the Whisperbox API endpoints.
 */
const BASE_URL = 'https://whisperbox.koyeb.app';

export async function registerUser(username, password, publicKeyJwk) {
  const response = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      username, 
      password, 
      public_key: JSON.stringify(publicKeyJwk) 
    })
  });
  return response.json();
}

export async function fetchUserPublicKey(userId, token) {
  const response = await fetch(`${BASE_URL}/api/users/${userId}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await response.json();
  return JSON.parse(data.public_key); // Returns the JWK
}