// node scripts/build.mjs  →  dist/ 에 완성된 사이트가 만들어집니다. 외부 패키지가 필요 없습니다.
import { readFileSync as rd, writeFileSync as wr, readdirSync, mkdirSync, cpSync, existsSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { threadSvg } from '../src/js/thread.js';
import { home } from '../content/home.mjs';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const json = f => JSON.parse(rd(f, 'utf8'));
const cfg = json('site.config.json'), theme = json('theme.json'), types = json('content/types.json'), targets = json('content/targets.json'), qs = json('content/questions.json').items;
const out = 'dist', url = f => cfg.siteUrl + (f === 'index.html' ? '' : f);
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
rmSync(out, { recursive: true, force: true });
mkdirSync(out);

// 1. 색과 글꼴 변수 + CSS, JS. 내용이 바뀌면 폴더 이름도 바뀌어 방문자에게 옛 파일이 남지 않습니다.
const vars = Object.keys(theme.light).map(k => `--${k}:light-dark(${theme.light[k]},${theme.dark[k]})`)
  .concat(Object.entries(theme.fixed).map(([k, v]) => `--${k}:${v}`), `--disp:${theme.fonts.display}`, `--body:${theme.fonts.body}`).join(';');
const css = `:root{color-scheme:light dark;${vars}}\n` + rd('src/css/site.css', 'utf8');
const js = readdirSync('src/js').sort();
const asset = 'assets/' + createHash('sha256').update(css).update(js.map(f => f + rd(`src/js/${f}`, 'utf8')).join('')).digest('hex').slice(0, 10);
mkdirSync(`${out}/${asset}/css`, { recursive: true });
wr(`${out}/${asset}/css/site.css`, css);
cpSync('src/js', `${out}/${asset}/js`, { recursive: true });
cpSync('public', out, { recursive: true });

// 2. 글 읽기. content/pages 에 파일을 넣으면 자동으로 메뉴와 사이트맵에 들어갑니다.
const pages = readdirSync('content/pages').filter(f => f.endsWith('.html')).map(file => {
  const raw = rd(`content/pages/${file}`, 'utf8'), m = raw.match(/^<!--\s*(\{[\s\S]*?\})\s*-->/);
  if (!m) throw new Error(`${file}: 맨 위에 <!-- { … } --> 정보가 없습니다`);
  const meta = JSON.parse(m[1]);
  for (const k of ['order', 'updated', 'title', 'desc']) if (meta[k] === undefined) throw new Error(`${file}: "${k}" 가 없습니다`);
  return { ...meta, file, name: file.slice(0, -5), body: raw.slice(m[0].length) };
}).sort((a, b) => a.order - b.order);

// 3. 공통 틀과 페이지
const nav = here => `<header class="top"><div class="wrap"><a class="logo" href="index.html"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15"/><circle cx="11" cy="15" r="2.6"/><circle cx="21" cy="15" r="2.6"/></svg>${cfg.siteName}</a><nav aria-label="주요 메뉴">${pages.filter(p => p.nav && p.menu !== false).map(p => `<a href="${p.file}"${p.file === here ? ' aria-current="page"' : ''}>${p.nav}</a>`).join('')}</nav></div></header>`;
const foot = `<footer><div class="wrap"><p>${cfg.siteName}는 자기 이해를 돕는 사이트이며 의학적·심리학적 진단을 대신하지 않아요.</p><p>마음이 많이 힘들다면 정신건강 위기상담전화 <a href="tel:15770199">1577-0199</a>, 자살예방 상담전화 <a href="tel:109">109</a>에서 24시간 도움을 받을 수 있어요.</p><p><a href="index.html">애착유형 테스트</a><a href="about.html">검사 방법과 한계</a></p></div></footer>`;
const ld = o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
function shell(p, body, extra = '') {
  const og = existsSync(`public/og-${p.name}.png`) ? `og-${p.name}.png` : 'og-index.png', u = url(p.file);
  const data = p.kind === 'home'
    ? { '@context': 'https://schema.org', '@type': 'WebSite', name: cfg.siteName, alternateName: cfg.keyword, url: cfg.siteUrl, inLanguage: 'ko' }
    : { '@context': 'https://schema.org', '@graph': [
        { '@type': 'Article', headline: p.title, description: p.desc, inLanguage: 'ko', datePublished: cfg.published, dateModified: p.updated, image: cfg.siteUrl + og, mainEntityOfPage: u, author: { '@type': 'Organization', name: cfg.siteName, url: url('about.html') } },
        { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: '애착유형 테스트', item: cfg.siteUrl }, { '@type': 'ListItem', position: 2, name: p.h1, item: u }] }] };
  const doc = `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><title>${esc(p.title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(p.desc)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${u}"><meta name="robots" content="max-image-preview:large">`}
${cfg.googleVerification ? `<meta name="google-site-verification" content="${cfg.googleVerification}">` : ''}${cfg.naverVerification ? `<meta name="naver-site-verification" content="${cfg.naverVerification}">` : ''}
<meta property="og:type" content="${p.kind === 'home' ? 'website' : 'article'}"><meta property="og:site_name" content="${cfg.siteName}"><meta property="og:locale" content="ko_KR"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${u}"><meta property="og:image" content="${cfg.siteUrl + og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="icon.svg" type="image/svg+xml"><link rel="icon" href="icon-192.png" sizes="192x192"><link rel="apple-touch-icon" href="icon-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${esc(theme.fonts.href)}">
<link rel="stylesheet" href="${asset}/css/site.css">${(p.scripts || []).map(f => `<link rel="modulepreload" href="${asset}/js/${f}">`).join('')}
${p.noindex ? '' : ld(data)}</head><body>
<a class="skip" href="#main">본문으로 건너뛰기</a>${nav(p.file)}
<main id="main">${body}</main>
${foot}${extra}</body></html>`;
  return doc.replaceAll('href="index.html"', 'href="./"'); // 첫 화면 주소를 하나로 모은다
}
for (const p of pages) {
  if (p.kind === 'home') {
    const data = JSON.stringify({ siteUrl: cfg.siteUrl, siteName: cfg.siteName, keyword: cfg.keyword, storagePrefix: cfg.storagePrefix, types, targets, items: qs, theme }).replace(/</g, '\\u003c');
    p.scripts = ['main.js', 'data.js', 'store.js', 'quiz.js', 'result.js', 'card.js', 'thread.js', 'score.js'];
    wr(`${out}/${p.file}`, shell(p, home({ types, targets, n: qs.length, threadSvg }), `<script type="application/json" id="data">${data}</script><script type="module" src="${asset}/js/main.js"></script>`));
    continue;
  }
  const t = types[p.type]; let i = 0; const toc = [];
  const text = p.body.replace(/<h2>(.*?)<\/h2>/g, (_, h) => { const id = 's' + ++i; toc.push([id, h]); return `<h2 id="${id}">${h}</h2>`; });
  const at = p.at || t.at;
  const body = `<article><div class="band"><div class="wrap"><nav class="crumb" aria-label="현재 위치"><a href="index.html">애착유형 테스트</a><span aria-hidden="true">/</span>${p.nav}</nav>
<div class="headrow"><div><h1>${p.h1}</h1><p class="lead">${p.lead || t.line}</p>${t ? `<p>${t.thread}</p>` : ''}</div>${threadSvg(...at)}</div></div></div>
${t ? '<div id="shared" hidden></div>' : ''}
<div class="wrap body"><nav class="toc" aria-label="목차">${toc.map(([id, h]) => `<a href="#${id}">${h}</a>`).join('')}</nav><div class="text">${t ? `<p class="sum">${t.summary}</p>` : ''}${text}</div></div></article>
<section class="cta"><div class="wrap"><h2>나와 그 사람 사이는 어떤 모양일까</h2><p>연인, 친구, 가족 중 한 사람을 떠올리며 24문항에 답해 보세요.</p><a class="go" href="index.html">애착유형 테스트 하러 가기</a></div></section>`;
  wr(`${out}/${p.file}`, shell(p, body, t ? `<script type="module" src="${asset}/js/shared.js"></script>` : ''));
}

// 4. 404, 사이트맵
const nf = shell({ file: '404.html', name: '404', title: '페이지를 찾을 수 없어요', desc: '주소가 바뀌었거나 없는 페이지예요.', noindex: true },
  `<section class="cta"><div class="wrap"><h1>실이 여기서 끊겼어요</h1><p>주소가 바뀌었거나 없는 페이지예요. 테스트 첫 화면으로 돌아가면 이어서 볼 수 있어요.</p><a class="go" href="index.html">첫 화면으로 가기</a></div></section>`)
  .replace(/(href|src)="(?!https?:|#|tel:)([^"]+)"/g, (_, a, h) => `${a}="${cfg.siteUrl}${h}"`);
wr(`${out}/404.html`, nf);
wr(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `<url><loc>${url(p.file)}</loc><lastmod>${p.updated}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log(`완료: ${pages.length}쪽 → ${out}/`);
