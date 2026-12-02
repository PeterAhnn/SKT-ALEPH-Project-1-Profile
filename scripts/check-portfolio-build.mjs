import assert from 'node:assert/strict';
import { readFile, readdir, lstat } from 'node:fs/promises';
import { join } from 'node:path';
import { careerPublicFiles } from '../tools/bra/public-files.mjs';
import { portfolioPublicFiles } from '../tools/portfolio/public-files.mjs';

const files = [
  ['index.html', 'index.html'],
  ['assets/private.css', 'assets/private.css'],
  ['assets/private.mjs', 'assets/private.mjs'],
  ['assets/portfolio-preview.css', 'assets/portfolio-preview.css'],
  ['assets/webauthn.js', 'node_modules/@simplewebauthn/browser/dist/bundle/index.umd.min.js'],
  ...careerPublicFiles.map(([file]) => ['career/' + file, 'career/' + file]),
  ...portfolioPublicFiles.map(([file]) => ['portfolio/' + file, 'portfolio/' + file]),
];
for (const [built, source] of files) assert.deepEqual(await readFile('public/' + built), await readFile(source), built);
async function tree(directory, prefix = '') {
  const result = [];
  for (const item of await readdir(directory, { withFileTypes: true })) {
    const file = prefix + item.name;
    const status = await lstat(join(directory, item.name));
    assert.ok(!status.isSymbolicLink(), 'Public output contains a symlink: ' + file);
    if (item.isDirectory()) result.push(...await tree(join(directory, item.name), file + '/'));
    else { assert.ok(item.isFile(), 'Unsupported output entry: ' + file); result.push(file); }
  }
  return result;
}
assert.deepEqual((await tree('public')).sort(), files.map(([file]) => file).sort(), 'Only the exact reviewed public allowlist may enter the production output.');
console.log('Public build matches the exact source allowlist; private source and state are absent.');
