import { load } from 'std/dotenv/mod.ts';
import { parseJwtSecret } from './utils/secret.ts';

await load({ export: true });
export const APP_PORT = Deno.env.get('APP_PORT') || 4000;
export const JWT_TOKEN_SECRET = parseJwtSecret(
  Deno.env.get('JWT_TOKEN_SECRET'),
);
export const ISSUER = Deno.env.get('ISSUER') || 'your_issuer_here';
