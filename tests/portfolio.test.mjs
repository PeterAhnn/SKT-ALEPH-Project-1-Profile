import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Agent, createServer, request as httpRequest } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createApp } from '../server/app.mjs';
import { stripPortfolioAdditions } from '../tools/portfolio/profile-contract.mjs';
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
  const sections = ['top', 'about', 'experience', 'values', 'works', 'history', 'skills', 'private-space'];
  const positions = sections.map(id => html.indexOf('id="' + id + '"'));
  assert.ok(positions.every((pos, i) => pos >= 0 && (!i || pos > positions[i - 1])));
  const hero = html.split('id="top"')[1].split('</section>')[0];
  assert.ok(hero.includes('href="#experience"') && !hero.includes('/portfolio/'));
  assert.ok(html.includes('href="/career/"') && html.includes('href="#works"'));
  for (const id of ['t01', 't02', 't03', 't04', 't05', 't06', 't07', 't08', 't09', 't10', 't11', 'final-a', 'final-b']) {
    assert.ok(html.includes('id="' + id + '"'), id);
  }
  for (const id of ['gappun', 'meal', 'studio', 'bibi', 'dashboard', 'diary', 'blog']) {
    assert.ok(html.includes('href="/portfolio/' + id + '.html"'), id);
  }
  for (const id of ['portfolio-overview', 'profile-top', 'profile-hero-title', 'works-title', 'other-work', 'other-title']) {
    assert.ok(html.includes('id="' + id + '"'), id);
  }
  assert.throws(() => stripPortfolioAdditions(html.replace('앱·웹 작업물', 'unreviewed change'), { required: true }), /approved portfolio additions/u);
  assert.throws(() => stripPortfolioAdditions(html.replace('<!-- PORTFOLIO ADDITION END -->', ''), { required: true }), /unbalanced/u);
});

test('Technology cards keep visible project cases, stable anchors and native closed disclosures', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const section = html.match(/<section\b[^>]*\bid="skills"[^>]*>([\s\S]*?)<\/section>/u)?.[1];
  assert.ok(section, 'Technology section is present in the source HTML.');
  const cards = [...section.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/gu)];
  const hasClass = (attributes, name) => (attributes.match(/\bclass="([^"]*)"/u)?.[1] || '').split(/\s+/u).includes(name);
  const mainCases = {
    'stack-visual': ['/portfolio/gappun.html', '/portfolio/meal.html'],
    'stack-frontend': ['/portfolio/studio.html'],
    'stack-server': ['/portfolio/bibi.html'],
    'stack-stores': ['/portfolio/diary.html'],
    'stack-ops': ['/portfolio/blog.html'],
    'stack-checks': ['/career/apps/login-policy/'],
    'stack-sec': ['#def-pc'],
  };
  assert.equal(cards.length, 7);
  assert.deepEqual(cards.map(([, attrs]) => attrs.match(/\bid="([^"]+)"/u)?.[1]).sort(), Object.keys(mainCases).sort());
  assert.ok(hasClass(cards[0][1], 'skill-feature') && cards[0][1].includes('id="stack-visual"'));
  assert.equal(cards.filter(([, attrs]) => hasClass(attrs, 'skill-feature')).length, 1);
  assert.throws(() => stripPortfolioAdditions(html.replace('id="skills"', 'id="skills" data-unreviewed="true"'), { required: true }), /approved portfolio additions/u);
  const summaries = new Set();
  for (const [, attrs, body] of cards) {
    const id = attrs.match(/\bid="([^"]+)"/u)[1];
    assert.ok(hasClass(attrs, 'skill-card'), id);
    assert.match(body, /<h3\b/u, id + ' has a category heading.');
    const infos = [...body.matchAll(/<details\b([^>]*)>([\s\S]*?)<\/details>/gu)];
    assert.equal(infos.length, 1, id);
    assert.ok(hasClass(infos[0][1], 'skill-info') && !/\bopen(?:\s|=|$)/u.test(infos[0][1]), id);
    const summary = infos[0][2].match(/^\s*<summary\b[^>]*>([\s\S]*?)<\/summary>/u)?.[1];
    assert.ok(summary?.replace(/<[^>]*>/gu, '').trim(), id);
    assert.ok(!/<(?:a|button|input|select|textarea)\b/u.test(summary), id + ' summary contains no nested control.');
    const summaryText = summary.replace(/<[^>]*>/gu, '').trim();
    assert.ok(!summaries.has(summaryText), 'Disclosure names identify their category.');
    summaries.add(summaryText);
    const visible = body.replace(infos[0][0], '');
    assert.match(visible, /\bclass="[^"]*\bskill-tags\b[^"]*"/u, id + ' keeps technologies outside the disclosure.');
    const cases = [...visible.matchAll(/<div\b([^>]*)>/gu)].filter(([, a]) => hasClass(a, 'skill-case'));
    const figures = [...visible.matchAll(/<figure\b[^>]*>([\s\S]*?)<\/figure>/gu)];
    assert.ok(cases.length >= 1, id + ' keeps a visible project case.');
    assert.equal(figures.length, cases.length, id + ' pairs every case with a figure.');
    for (const [, figure] of figures) assert.match(figure, /<img\b[^>]*\bsrc="\/portfolio\/media\/[^"]+"[^>]*>/u, id);
    const links = [...visible.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gu)].filter(([, a]) => hasClass(a, 'skill-project'));
    assert.deepEqual(links.map(([, a]) => a.match(/\bhref="([^"]+)"/u)?.[1]), mainCases[id], id);
    for (const [, , label] of links) assert.ok(label.replace(/<[^>]*>/gu, '').trim(), id + ' names its project before expansion.');
    for (const [, target] of body.matchAll(/\bhref="#([^"]+)"/gu)) assert.ok(html.includes('id="' + target + '"'), id + ' -> #' + target);
    if (id === 'stack-visual') {
      assert.equal(cases.length, 2);
      for (const source of ['gappun-1.webp', 'meal-3.webp']) assert.ok(visible.includes('src="/portfolio/media/' + source + '"'), source);
    }
    if (id === 'stack-sec') assert.ok(body.includes('href="#xdr-1"'), 'Related XDR work remains linked.');
  }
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
    if (file === 'index.html') continue; // Legacy entry is an HTTP redirect.
    const response = await appResponse(app, '/portfolio/' + file);
    assert.equal(response.status, 200, file);
    assert.equal(response.headers['content-type'], mime, file);
    assert.deepEqual(response.body, await readFile(new URL('../portfolio/' + file, import.meta.url)), file);
    const head = await appResponse(app, '/portfolio/' + file, 'HEAD');
    assert.equal(head.status, 200, file);
    assert.equal(head.body.length, 0, file);
  }
});

test('Legacy portfolio entries redirect to the root in Vercel and createApp without replacing fragments', async () => {
  const app = publicApp();
  const vercel = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  for (const path of ['/portfolio', '/portfolio/', '/portfolio/index.html']) {
    assert.deepEqual(vercel.redirects.find(rule => rule.source === path), { source: path, destination: '/', permanent: true });
    for (const method of ['GET', 'HEAD', 'POST']) {
      const response = await appResponse(app, path + '?from=legacy', method);
      assert.equal(response.status, 308, method + ' ' + path);
      assert.equal(response.headers.location, '/?from=legacy');
      // A fragment-free Location lets the browser inherit #works,
      // #other-work or #profile-top from the bookmarked source URL.
      assert.ok(!response.headers.location.includes('#'));
      assert.equal(response.body.length, 0);
    }
  }
  const fallback = await readFile(new URL('../portfolio/index.html', import.meta.url), 'utf8');
  assert.match(fallback, /<link rel="canonical" href="\/">/u);
  for (const fragment of ['works', 'other-work', 'profile-top']) assert.ok(fallback.includes('href="/#' + fragment + '"'));
  assert.ok(!fallback.includes('id="portfolio-overview"'));
});

async function start(t) {
  const server = createServer(publicApp());
  const agent = new Agent({ keepAlive: true, maxSockets: 1 });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {
    agent.destroy();
    return new Promise(resolve => { server.close(resolve); server.closeIdleConnections(); });
  });
  return { origin: 'http://127.0.0.1:' + server.address().port, agent };
}
async function http(origin, pathname, method = 'GET', agent) {
  return new Promise((resolve, reject) => {
    const req = httpRequest(origin + pathname, { method, agent }, res => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
      res.on('error', error => { error.message += ' response ' + method + ' ' + pathname; reject(error); });
    });
    req.on('error', error => { error.message += ' request ' + method + ' ' + pathname; reject(error); }); req.end();
  });
}

test('Local HTTP portfolio redirects, details, assets and MIME work while private paths and writes stay blocked', async t => {
  const { origin, agent } = await start(t);
  const localHttp = (path, method = 'GET') => http(origin, path, method, agent);
  for (const [file, mime] of portfolioPublicFiles) {
    if (file === 'index.html') continue; // Legacy entry is an HTTP redirect.
    const head = await localHttp('/portfolio/' + file, 'HEAD');
    assert.equal(head.status, 200, file);
    assert.equal(head.headers['content-type'], mime, file);
    assert.equal(head.body.length, 0, file);
  }
  for (const path of ['/portfolio', '/portfolio/', '/portfolio/index.html']) {
    for (const method of ['GET', 'HEAD']) {
      const redirect = await localHttp(path + '?from=legacy', method);
      assert.equal(redirect.status, 308, method + ' ' + path);
      assert.equal(redirect.headers.location, '/?from=legacy');
      assert.equal(redirect.body.length, 0);
    }
  }
  for (const route of ['/', ...['gappun', 'meal', 'studio', 'bibi', 'dashboard', 'diary', 'blog'].map(id => '/portfolio/' + id + '.html')]) {
    assert.equal((await localHttp(route)).status, 200, route);
    // Resolve links against the application-owned source document.
    const sourceFile = route === '/' ? '../index.html' : '../portfolio/' + route.split('/').pop();
    const html = await readFile(new URL(sourceFile, import.meta.url), 'utf8');
    if (route !== '/') {
      const listLinks = [...html.matchAll(/<a[^>]+href="([^"]+)"[^>]*>[^<]*프로젝트 목록/gu)];
      assert.equal(listLinks.length, 2, route);
      for (const link of listLinks) assert.equal(link[1], '/#works', route);
    }
    for (const match of html.matchAll(/(?:href|src)="([^"]+)"/gu)) {
      const link = new URL(match[1], origin + route);
      if (link.origin !== origin) continue;
      assert.equal((await localHttp(link.pathname + link.search, 'HEAD')).status, 200, route + ' -> ' + link.pathname);
    }
  }
  for (const route of [
    '/.env', '/.git/config', '/server/app.mjs', '/data/t08-state.json',
    '/portfolio/.env', '/portfolio/package.json', '/portfolio/media/unreviewed.webp',
    '/portfolio/media/../../.env', '/portfolio/%2e%2e/server/app.mjs',
    '/portfolio/media/%2f..%2f.env', '/portfolio/case.css/anything',
    '/portfolio/capture-current-report.json', '/portfolio/verification/report.json',
  ]) assert.equal((await localHttp(route)).status, 404, route);
  assert.equal((await localHttp('/portfolio/portfolio.pdf', 'POST')).status, 404);
});

