// npm run images  →  공유 이미지(public/og-*.png)와 아이콘을 다시 만듭니다. 색이나 제목을 바꿨을 때만 실행하세요.
// 처음 한 번: npm i --no-save playwright && npx playwright install chromium
import { readFileSync as rd, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { threadSvg } from '../src/js/thread.js';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const { chromium } = await import('playwright').catch(() => { console.error('먼저 실행하세요: npm i --no-save playwright && npx playwright install chromium'); process.exit(1); });
const theme = JSON.parse(rd('theme.json')), types = JSON.parse(rd('content/types.json')), site = JSON.parse(rd('site.config.json'));
const { light: L, fixed: F, fonts } = theme;
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const file of readdirSync('content/pages')) {
  const meta = JSON.parse(rd(`content/pages/${file}`, 'utf8').match(/^<!--\s*(\{[\s\S]*?\})\s*-->/)[1]), t = types[meta.type];
  const title = t?.name || meta.h1 || site.keyword, sub = t?.line || meta.ogText || '';
  await page.setContent(`<link rel="stylesheet" href="${fonts.href}"><style>*{box-sizing:border-box}body{margin:0;padding:62px 70px;height:630px;overflow:hidden;background:${L.band};color:${L.ink};font-family:${fonts.body}}
    h1{font:400 80px/1.3 ${fonts.display};letter-spacing:-.025em;margin:0}p{font-size:34px;margin:14px 0}svg{display:block;width:900px;margin:-6px auto 0;overflow:visible}
    .yarn,.ply{fill:none;stroke-linecap:round;stroke-linejoin:round}.yarn{stroke:${L.anxiety};stroke-width:8}.ply{stroke:#fff6;stroke-width:2.4;stroke-dasharray:2 10}
    .me circle{fill:${F.me}}.you circle{fill:${L.you}}.me .rim,.you .rim{fill:none;stroke:#0000001f;stroke-width:3}.me .hole{fill:${F.mehole}}.you .hole{fill:${F.youhole}}</style><h1>${title}</h1><p>${sub}</p>${threadSvg(...(t?.at || meta.at || [6.4, 3]))}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/og-${file.slice(0, -5)}.png` });
}
await page.setViewportSize({ width: 192, height: 192 });
await page.setContent(`<style>body{margin:0}svg{width:192px;display:block}</style>${rd('public/icon.svg', 'utf8')}`);
await page.screenshot({ path: 'public/icon-192.png', omitBackground: true });
await browser.close();
