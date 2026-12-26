import { describe, expect, it } from 'vitest';
import { decryptPayload, deriveEncryptionKey, encryptPayload, hashPin } from '../crypto';

describe('E2EE crypto helpers', () => {
  it('encrypts and decrypts payloads with AES-256-GCM', async () => {
    const key = await deriveEncryptionKey('strong-password-123', 'user-uuid-1');
    const original = { name: 'ChatGPT Plus', price: 20, currency: 'USD', note: 'Work account' };

    const cipher = await encryptPayload(original, key);
    expect(cipher.startsWith('v1:')).toBe(true);
    expect(cipher).not.toContain('ChatGPT');

    const decrypted = await decryptPayload<typeof original>(cipher, key);
    expect(decrypted).toEqual(original);
  });

  it('fails decryption with a different key', async () => {
    const key1 = await deriveEncryptionKey('password-one', 'user-uuid-1');
    const key2 = await deriveEncryptionKey('password-two', 'user-uuid-1');
    const cipher = await encryptPayload({ secret: 42 }, key1);

    await expect(decryptPayload(cipher, key2)).rejects.toThrow();
  });

  it('hashes PINs deterministically', async () => {
    const h1 = await hashPin('1234');
    const h2 = await hashPin('1234');
    const h3 = await hashPin('5678');
    expect(h1).toBe(h2);
    expect(h1).not.toBe(h3);
    expect(h1).toHaveLength(64);
  });
});
