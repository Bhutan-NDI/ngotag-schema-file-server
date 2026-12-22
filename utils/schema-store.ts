import { join } from 'std/path/mod.ts';

export const SCHEMAS_DIR = join(Deno.cwd(), 'schemas');

const SCHEMA_ID_PATTERN = /^[\w-]+$/;

export const isValidSchemaId = (id: unknown): id is string =>
  typeof id === 'string' && SCHEMA_ID_PATTERN.test(id);

export class InvalidSchemaIdError extends Error {
  override name = 'InvalidSchemaIdError';
}

// link() refuses an existing target, so concurrent creates can't overwrite and readers never see a partial file.
export const createSchemaFile = async (
  dir: string,
  id: string,
  schema: unknown,
): Promise<boolean> => {
  if (!isValidSchemaId(id)) {
    throw new InvalidSchemaIdError(`Invalid schema id: ${id}`);
  }

  const target = join(dir, `${id}.json`);
  const temp = join(dir, `.tmp-${crypto.randomUUID()}`);

  await Deno.writeTextFile(temp, JSON.stringify(schema, null, 2), {
    createNew: true,
  });

  try {
    await Deno.link(temp, target);
    return true;
  } catch (err) {
    if (err instanceof Deno.errors.AlreadyExists) {
      return false;
    }
    throw err;
  } finally {
    await Deno.remove(temp).catch(() => {});
  }
};
