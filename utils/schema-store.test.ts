import { assert, assertEquals, assertRejects } from 'std/assert/mod.ts';
import { join } from 'std/path/mod.ts';
import {
  createSchemaFile,
  InvalidSchemaIdError,
  isValidSchemaId,
} from './schema-store.ts';

const withTempDirs = async (
  fn: (schemas: string, outside: string) => Promise<void>,
) => {
  const root = await Deno.makeTempDir();
  const schemas = join(root, 'schemas');
  await Deno.mkdir(schemas);
  try {
    await fn(schemas, root);
  } finally {
    await Deno.remove(root, { recursive: true });
  }
};

const listDir = async (dir: string) => {
  const names: string[] = [];
  for await (const entry of Deno.readDir(dir)) names.push(entry.name);
  return names.sort();
};

const TRAVERSAL_IDS = [
  '../escaped',
  '../../etc/escaped',
  'nested/escaped',
  '..',
  '.',
  '/tmp/escaped',
  '..\\escaped',
  '%2e%2e%2fescaped',
  'id.json',
  '',
  ' ',
  'id\0x',
];

Deno.test('isValidSchemaId accepts UUIDs and word ids only', () => {
  assert(isValidSchemaId('3fa85f64-5717-4562-b3fc-2c963f66afa6'));
  assert(isValidSchemaId('foundational_id-v1'));
  for (const id of TRAVERSAL_IDS) assert(!isValidSchemaId(id), id);
  assert(!isValidSchemaId(42));
  assert(!isValidSchemaId(undefined));
  assert(!isValidSchemaId(['a']));
});

Deno.test('createSchemaFile refuses ids that would leave the schemas folder', async () => {
  await withTempDirs(async (schemas, outside) => {
    for (const id of TRAVERSAL_IDS) {
      await assertRejects(
        () => createSchemaFile(schemas, id, { attack: true }),
        InvalidSchemaIdError,
      );
    }
    assertEquals(await listDir(schemas), []);
    assertEquals(await listDir(outside), ['schemas']);
  });
});

Deno.test('createSchemaFile writes the schema and refuses a second create', async () => {
  await withTempDirs(async (schemas) => {
    assert(await createSchemaFile(schemas, 'abc', { v: 1 }));
    assert(!(await createSchemaFile(schemas, 'abc', { v: 2 })));

    const stored = JSON.parse(
      await Deno.readTextFile(join(schemas, 'abc.json')),
    );
    assertEquals(stored, { v: 1 });
    assertEquals(await listDir(schemas), ['abc.json']);
  });
});

Deno.test('concurrent creates of one id: exactly one wins and is never overwritten', async () => {
  await withTempDirs(async (schemas) => {
    const writers = Array.from({ length: 50 }, (_, i) => i);
    const results = await Promise.all(
      writers.map((i) =>
        createSchemaFile(schemas, 'race', { writer: i, pad: 'x'.repeat(4096) })
      ),
    );

    const winners = writers.filter((i) => results[i]);
    assertEquals(winners.length, 1);

    const stored = JSON.parse(
      await Deno.readTextFile(join(schemas, 'race.json')),
    );
    assertEquals(stored.writer, winners[0]);
    assertEquals(await listDir(schemas), ['race.json']);
  });
});
