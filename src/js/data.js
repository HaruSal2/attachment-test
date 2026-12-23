// 빌드할 때 첫 화면 HTML에 넣어 둔 내용(문항, 유형, 대상, 색)을 읽습니다.
export const DATA = JSON.parse(document.getElementById('data').textContent);
export const $ = id => document.getElementById(id);
export const one = n => n.toFixed(1);
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
