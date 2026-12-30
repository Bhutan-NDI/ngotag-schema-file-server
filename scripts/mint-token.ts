// Prints a signed POST token for an operator to store in the consumer's secrets.
import { getAuthToken, MAX_TOKEN_DAYS } from '../utils/utils.ts';

const usage = `Usage: deno task token --days <1-${MAX_TOKEN_DAYS}>`;

const flag = Deno.args.indexOf('--days');
const days = flag === -1 ? NaN : Number(Deno.args[flag + 1]);

if (!Number.isInteger(days) || days < 1 || days > MAX_TOKEN_DAYS) {
  console.error(usage);
  Deno.exit(1);
}

const { token, payload } = await getAuthToken(days);

console.error(
  `Token ${payload.id} expires ${
    new Date((payload.exp as number) * 1000).toISOString()
  }`,
);
console.log(token);
