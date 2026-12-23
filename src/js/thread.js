// 두 단추를 잇는 실을 그립니다. 불안(anx)이 높을수록 엉키고, 회피(avo)가 높을수록 멀어지며 끊깁니다. 점수 범위 1~7.
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const f = n => n.toFixed(1);

export function threadInner(anx, avo, W = 1000, H = 380) {
  const a = clamp((anx - 1) / 6, 0, 1), v = clamp((avo - 1) / 6, 0, 1);
  const R = 62, cy = H * .5, d = W * (.33 + .47 * v), x0 = (W - d) / 2, x1 = (W + d) / 2;
  const sag = (1 - a) * (92 - 44 * v) + 8, loops = a * 8;
  const ramp = (p, q) => { const t = clamp((a - p) / (q - p), 0, 1); return t * t * (3 - 2 * t) };
  const ry = ramp(.15, .75) * 74 + ramp(.7, 1) * 22, rx = ramp(.4, .72) * 80; // 중간 불안은 물결, 높은 불안은 고리
  const hx0 = x0 + 0, hx1 = x1 - 0, N = 420, pts = [];
  // 회피가 높으면 고리가 양 끝으로 몰린다
  for (let i = 0; i <= N; i++) {
    const t = i / N, env = Math.pow(Math.sin(Math.PI * t), .55);
    const ends = v > .55 ? .35 + .65 * Math.abs(Math.cos(Math.PI * t)) : 1;
    const k = 2 * Math.PI * loops * t, w = env * ends * (1 + .22 * Math.sin(5.3 * t * Math.PI + 1));
    pts.push([hx0 + (hx1 - hx0) * t + w * rx * .82 * Math.sin(k), cy + sag * Math.sin(Math.PI * t) + w * ry * (1 - Math.cos(k)) * .5 * (Math.floor(loops * t) % 2 ? -1 : 1)]);
  }
  const gap = clamp((v - .5) * .5, 0, .24), line = p => p.map((q, i) => (i ? 'L' : 'M') + f(q[0]) + ' ' + f(q[1])).join('');
  const m0 = Math.round(N * (.5 - gap / 2)), m1 = Math.round(N * (.5 + gap / 2));
  const path = gap > .01 ? line(pts.slice(0, m0)) + line(pts.slice(m1)) : line(pts);
  const button = (x, look, cls) => `<g class="${cls}" transform="translate(${f(x)} ${f(cy)})"><circle r="${R}"/><circle class="rim" r="${R - 13}"/><circle class="hole" cx="${-17 + look}" cy="-4" r="8.5"/><circle class="hole" cx="${17 + look}" cy="-4" r="8.5"/></g>`;
  // 단추 구멍은 서로를 바라보는 방향. 회피가 높으면 상대 쪽 시선이 돌아간다
  return `<path class="yarn" d="${path}"/><path class="ply" d="${path}"/>${button(x0, 9 * (1 - v) + 1, 'me')}${button(x1, v > .5 ? 9 : -9, 'you')}`;
}
export const threadSvg = (anx, avo, label = '') =>
  `<svg class="thread" viewBox="0 0 1000 380" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${threadInner(anx, avo)}</svg>`;
