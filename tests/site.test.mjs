// 완성된 dist/ 검사: 끊긴 링크, 검색 정보, 다른 사이트와의 분리
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync as rd, readdirSync, existsSync, statSync } from 'node:fs';
import { join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)), dist = join(root, 'dist'), cfg = JSON.parse(rd(join(root, 'site.config.json')));
const files = readdirSync(dist, { recursive: true }).filter(f => statSync(join(dist, f)).isFile()).map(f => f.split(sep).join('/'));
const html = Object.fromEntries(files.filter(f => f.endsWith('.html')).map(f => [f, rd(join(dist, f), 'utf8')]));
const pages = Object.entries(html).filter(([f]) => f !== '404.html');
const pick = (s, re) => s.match(re)?.[1];

test('사이트 안의 링크와 파일이 모두 있다', () => {
  for (const [f, s] of Object.entries(html)) for (const [, raw] of s.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const h = raw.startsWith(cfg.siteUrl) ? raw.slice(cfg.siteUrl.length) || './' : raw;
    if (/^(https?:|tel:)/.test(h)) continue;
    if (h[0] === '#') { assert.ok(s.includes(`id="${h.slice(1)}"`), `${f}: ${h}`); continue; }
    const [file, id] = (h === './' ? 'index.html' : h).split('#');
    assert.ok(existsSync(join(dist, file)), `${f}: ${h}`);
    if (id) assert.ok(html[file].includes(`id="${id}"`), `${f}: ${h}`);
  }
});
test('페이지마다 제목, 설명, 대표 주소, h1이 하나씩 있고 겹치지 않는다', () => {
  const seen = new Set();
  for (const [f, s] of pages) {
    const title = pick(s, /<title>(.*?)<\/title>/), desc = pick(s, /name="description" content="(.*?)"/);
    assert.ok(title.length <= 45, `${f}: 제목이 깁니다`); assert.ok(desc.length >= 50 && desc.length <= 120, `${f}: 설명 ${desc.length}자`);
    assert.equal((s.match(/<h1/g) || []).length, 1, f);
    assert.equal(pick(s, /rel="canonical" href="(.*?)"/), cfg.siteUrl + (f === 'index.html' ? '' : f));
    for (const x of [title, desc]) { assert.ok(!seen.has(x), `${f}: 겹침`); seen.add(x); }
    JSON.parse(pick(s, /ld\+json">(.*?)<\/script>/));
    assert.ok(existsSync(join(dist, pick(s, /og:image" content="(.*?)"/).slice(cfg.siteUrl.length))), `${f}: 공유 이미지`);
  }
});
test('사이트맵에 모든 페이지가 있다', () => {
  const map = rd(join(dist, 'sitemap.xml'), 'utf8');
  assert.equal((map.match(/<loc>/g) || []).length, pages.length);
  for (const [f] of pages) assert.ok(map.includes(`<loc>${cfg.siteUrl}${f === 'index.html' ? '' : f}</loc>`), f);
});
test('같은 도메인의 다른 사이트를 가리키거나 저장 공간을 함께 쓰지 않는다', () => {
  const host = new URL(cfg.siteUrl).host;
  for (const f of files.filter(f => /\.(html|js|css|xml)$/.test(f))) {
    const s = rd(join(dist, f), 'utf8');
    for (const [u] of s.matchAll(new RegExp(`https?://${host.replaceAll('.', '\\.')}[^"'\\s<)]*`, 'g'))) assert.ok(u.startsWith(cfg.siteUrl), `${f}: ${u}`);
    assert.doesNotMatch(s, /(?:href|src)="\//, `${f}: /로 시작하는 주소는 도메인 맨 위를 가리킵니다`);
    if (f.endsWith('.js') && !f.endsWith('store.js')) assert.doesNotMatch(s, /localStorage|sessionStorage|indexedDB|document\.cookie/, `${f}: 저장은 store.js로만`);
  }
  assert.match(cfg.storagePrefix, /^attachment-test:/);
});
test('글자색과 바탕색의 대비가 4.5 이상이다', () => {
  const t = JSON.parse(rd(join(root, 'theme.json')));
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  for (const m of ['light', 'dark']) for (const bg of ['paper', 'band', 'tint']) for (const fg of ['ink', 'soft', 'avoidance', 'label']) {
    if (fg === 'label' && bg === 'band') continue; // 이 조합은 쓰지 않는다
    assert.ok(ratio(t[m][fg], t[m][bg]) >= 4.5, `${m}: ${fg} / ${bg} = ${ratio(t[m][fg], t[m][bg]).toFixed(2)}`);
  }
  assert.ok(ratio(t.fixed.deep, t.fixed.note) >= 4.5);
});
test('글자 크기는 theme.json의 다섯 단계만 쓴다', () => {
  for (const f of readdirSync(join(root, 'src/css'))) assert.doesNotMatch(rd(join(root, 'src/css', f), 'utf8'), /font(?:-size)?:[^;}]*\d(?:px|rem)/, `${f}: var(--size-s · m · l · xl · xxl)를 써 주세요`);
});
test('글 한 문단이 너무 길지 않다', () => {
  for (const [f, s] of pages) for (const [, p] of s.replace(/<section class="refs">[\s\S]*?<\/section>/, '').matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/g)) {
    const t = p.replace(/<sup>.*?<\/sup>/g, '').replace(/<[^>]+>/g, '');
    if (f !== 'evidence.html') assert.ok(t.length <= 130, `${f}: ${t.length}자 "${t.slice(0, 30)}…" 문단을 나눠 주세요`);
  }
});
