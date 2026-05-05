import { generateIdentity, exportPublicKey, importPublicKey, encryptMessage, decryptMessage } from './crypto.js';
import { savePrivateKey, getPrivateKey } from './vault.js';
import * as api from './api.js';

const initBtn = document.getElementById('initBtn');
const chatZone = document.getElementById('chat-zone');
const authZone = document.getElementById('auth-zone');

// 1. Initialize Identity
initBtn.addEventListener('click', async () => {
  initBtn.innerText = "Generating Keys...";
  
  // Generate RSA Pair
  const keyPair = await generateIdentity();
  
  // Save Private Key to IndexedDB (Secure)
  await savePrivateKey(keyPair.privateKey);
  
  // Export Public Key for the Server
  const pubKeyJwk = await exportPublicKey(keyPair.publicKey);
  
  // UI Update
  console.log("Public Key Ready for Server:", pubKeyJwk);
  authZone.classList.add('hidden');
  chatZone.classList.remove('hidden');
  alert("Keys generated and stored in your secure vault!");
});

// 2. Sending a Message
async function handleSendMessage(recipientId, text, token) {
  // A. Fetch recipient's Public Key
  const recipientJwk = await api.fetchUserPublicKey(recipientId, token);
  const recipientPubKey = await importPublicKey(recipientJwk);

  // B. Encrypt
  const encryptedBlob = await encryptMessage(text, recipientPubKey);

  // C. Send to Backend (The server only sees this blob)
  console.log("Sending Encrypted Blob:", encryptedBlob);
  // await api.sendMessage(recipientId, encryptedBlob, token);
}