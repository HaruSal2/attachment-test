// 채점. 여기만 고치면 유형 기준이 바뀝니다.
export const MID = 4;      // 1~7점 척도의 중간. 이보다 높으면 '그렇다' 쪽 답이 더 많다는 뜻
export const NEAR = 0.4;   // 중간에서 이 거리 안이면 '경계'로 안내

export const typeOf = (a, v) => a >= MID ? (v >= MID ? 'fearful' : 'anxious') : (v >= MID ? 'avoidant' : 'secure');

const mean = l => l.reduce((s, x) => s + x, 0) / l.length;
export function score(items, answers) {
  const keyed = items.map(q => ({ ...q, raw: answers[q.id], pt: q.rev ? 8 - answers[q.id] : answers[q.id] }));
  const dim = d => keyed.filter(q => q.dim === d);
  const a = mean(dim('a').map(q => q.pt)), v = mean(dim('v').map(q => q.pt));
  // 정방향·역방향 문항의 답이 크게 어긋나면 급하게 답했을 가능성을 알린다
  const gap = d => Math.abs(mean(dim(d).filter(q => q.rev).map(q => q.pt)) - mean(dim(d).filter(q => !q.rev).map(q => q.pt)));
  const near = [];
  if (Math.abs(a - MID) < NEAR) near.push(typeOf(a >= MID ? 1 : 7, v));
  if (Math.abs(v - MID) < NEAR) near.push(typeOf(a, v >= MID ? 1 : 7));
  return {
    a, v, type: typeOf(a, v), near,
    shaky: new Set(keyed.map(q => q.raw)).size === 1 || Math.max(gap('a'), gap('v')) >= 3,
    top: keyed.filter(q => q.pt >= 5).sort((x, y) => y.pt - x.pt).slice(0, 3)
  };
}
