import { decodeBase64 } from 'std/encoding/base64.ts';

const MIN_SECRET_BYTES = 32;

const PLACEHOLDERS = new Set([
  'your_secret_key_here',
  'your-secret-here',
  'your-base64-secret',
]);

// Throws instead of falling back, so tokens are never signed with a guessable key.
export const parseJwtSecret = (raw: string | undefined): Uint8Array => {
  const value = raw?.trim();

  if (!value) {
    throw new Error('JWT_TOKEN_SECRET is not set');
  }

  if (PLACEHOLDERS.has(value)) {
    throw new Error('JWT_TOKEN_SECRET is still the sample placeholder');
  }

  let bytes: Uint8Array;
  try {
    bytes = decodeBase64(value);
  } catch {
    throw new Error('JWT_TOKEN_SECRET is not valid base64');
  }

  if (bytes.length < MIN_SECRET_BYTES) {
    throw new Error(
      `JWT_TOKEN_SECRET must decode to at least ${MIN_SECRET_BYTES} bytes`,
    );
  }

  return bytes;
};
