import { assertEquals } from 'std/assert/mod.ts';
import { encodeBase64 } from 'std/encoding/base64.ts';
import { create } from 'jwt/mod.ts';

Deno.env.set(
  'JWT_TOKEN_SECRET',
  encodeBase64(crypto.getRandomValues(new Uint8Array(32))),
);
const { app } = await import('./server.ts');
const { getAuthToken, secretKey } = await import('./utils/utils.ts');

// The empty body is refused after the token check, so no schema is ever written.
const postStatus = async (token: string) => {
  const response = await app.handle(
    new Request('http://localhost/schemas', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: '{}',
    }),
  );
  await response?.body?.cancel();
  return response?.status;
};

Deno.test('POST /schemas refuses a token without an expiry', async () => {
  const token = await create(
    { alg: 'HS256', typ: 'JWT' },
    { iss: 'old', id: crypto.randomUUID() },
    secretKey,
  );
  assertEquals(await postStatus(token), 401);
});

Deno.test('POST /schemas lets a token with an expiry past the token check', async () => {
  const { token } = await getAuthToken(1);
  assertEquals(await postStatus(token), 400);
});
