import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

test('T09 B1: at least 200 different easy and medium puzzles', async () => {
  const { PACK } = await import('../js/data/puzzles.js');
  for (const level of ['easy', 'medium']) assert.ok(new Set(PACK[level]).size >= 200, level);
});

test('T09 B2: running the script again keeps the puzzles already found', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-'));
  t.after(() => fs.rmSync(dir, { recursive: true }));
  const build = async (count) => {
    const run = spawnSync('node', ['tools/build-puzzles.mjs', 'medium', String(count), dir], { encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
    return (await import(`${pathToFileURL(path.join(dir, 'medium.js'))}?${count}`)).default;
  };
  const first = await build(3);
  assert.equal(first.length, 3);
  const second = await build(5);
  assert.equal(new Set(second).size, 5);
  assert.deepEqual(second.slice(0, 3), first);
});
