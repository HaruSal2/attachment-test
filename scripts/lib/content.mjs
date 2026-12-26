// content/ 와 설정 파일을 읽고, 빠진 것이 있으면 바로 멈춥니다.
import { readFileSync, readdirSync } from 'node:fs';

const text = f => readFileSync(f, 'utf8');
const json = f => { try { return JSON.parse(text(f)); } catch (e) { throw new Error(`${f}: JSON 형식이 잘못되었습니다 (${e.message})`); } };

export function loadContent() {
  return {
    cfg: json('site.config.json'), theme: json('theme.json'),
    types: json('content/types.json'), targets: json('content/targets.json'), facets: json('content/facets.json'), levels: json('content/levels.json'),
    items: json('content/questions.json').items, library: json('content/references.json'), pages: loadPages()
  };
}

// content/pages 에 파일을 넣으면 메뉴와 사이트맵에 자동으로 들어갑니다.
function loadPages() {
  return readdirSync('content/pages').filter(f => f.endsWith('.html')).map(file => {
    const raw = text(`content/pages/${file}`), m = raw.match(/^<!--\s*(\{[\s\S]*?\})\s*-->/);
    if (!m) throw new Error(`${file}: 맨 위에 <!-- { … } --> 정보가 없습니다`);
    const meta = JSON.parse(m[1]);
    for (const k of ['order', 'updated', 'title', 'desc']) if (meta[k] === undefined) throw new Error(`${file}: "${k}" 가 없습니다`);
    return { ...meta, file, name: file.slice(0, -5), body: raw.slice(m[0].length) };
  }).sort((a, b) => a.order - b.order);
}
