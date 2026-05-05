
# WhisperBox Client (E2EE) 🔐
**Frontend Wizards — Stage 4B Project**

A secure messaging client implementing End-to-End Encryption (E2EE) using the Web Crypto API.

## Encryption Architecture
Our application uses End-to-End Encryption (E2EE) to ensure that only the sender and recipient can read the messages. 

![WhisperBox Architecture](./assets/architecture.png)

##  Security Architecture
### 1. Key Management
- **Asymmetric Encryption:** RSA-OAEP 2048-bit keys for identity.
- **Private Key Storage:** Stored exclusively in **IndexedDB** as a non-extractable CryptoKey. It never touches `localStorage` or the network.
- **Public Key Registry:** Exported as JWK and registered with the Whisperbox backend for discovery.

### 2. Encryption Flow (Hybrid Model)
To ensure both speed and security, we use a hybrid approach:
1. **AES-GCM (256-bit):** A unique session key is generated for every message to encrypt the payload.
2. **RSA-OAEP:** The recipient's public key is used to "wrap" (encrypt) the AES session key.
3. **Payload:** The backend receives a JSON package containing the `ciphertext`, the `wrappedKey`, and the `iv` (Initialization Vector).

##  Known Limitations & Trade-offs
- **Device Tethering:** Since the private key is in IndexedDB, messages cannot be decrypted on a different device unless the key is manually exported/imported.
- **XSS Vulnerability:** While the server is "blind," a compromised frontend script could theoretically trigger the `decrypt` function.
- **No Forward Secrecy:** Current implementation uses a static RSA key for wrapping. Future versions could implement ECDH for perfect forward secrecy.

##  Tech Stack
- **Web Crypto API:** Native browser cryptography.
- **IndexedDB:** Secure local binary storage.
- **Vanilla JS:** Zero-dependency architecture for maximum security auditability.