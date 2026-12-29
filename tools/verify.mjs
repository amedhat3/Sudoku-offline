// Checks one task against PLAN.md, then every earlier task.
//   npm run verify -- T05         after coding: all checks of T05 and all finished tasks must pass
//   npm run verify -- T05 --red   before coding: the tests must exist and must fail
//   npm run verify                all finished tasks
import { run } from 'node:test';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const task = args.find((a) => /^T\d+$/.test(a));
const red = args.includes('--red');
const rootArg = args.indexOf('--root');
const root = path.resolve(rootArg >= 0 ? args[rootArg + 1] : '.');
const problems = [];

// PLAN.md: status rows "| [x] | T05 Solver |" and check lines "- A1 text" in each task section.
const plan = fs.readFileSync(path.join(root, 'PLAN.md'), 'utf8');
const status = Object.fromEntries(
  [...plan.matchAll(/^\| \[(.)\] \| (T\d+) /gm)].map((m) => [m[2], m[1]]));
const sections = Object.fromEntries(
  [...plan.matchAll(/^\*\*(T\d+) (.+?)\*\*[^\n]*\n([\s\S]*?)(?=^\*\*T\d+ |^#|$(?![\s\S]))/gm)]
    .map((m) => [m[1], { name: m[2], checks: [...m[3].matchAll(/^\s*- ([ABP]\d+) (.+)$/gm)] }]));

const finished = Object.keys(status).filter((id) => 'x~'.includes(status[id]));
const testDir = path.join(root, 'test');
const filesOf = (id) => fs.readdirSync(testDir)
  .filter((f) => f.startsWith(`${id}-`) && f.endsWith('.test.js')).map((f) => path.join(testDir, f));
const checksOf = (id) => (sections[id]?.checks ?? []).map(([, key, text]) => ({ key, text }));

async function runTests(files) {
  const results = [];
  if (!files.length) return results;
  const stream = run({ files, concurrency: true, timeout: 300_000 });
  const add = (ok) => (e) => results.push({
    ok, name: e.name, file: path.basename(e.file ?? e.name), skipped: e.skip !== undefined || e.todo !== undefined,
    message: String(e.details?.error?.cause?.message ?? e.details?.error?.message ?? '').split('\n')[0],
  });
  stream.on('test:pass', add(true)).on('test:fail', add(false));
  for await (const _ of stream); // wait for the end
  return results;
}

// One line per check. Returns true when every A and B check has a passing test.
function report(id, results) {
  let good = true;
  for (const { key, text } of checksOf(id).filter((c) => !c.key.startsWith('P'))) {
    const mine = results.filter((r) => r.name.startsWith(`${id} ${key}:`));
    const bad = mine.find((r) => !r.ok || r.skipped);
    const ok = mine.length > 0 && !bad;
    good &&= ok;
    const why = ok ? '' : `\n       ${!mine.length ? 'no result for this check' : bad.skipped ? 'skipped' : bad.message}`;
    if (id === task || !ok) console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${id} ${key} ${text}${why}`);
  }
  return good;
}

const earlier = finished.filter((id) => id !== task);
const all = await runTests([...(task ? filesOf(task) : []), ...earlier.flatMap(filesOf)]);

if (task) {
  const files = filesOf(task);
  const source = files.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  const needed = checksOf(task).filter((c) => !c.key.startsWith('P'));
  if (!sections[task]) problems.push(`${task} is not in PLAN.md`);
  else if (!needed.length) problems.push(`${task} has no checks in PLAN.md`);
  for (const { key } of needed) {
    if (!source.includes(`${task} ${key}:`)) problems.push(`no test named "${task} ${key}: ..."`);
  }
  for (const f of files) {
    const syntax = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
    if (syntax.status) problems.push(`syntax error in ${path.basename(f)}`);
  }
  if (!red && files.length && fs.existsSync(path.join(root, '.git'))) {
    const dirty = execFileSync('git', ['status', '--porcelain', '--', ...files], { cwd: root, encoding: 'utf8' });
    if (dirty.trim()) problems.push('test files have uncommitted changes: commit tests before code');
  }

  console.log(`${task} ${sections[task]?.name ?? ''}${red ? ' (tests only, must fail)' : ''}`);
  const results = all.filter((r) => r.file.startsWith(`${task}-`));
  const good = report(task, results);
  if (red && good) problems.push('all tests pass already, so they prove nothing');
  if (!red && !good) problems.push(`${task} is not finished`);
  if (!red && results.some((r) => !r.ok) && good) problems.push(`a test file of ${task} crashed`);
}

if (earlier.length) {
  const broken = earlier.filter((id) => !report(id, all));
  console.log(`Earlier tasks: ${earlier.length - broken.length} of ${earlier.length} pass`);
  if (broken.length) problems.push(`broke earlier tasks: ${broken.join(', ')}`);
}

const phone = task && !red ? checksOf(task).filter((c) => c.key.startsWith('P')) : [];
if (phone.length) {
  console.log('Still to check on the iPhone:');
  for (const { key, text } of phone) console.log(`  ${task} ${key} ${text}`);
}
for (const p of problems) console.log(`Problem: ${p}`);
console.log(`RESULT: ${problems.length ? 'FAIL' : red ? 'PASS, tests are ready for the code' : 'PASS'}`);
process.exit(problems.length ? 1 : 0);
