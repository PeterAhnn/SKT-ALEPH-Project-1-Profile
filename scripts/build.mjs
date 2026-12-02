import { mkdir, copyFile, rm } from 'node:fs/promises';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { careerPublicFiles } from '../tools/bra/public-files.mjs';
import { portfolioPublicFiles } from '../tools/portfolio/public-files.mjs';
await mkdir('public/assets', { recursive: true });
for (const file of ['index.html', 'assets/private.css', 'assets/private.mjs', 'assets/portfolio-preview.css']) await copyFile(file, `public/${file}`);
await copyFile('node_modules/@simplewebauthn/browser/dist/bundle/index.umd.min.js', 'public/assets/webauthn.js');
for (const [file] of careerPublicFiles) {
  const destination = `public/career/${file}`;
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(`career/${file}`, destination);
}
// Clean only the owned generated portfolio output, then copy the frozen review list.
const outputRoot = fileURLToPath(new URL('../public/', import.meta.url));
const portfolioOutput = resolve('public', 'portfolio');
if (portfolioOutput !== join(outputRoot, 'portfolio')) throw new Error('Run the build from its project directory.');
await rm(portfolioOutput, { recursive: true, force: true });
for (const [file] of portfolioPublicFiles) {
  const destination = join(portfolioOutput, file);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile('portfolio/' + file, destination);
}
console.log('공개 파일만 public에 복사했습니다.');
