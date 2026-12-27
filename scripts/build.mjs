// node scripts/build.mjs  →  dist/ 에 완성된 사이트가 만들어집니다. 외부 패키지가 필요 없습니다.
// 순서: 1 내용 읽기 → 2 색과 js 묶기 → 3 페이지 만들기 → 4 404, 사이트맵
import { readFileSync, writeFileSync, readdirSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { loadContent } from './lib/content.mjs';
import { numberCitations, evidencePage } from './lib/citations.mjs';
import { createLayout } from './lib/layout.mjs';
import { threadSvg } from '../src/js/thread.js';
import { paras, eyes, loop, plan, letter } from '../src/js/parts.js';
import { home } from '../content/home.mjs';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const OUT = 'dist', write = (f, s) => writeFileSync(`${OUT}/${f}`, s);
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);

// 1. 내용 읽기
const content = loadContent(), { cfg, theme, types, targets, facets, levels, items, library, pages } = content;

// 2. 색과 글꼴 변수 + CSS, JS. 내용이 바뀌면 폴더 이름도 바뀌어 방문자에게 옛 파일이 남지 않습니다.
const vars = [
  ...Object.keys(theme.light).map(k => `--${k}:light-dark(${theme.light[k]},${theme.dark[k]})`),
  ...Object.entries(theme.sizes).map(([k, v]) => `--size-${k}:${v}`),
  ...Object.entries(theme.fixed).map(([k, v]) => `--${k}:${v}`), `--disp:${theme.fonts.display}`, `--body:${theme.fonts.body}`].join(';');
const css = `:root{color-scheme:light dark;${vars}}\n` + readdirSync('src/css').sort().map(f => readFileSync(`src/css/${f}`, 'utf8')).join('\n');
const js = readdirSync('src/js').sort(), hash = createHash('sha256').update(css);
for (const f of js) hash.update(f).update(readFileSync(`src/js/${f}`));
const asset = 'assets/' + hash.digest('hex').slice(0, 10);
mkdirSync(`${OUT}/${asset}/css`, { recursive: true });
write(`${asset}/css/site.css`, css);
cpSync('src/js', `${OUT}/${asset}/js`, { recursive: true });
cpSync('public', OUT, { recursive: true });

// 3. 페이지 만들기
const { url, render } = createLayout({ cfg, theme, pages, asset });
const cite = ids => ids.map(id => `[[${id}]]`).join('');
const facetList = () => `<dl class="pairs">${Object.values(facets).map(f => `<div><dt>${f.dim === 'a' ? '불안' : '회피'}: ${f.name}</dt><dd>${f.what}</dd></div>`).join('')}</dl>`;

function homePage(p) {
  const refs = Object.fromEntries(Object.entries(library.items).map(([k, r]) => [k, r.short]));
  const data = { siteUrl: cfg.siteUrl, siteName: cfg.siteName, keyword: cfg.keyword, storagePrefix: cfg.storagePrefix, types, targets, facets, levels, items, refs, theme };
  return render(p, home({ types, targets, facets, n: items.length, threadSvg }), {
    scripts: js.filter(f => f !== 'shared.js'),
    end: `<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script><script type="module" src="${asset}/js/main.js"></script>`
  });
}

function articlePage(p) {
  const t = types[p.type], toc = [];
  // 본문의 {{이름}} 자리에 들어가는 조각
  const slots = { eyes: () => eyes(t, cite), loop: () => loop(t), plan: () => plan(t, cite), letter: () => letter(t), facets: facetList, evidence: () => evidencePage(library) };
  const filled = p.body.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!slots[k]) throw new Error(`${p.file}: {{${k}}} 를 모릅니다`); return slots[k](); });
  const { body, list, used } = numberCitations(filled, library, p.file);
  p.citations = used.map(id => library.items[id].url).filter(Boolean);
  const text = (body + list).replace(/<h2>(.*?)<\/h2>/g, (_, h) => { toc.push(h); return `<h2 id="s${toc.length}">${h}</h2>`; });
  return render(p, `<article><div class="band"><div class="wrap"><nav class="crumb" aria-label="현재 위치"><a href="index.html">${cfg.keyword}</a><span aria-hidden="true">/</span>${p.nav}</nav>
<div class="headrow"><div><h1>${p.h1}</h1><p class="lead">${p.lead || t.line}</p>${t ? `<p>${t.thread}</p>` : ''}</div>${threadSvg(...(p.at || t.at))}</div></div></div>
${t ? '<div id="shared" hidden></div>' : ''}
<div class="wrap body"><nav class="toc" aria-label="목차">${toc.map((h, i) => `<a href="#s${i + 1}">${h}</a>`).join('')}</nav>
<div class="text"><details class="toc-m"><summary>이 글의 차례</summary>${toc.map((h, i) => `<a href="#s${i + 1}">${h}</a>`).join('')}</details>
${t ? paras(t.summary, '', 'sum') : ''}${text}</div></div></article>
<section class="cta"><div class="wrap"><h2>나와 그 사람 사이는 어떤 모양일까</h2><p>연인, 친구, 가족 중 한 사람을 떠올리며 ${items.length}문항에 답해 보세요.</p><a class="go" href="index.html">${cfg.keyword} 하러 가기</a></div></section>`,
  { end: t ? `<script type="module" src="${asset}/js/shared.js"></script>` : '' });
}
for (const p of pages) write(p.file, p.kind === 'home' ? homePage(p) : articlePage(p));

// 4. 404, 사이트맵, robots
write('404.html', render({ file: '404.html', name: '404', title: '페이지를 찾을 수 없어요', desc: '주소가 바뀌었거나 없는 페이지예요.', noindex: true },
  '<section class="cta"><div class="wrap"><h1>실이 여기서 끊겼어요</h1><p>주소가 바뀌었거나 없는 페이지예요. 테스트 첫 화면으로 돌아가면 이어서 볼 수 있어요.</p><a class="go" href="index.html">첫 화면으로 가기</a></div></section>')
  .replace(/(href|src)="(?!https?:|#|tel:)([^"]+)"/g, (_, a, h) => `${a}="${cfg.siteUrl}${h === './' ? '' : h}"`));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `<url><loc>${url(p.file)}</loc><lastmod>${p.updated}</lastmod></url>`).join('\n')}\n</urlset>\n`);
// robots.txt는 도메인 맨 위에 올라갈 때만 효력이 있습니다
if (new URL(cfg.siteUrl).pathname === '/') write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${cfg.siteUrl}sitemap.xml\n`);
console.log(`완료: ${pages.length}쪽 → ${OUT}/`);
