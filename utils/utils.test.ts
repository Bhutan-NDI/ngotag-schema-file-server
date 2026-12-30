import { assert, assertRejects, assertThrows } from 'std/assert/mod.ts';
import { encodeBase64 } from 'std/encoding/base64.ts';
import { create, getNumericDate, verify } from 'jwt/mod.ts';

Deno.env.set(
  'JWT_TOKEN_SECRET',
  encodeBase64(crypto.getRandomValues(new Uint8Array(32))),
);
const { getAuthToken, requireExpiry, secretKey } = await import('./utils.ts');

Deno.test('getAuthToken signs a token that expires after the given days', async () => {
  const { token } = await getAuthToken(30);
  const payload = await verify(token, secretKey);

  const expectedExp = getNumericDate(30 * 24 * 60 * 60);
  assert(typeof payload.exp === 'number');
  assert(Math.abs(payload.exp - expectedExp) <= 5);
  requireExpiry(payload);
});

Deno.test('getAuthToken refuses lifetimes outside 1 to 365 days', async () => {
  for (const days of [0, -1, 366, 1.5, NaN]) {
    await assertRejects(() => getAuthToken(days));
  }
});

Deno.test('requireExpiry refuses a token without exp', async () => {
  const legacy = await create(
    { alg: 'HS256', typ: 'JWT' },
    { iss: 'old', id: crypto.randomUUID() },
    secretKey,
  );
  const payload = await verify(legacy, secretKey);
  assertThrows(() => requireExpiry(payload), Error, 'no expiry');
});

Deno.test('an expired token fails verification', async () => {
  const expired = await create(
    { alg: 'HS256', typ: 'JWT' },
    { id: crypto.randomUUID(), exp: getNumericDate(-60) },
    secretKey,
  );
  await assertRejects(() => verify(expired, secretKey));
});
