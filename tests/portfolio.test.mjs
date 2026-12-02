import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createServer, request as httpRequest } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createApp } from '../server/app.mjs';
import { stripPortfolioAdditions, portfolioAdditions } from '../tools/portfolio/profile-contract.mjs';
import { portfolioPublicFiles } from '../tools/portfolio/public-files.mjs';

const normal = value => value.replace(/\r\n/gu, '\n');
const sha = value => createHash('sha256').update(value).digest('hex');
const publicApp = () => createApp({
  origin: 'http://localhost:8008', production: false,
  store: { async transact() { throw new Error('Public portfolio request touched account storage.'); } },
});

test('Portfolio additions preserve the exact original public profile and reject hidden changes', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const baseline = normal(await readFile(new URL('../contracts/profile-baseline.html', import.meta.url), 'utf8'));
  assert.equal(sha(baseline), '2a9efd3ac7e7ce294087180099339e1f13708b8a1783ad14be6bae0e70298a18');
  const restored = stripPortfolioAdditions(html, { required: true }).replace(/<!-- T08 ADDITION START -->[\s\S]*?<!-- T08 ADDITION END -->\n?/gu, '');
  assert.equal(restored, baseline);
  assert.equal(portfolioAdditions.length, 3);
  assert.match(html, /href="\/portfolio\/">대표작 보기<\/a>/u);
  for (const id of ['gappun', 'meal', 'studio']) {
    assert.match(html, new RegExp('href="/portfolio/' + id + '\\.html"'));
    assert.ok(html.includes('/portfolio/media/' + id + '-cover.webp'));
  }
  assert.throws(() => stripPortfolioAdditions(html.replace('대표작 보기', 'unreviewed change'), { required: true }), /approved portfolio additions/u);
  assert.throws(() => stripPortfolioAdditions(html.replace('<!-- PORTFOLIO ADDITION END -->', ''), { required: true }), /unbalanced/u);
});

// Check exact static bytes at the application boundary independently of transport.
async function appResponse(app, pathname, method = 'GET') {
  const result = { status: 0, headers: {}, body: Buffer.alloc(0) };
  const response = {
    headersSent: false,
    setHeader(name, value) { result.headers[name.toLowerCase()] = value; },
    writeHead(status, headers = {}) {
      result.status = status; this.headersSent = true;
      for (const [name, value] of Object.entries(headers)) result.headers[name.toLowerCase()] = value;
    },
    end(body) { result.body = body == null ? Buffer.alloc(0) : Buffer.from(body); },
  };
  await app({ url: pathname, method, headers: {} }, response);
  return result;
}

test('Reviewed portfolio files are byte-exact at the app boundary with MIME, HEAD and no DB access', async () => {
  const app = publicApp();
  for (const [file, mime] of portfolioPublicFiles) {
    const response = await appResponse(app, '/portfolio/' + file);
    assert.equal(response.status, 200, file);
    assert.equal(response.headers['content-type'], mime, file);
    assert.deepEqual(response.body, await readFile(new URL('../portfolio/' + file, import.meta.url)), file);
    const head = await appResponse(app, '/portfolio/' + file, 'HEAD');
    assert.equal(head.status, 200, file);
    assert.equal(head.body.length, 0, file);
  }
  const redirect = await appResponse(app, '/portfolio');
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.location, '/portfolio/');
});

async function start(t) {
  const server = createServer(publicApp());
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => { server.close(resolve); server.closeIdleConnections(); }));
  return 'http://127.0.0.1:' + server.address().port;
}
async function http(origin, pathname, method = 'GET') {
  return new Promise((resolve, reject) => {
    const req = httpRequest(origin + pathname, { method, agent: false, headers: { Connection: 'close' } }, res => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
      res.on('error', error => { error.message += ' response ' + method + ' ' + pathname; reject(error); });
    });
    req.on('error', error => { error.message += ' request ' + method + ' ' + pathname; reject(error); }); req.end();
  });
}

test('Local HTTP gallery routes, assets, links and MIME work while private paths and writes stay blocked', async t => {
  const origin = await start(t);
  for (const [file, mime] of portfolioPublicFiles) {
    const head = await http(origin, '/portfolio/' + file, 'HEAD');
    assert.equal(head.status, 200, file);
    assert.equal(head.headers['content-type'], mime, file);
    assert.equal(head.body.length, 0, file);
  }
  const redirect = await http(origin, '/portfolio');
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.location, '/portfolio/');
  for (const route of ['/', '/portfolio/', ...['gappun', 'meal', 'studio', 'bibi', 'dashboard', 'diary', 'blog'].map(id => '/portfolio/' + id + '.html')]) {
    assert.equal((await http(origin, route)).status, 200, route);
    // Resolve links against the application-owned source document.
    const sourceFile = route === '/' ? '../index.html' : '../portfolio/' + (route === '/portfolio/' ? 'index.html' : route.split('/').pop());
    const html = await readFile(new URL(sourceFile, import.meta.url), 'utf8');
    for (const match of html.matchAll(/(?:href|src)="([^"]+)"/gu)) {
      const link = new URL(match[1], origin + route);
      if (link.origin !== origin) continue;
      assert.equal((await http(origin, link.pathname + link.search, 'HEAD')).status, 200, route + ' -> ' + link.pathname);
    }
  }
  for (const route of [
    '/.env', '/.git/config', '/server/app.mjs', '/data/t08-state.json',
    '/portfolio/.env', '/portfolio/package.json', '/portfolio/media/unreviewed.webp',
    '/portfolio/media/../../.env', '/portfolio/%2e%2e/server/app.mjs',
    '/portfolio/media/%2f..%2f.env', '/portfolio/case.css/anything',
    '/portfolio/capture-current-report.json', '/portfolio/verification/report.json',
  ]) assert.equal((await http(origin, route)).status, 404, route);
  assert.equal((await http(origin, '/portfolio/portfolio.pdf', 'POST')).status, 404);
});

