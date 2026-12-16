import { create, getNumericDate, Header, Payload } from 'jwt/mod.ts';
import { ISSUER, JWT_TOKEN_SECRET } from '../config.ts';

export const MAX_TOKEN_DAYS = 365;

export const secretKey = await crypto.subtle.importKey(
  'raw',
  new Uint8Array(JWT_TOKEN_SECRET),
  { name: 'HMAC', hash: 'SHA-256' },
  true,
  ['sign', 'verify'],
);

const header: Header = {
  alg: 'HS256',
  typ: 'JWT',
};

export const getAuthToken = async (days: number) => {
  if (!Number.isInteger(days) || days < 1 || days > MAX_TOKEN_DAYS) {
    throw new Error(`days must be a whole number from 1 to ${MAX_TOKEN_DAYS}`);
  }

  const payload: Payload = {
    iss: ISSUER,
    id: crypto.randomUUID(),
    iat: getNumericDate(0),
    exp: getNumericDate(days * 24 * 60 * 60),
  };

  const jwt = await create(header, payload, secretKey);

  return {
    token: jwt,
    payload,
  };
};

// The verifier only checks exp when present, so tokens without one would never expire.
export const requireExpiry = (payload: Payload) => {
  if (typeof payload.exp !== 'number') {
    throw new Error('Token has no expiry');
  }
};
