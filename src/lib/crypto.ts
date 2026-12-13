/**
 * End-to-end encryption helper for Suba (AES-256-GCM + PBKDF2-SHA256).
 * Uses the native Web Crypto API — zero external dependencies.
 * Neither the user's password nor the derived key is ever sent to Supabase.
 */

const PBKDF2_ITERATIONS = 210_000;
const ENCRYPTED_PREFIX = 'v1:';

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

export async function deriveEncryptionKey(password: string, userId: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey'],
  );

  // Domain-separated deterministic salt tied to the user's immutable Supabase UUID
  // so signing in with the same email + password on a new device unlocks data seamlessly.
  const salt = enc.encode(`suba-e2ee-v1:${userId}`);

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptPayload<T>(data: T, key: CryptoKey): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(JSON.stringify(data));
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoded,
  );
  const cipherBytes = new Uint8Array(cipherBuffer);
  return `${ENCRYPTED_PREFIX}${toBase64(iv)}:${toBase64(cipherBytes)}`;
}

export async function decryptPayload<T>(payload: string, key: CryptoKey): Promise<T> {
  if (!payload.startsWith(ENCRYPTED_PREFIX)) {
    throw new Error('Unsupported encrypted payload format');
  }
  const body = payload.slice(ENCRYPTED_PREFIX.length);
  const [ivB64, ctB64] = body.split(':');
  if (!ivB64 || !ctB64) {
    throw new Error('Corrupted encrypted payload');
  }
  const iv = fromBase64(ivB64);
  const cipherBytes = fromBase64(ctB64);
  const plainBuffer = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(iv) },
    key,
    toArrayBuffer(cipherBytes),
  );
  return JSON.parse(new TextDecoder().decode(plainBuffer)) as T;
}

export async function hashPin(pin: string): Promise<string> {
  const enc = new TextEncoder();
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(`suba-pin-v1:${pin}`));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
