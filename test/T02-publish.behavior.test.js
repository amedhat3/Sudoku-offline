import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('T02 B1: the README has the link and the install steps', () => {
  const readme = fs.readFileSync('README.md', 'utf8');
  assert.match(readme, /https:\/\/amedhat3\.github\.io\/Sudoku-offline\//, 'exact address, capital S');
  for (const step of [/Safari/, /Share/, /Add to Home Screen/, /airplane mode/i]) assert.match(readme, step);
  assert.ok(fs.existsSync('.nojekyll'), 'GitHub Pages must serve the files as they are');
});
