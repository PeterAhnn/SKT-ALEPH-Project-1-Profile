import assert from 'node:assert/strict';

import { createHash } from 'node:crypto';

// Reviewed additive blocks, in document order. The surrounding profile is checked against its original source.
const approvedBlockHashes = [
  'c18dbf280c7edc20ceee2d444625c27c2920fff67c3995a938540bfe407ac3d3', // work styles
  '0fc5203b44d78aeeb5593b4d98d8e1ed22008a26c0c66268b5c9eaf380ee2441', // previous overview bookmarks
  '9b207ea6f925bb110585b26927857739295184e02801d6f4f16a51186dbadf11', // navigation
  'faaa80b24a55d6e295f0859fda52df555ec33f3901b58cb4b21d071ceb431d0f', // project details
  'd0fecc59a3205b51955e34bba59c23eaec42f5208806205481ce6a1b87e2ae46', // work history
  '2ed7f0125ed01348983e91782a82eb0155b35c07bd22ada159c03956676f3e93', // technology stack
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
