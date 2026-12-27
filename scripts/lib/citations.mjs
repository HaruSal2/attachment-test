// 본문의 [[논문id]] 를 번호로 바꾸고, 쓰인 순서대로 참고 목록을 만듭니다.
const esc = s => s.replace(/&/g, '&amp;');

export function numberCitations(html, library, file) {
  const used = [];
  const body = html.replace(/\[\[([a-z0-9]+)\]\]/g, (_, id) => {
    if (!library.items[id]) throw new Error(`${file}: references.json 에 "${id}" 가 없습니다`);
    if (!used.includes(id)) used.push(id);
    return `<sup><a href="#ref-${id}" aria-label="참고 ${used.indexOf(id) + 1}: ${library.items[id].short.replace('&', '&amp;')}">${used.indexOf(id) + 1}</a></sup>`;
  });
  const list = used.length ? `
<section class="refs"><h2>참고한 연구</h2><ol>${used.map(id => {
    const r = library.items[id];
    return `<li id="ref-${id}">${esc(r.cite)} ${r.url ? `<a href="${r.url}">${r.link || '원문 정보'}</a> ` : ''}<a href="evidence.html#${id}">쉬운 설명</a></li>`;
  }).join('')}</ol></section>` : '';
  return { body, list, used };
}

export const evidencePage = ({ groups, items }) => Object.entries(groups).map(([g, title]) => `
<h2>${title}</h2>
<div class="papers">${Object.entries(items).filter(([, r]) => r.group === g).map(([id, r]) => `
  <article id="${id}"><h3>${esc(r.short)}</h3><p class="found">${r.found}</p>
    <dl><div><dt>쓴 곳</dt><dd>${r.used}</dd></div><div><dt>조심할 점</dt><dd>${r.limit}</dd></div></dl>
    <details><summary>논문 제목${r.url ? '과 원문' : ''}</summary><p class="small">${esc(r.cite)}${r.url ? ` <a href="${r.url}">${r.link || '원문 정보'}</a>` : ''}</p></details></article>`).join('')}</div>`).join('');
