// 채점 규칙. 기준을 바꾸려면 이 파일만 고치면 됩니다. 이유는 docs/DESIGN.md 의 ‘채점’에 적어 두었습니다.
export const MID = 4;            // 1~7점의 중간. 이상이면 그 축이 ‘높음’
export const NEAR = 0.4;         // 중간에서 이 거리 안이면 ‘경계’
export const LOW = 3, HIGH = 5;  // 풀이 단계: 3점 미만 낮음, 5점 이상 높음

export const typeOf = (a, v) => a >= MID ? (v >= MID ? 'fearful' : 'anxious') : (v >= MID ? 'avoidant' : 'secure');
export const levelOf = n => n < LOW ? 'low' : n < HIGH ? 'mid' : 'high';

const mean = l => l.reduce((s, x) => s + x, 0) / l.length;
const groupMean = (list, key) => {
  const g = {};
  for (const q of list) (g[q[key]] ??= []).push(q.pt);
  return Object.fromEntries(Object.entries(g).map(([k, l]) => [k, mean(l)]));
};

/** items: 문항 목록, answers: { 문항id: 1~7 } */
export function score(items, answers) {
  const keyed = items.map(q => ({ ...q, raw: answers[q.id], pt: q.rev ? 8 - answers[q.id] : answers[q.id] }));
  const { a, v } = groupMean(keyed, 'dim'), facets = groupMean(keyed, 'facet');

  // 경계: 한 축이라도 중간에 가까우면 그 너머의 유형도 함께 알려 준다
  const across = n => Math.abs(n - MID) < NEAR ? [n, n >= MID ? 1 : 7] : [n], type = typeOf(a, v);
  const near = [...new Set(across(a).flatMap(x => across(v).map(y => typeOf(x, y))))].filter(t => t !== type);

  // 성실도: 한 번호만 눌렀거나, 정방향과 역방향 문항의 답이 크게 어긋나면 알린다
  const gap = d => {
    const part = rev => mean(keyed.filter(q => q.dim === d && !!q.rev === rev).map(q => q.pt));
    return Math.abs(part(true) - part(false));
  };
  const shaky = new Set(keyed.map(q => q.raw)).size === 1 || Math.max(gap('a'), gap('v')) >= 3;

  return { a, v, type, near, facets, shaky, top: keyed.filter(q => q.pt >= 5).sort((x, y) => y.pt - x.pt).slice(0, 4) };
}
