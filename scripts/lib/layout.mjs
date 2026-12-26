// 모든 페이지가 함께 쓰는 틀: 머리말, 메뉴, 검색 정보, 꼬리말
import { existsSync } from 'node:fs';

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function createLayout({ cfg, theme, pages, asset }) {
  const url = f => cfg.siteUrl + (f === 'index.html' ? '' : f);
  const menu = pages.filter(p => p.nav && p.menu !== false);

  const header = here => `<header class="top"><div class="wrap"><a class="logo" href="index.html"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15"/><circle cx="11" cy="15" r="2.6"/><circle cx="21" cy="15" r="2.6"/></svg>${cfg.siteName}</a>
<nav aria-label="주요 메뉴">${menu.map(p => `<a href="${p.file}"${p.file === here ? ' aria-current="page"' : ''}>${p.nav}</a>`).join('')}</nav></div></header>`;

  const footer = `<footer><div class="wrap"><p>${cfg.siteName}는 자기 이해를 돕는 사이트이며 의학적·심리학적 진단을 대신하지 않아요.</p>
<p>마음이 많이 힘들다면 정신건강 위기상담전화 <a href="tel:15770199">1577-0199</a>, 자살예방 상담전화 <a href="tel:109">109</a>에서 24시간 도움을 받을 수 있어요.</p>
<p><a href="index.html">${cfg.keyword}</a><a href="about.html">검사 방법과 한계</a><a href="evidence.html">연구 근거</a></p></div></footer>`;

  function structuredData(p, image) {
    if (p.kind === 'home') return { '@context': 'https://schema.org', '@type': 'WebSite', name: cfg.siteName, alternateName: cfg.keyword, url: cfg.siteUrl, inLanguage: 'ko' };
    const u = url(p.file);
    return { '@context': 'https://schema.org', '@graph': [
      { '@type': 'Article', headline: p.title, description: p.desc, inLanguage: 'ko', datePublished: cfg.published, dateModified: p.updated, image, mainEntityOfPage: u, author: { '@type': 'Organization', name: cfg.siteName, url: url('about.html') }, ...(p.citations?.length ? { citation: p.citations } : {}) },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: cfg.keyword, item: cfg.siteUrl }, { '@type': 'ListItem', position: 2, name: p.h1, item: u }] }] };
  }

  /** p: 페이지 정보, body: 본문, scripts: 미리 불러올 js, end: </body> 앞에 넣을 것 */
  function render(p, body, { scripts = [], end = '' } = {}) {
    const image = cfg.siteUrl + (existsSync(`public/og-${p.name}.png`) ? `og-${p.name}.png` : 'og-index.png');
    const verify = [['google', cfg.googleVerification], ['naver', cfg.naverVerification]].filter(([, v]) => v).map(([k, v]) => `<meta name="${k}-site-verification" content="${esc(v)}">`).join('');
    const html = `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><title>${esc(p.title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(p.desc)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url(p.file)}"><meta name="robots" content="max-image-preview:large">`}${verify}
<meta property="og:type" content="${p.kind === 'home' ? 'website' : 'article'}"><meta property="og:site_name" content="${cfg.siteName}"><meta property="og:locale" content="ko_KR"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${url(p.file)}"><meta property="og:image" content="${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="icon.svg" type="image/svg+xml"><link rel="icon" href="icon-192.png" sizes="192x192"><link rel="apple-touch-icon" href="icon-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${esc(theme.fonts.href)}"><link rel="stylesheet" href="${asset}/css/site.css">${scripts.map(f => `<link rel="modulepreload" href="${asset}/js/${f}">`).join('')}
${p.noindex ? '' : `<script type="application/ld+json">${JSON.stringify(structuredData(p, image)).replace(/</g, '\\u003c')}</script>`}</head><body>
<a class="skip" href="#main">본문으로 건너뛰기</a>${header(p.file)}
<main id="main">${body}</main>
${footer}${end}</body></html>`;
    return html.replaceAll('href="index.html"', 'href="./"'); // 첫 화면 주소를 하나로 모은다
  }
  return { url, render };
}
