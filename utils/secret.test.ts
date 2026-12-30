import { assertEquals, assertThrows } from 'std/assert/mod.ts';
import { encodeBase64 } from 'std/encoding/base64.ts';
import { parseJwtSecret } from './secret.ts';

Deno.test('parseJwtSecret refuses missing, placeholder, invalid and short secrets', () => {
  for (
    const raw of [
      undefined,
      '',
      '   ',
      'your_secret_key_here',
      'your-secret-here',
      'not base64!',
      encodeBase64(new Uint8Array(31)),
    ]
  ) {
    assertThrows(() => parseJwtSecret(raw), Error, 'JWT_TOKEN_SECRET');
  }
});

Deno.test('parseJwtSecret returns the decoded key for a 32-byte secret', () => {
  const key = crypto.getRandomValues(new Uint8Array(32));
  assertEquals(parseJwtSecret(encodeBase64(key)), key);
});
