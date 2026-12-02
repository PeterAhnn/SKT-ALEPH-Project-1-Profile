import assert from 'node:assert/strict';

import { createHash } from 'node:crypto';

// Reviewed additive blocks, in document order. The surrounding profile is checked against its original source.
const approvedBlockHashes = [
  'c18dbf280c7edc20ceee2d444625c27c2920fff67c3995a938540bfe407ac3d3', // work styles
  '0fc5203b44d78aeeb5593b4d98d8e1ed22008a26c0c66268b5c9eaf380ee2441', // previous overview bookmarks
  'f1ec4cf83df0be793526712132361e7d15188b505befe44c07628528a73dc4b5', // navigation
  '4b1c7e0037e611a63d7426c755ab429af50a0ab6ec979c3878159612a4ab57ac', // project details
];

export function stripPortfolioAdditions(html, { required = false } = {}) {
  const source = html.replace(/\r\n/gu, '\n');
  const pattern = /<!-- PORTFOLIO ADDITION START -->[\s\S]*?<!-- PORTFOLIO ADDITION END -->\n?/gu;
  const found = [...source.matchAll(pattern)].map(match => match[0]);
  const starts = source.match(/<!-- PORTFOLIO ADDITION START -->/gu) || [];
  const ends = source.match(/<!-- PORTFOLIO ADDITION END -->/gu) || [];
  assert.equal(starts.length, ends.length, 'Portfolio addition markers are unbalanced.');
  assert.equal(found.length, starts.length, 'A portfolio addition marker is malformed.');
  if (!found.length && !required) return source;
  const hashes = found.map(block => createHash('sha256').update(block).digest('hex'));
  assert.deepEqual(hashes, approvedBlockHashes, 'Only approved portfolio additions may differ from the original profile.');
  return source.replace(pattern, '');
}
