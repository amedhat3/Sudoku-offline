import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const VERIFY = path.resolve('tools/verify.mjs');
const PASSING = (name) => `import { test } from 'node:test'; test('${name}: ok', () => {});`;
const FAILING = (name) => `import { test } from 'node:test'; test('${name}: ok', () => { throw new Error('boom'); });`;

// Builds a tiny project with two tasks and runs the verifier on it.
function verify(t, args, files, { t01 = 'x', commit = true } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'verify-'));
  t.after(() => fs.rmSync(root, { recursive: true }));
  fs.mkdirSync(path.join(root, 'test'));
  fs.writeFileSync(path.join(root, 'package.json'), '{"type":"module"}');
  fs.writeFileSync(path.join(root, 'PLAN.md'), [
    `| [${t01}] | T01 First | none |`, '| [ ] | T02 Second | T01 |', '',
    '**T01 First**', '- A1 the first thing works', '',
    '**T02 Second**', '- A1 the second thing works', '- P1 look at the phone', ''].join('\n'));
  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(root, 'test', name), text);
  const git = (...a) => spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...a], { cwd: root });
  git('init');
  if (commit) { git('add', '.'); git('commit', '-m', 'start'); }
  const { NODE_TEST_CONTEXT, ...env } = process.env;
  const out = spawnSync(process.execPath, [VERIFY, ...args, '--root', root], { env, encoding: 'utf8' });
  return { ok: out.status === 0, text: out.stdout + out.stderr };
}

test('T00 A1: a finished task passes and lists what is left for the iPhone', (t) => {
  const r = verify(t, ['T02'], { 'T01-a.test.js': PASSING('T01 A1'), 'T02-a.test.js': PASSING('T02 A1') });
  assert.ok(r.ok, r.text);
  assert.match(r.text, /PASS {2}T02 A1/);
  assert.match(r.text, /Earlier tasks: 1 of 1 pass/);
  assert.match(r.text, /T02 P1 look at the phone/);
});

test('T00 A2: breaking an earlier task fails and names it', (t) => {
  const r = verify(t, ['T02'], { 'T01-a.test.js': FAILING('T01 A1'), 'T02-a.test.js': PASSING('T02 A1') });
  assert.ok(!r.ok);
  assert.match(r.text, /broke earlier tasks: T01/);
  assert.match(r.text, /boom/);
});

test('T00 B1: a check without a test fails', (t) => {
  const r = verify(t, ['T02'], { 'T01-a.test.js': PASSING('T01 A1') });
  assert.ok(!r.ok);
  assert.match(r.text, /no test named "T02 A1: \.\.\."/);
});

test('T00 B2: a skipped test does not count', (t) => {
  const skipped = "import { test } from 'node:test'; test.skip('T02 A1: ok', () => {});";
  const r = verify(t, ['T02'], { 'T01-a.test.js': PASSING('T01 A1'), 'T02-a.test.js': skipped });
  assert.ok(!r.ok);
  assert.match(r.text, /skipped/);
});

test('T00 B3: --red accepts failing tests and refuses passing ones', (t) => {
  const first = { 'T01-a.test.js': PASSING('T01 A1') };
  assert.ok(verify(t, ['T02', '--red'], { ...first, 'T02-a.test.js': FAILING('T02 A1') }).ok);
  assert.ok(!verify(t, ['T02', '--red'], { ...first, 'T02-a.test.js': PASSING('T02 A1') }).ok);
  assert.ok(!verify(t, ['T02', '--red'], first).ok, 'missing tests are refused too');
});

test('T00 B4: tests that are not committed yet fail', (t) => {
  const r = verify(t, ['T02'], { 'T01-a.test.js': PASSING('T01 A1'), 'T02-a.test.js': PASSING('T02 A1') }, { commit: false });
  assert.ok(!r.ok);
  assert.match(r.text, /commit tests before code/);
});

test('T00 B5: a test file that cannot load fails', (t) => {
  const broken = `import './missing.js'; ${PASSING('T02 A1')}`;
  const r = verify(t, ['T02'], { 'T01-a.test.js': PASSING('T01 A1'), 'T02-a.test.js': broken });
  assert.ok(!r.ok);
  assert.match(r.text, /RESULT: FAIL/);
});
