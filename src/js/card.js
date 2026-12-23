// 결과를 1080×1350 이미지로 그려 저장합니다. 색과 글꼴은 theme.json 값을 씁니다.
import { DATA, one } from './data.js';
import { threadInner } from './thread.js';

const W = 1080, H = 1350, { light, fixed, fonts } = DATA.theme;

export async function saveCard(who, r, t) {
  await Promise.all([
    document.fonts.load(`400 80px ${fonts.display}`, t.name + t.line + DATA.siteName + DATA.keyword),
    document.fonts.load(`400 40px ${fonts.body}`, '애착불안회피내답의평균')
  ]);
  const canvas = document.createElement('canvas'), x = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;
  x.fillStyle = light.band; x.fillRect(0, 0, W, H);
  x.textAlign = 'center';

  const text = (s, y, weight, size, family) => { x.fillStyle = light.ink; x.font = `${weight} ${size}px ${family}`; x.fillText(s, W / 2, y); };
  text(`${DATA.targets[who].of} 떠올린 나는`, 150, 400, 42, fonts.body);
  text(t.name, 300, 400, 124, fonts.display);
  text(t.line, 390, 400, 44, fonts.display);
  drawThread(x, r);
  text(`애착 불안 ${one(r.a)}   애착 회피 ${one(r.v)}`, 1080, 500, 46, fonts.body);
  text('7점 만점, 내 답의 평균', 1140, 400, 34, fonts.body);
  text(`${DATA.keyword}, ${DATA.siteName}`, 1270, 400, 34, fonts.display);

  const blob = await new Promise((ok, no) => canvas.toBlob(b => b ? ok(b) : no(new Error('blob')), 'image/png'));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `애착유형-${t.name}.png`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

// 화면의 SVG 실을 그대로 읽어 캔버스에 옮긴다
function drawThread(x, r) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.innerHTML = threadInner(r.a, r.v);
  const circle = (cx, cy, radius, fill) => { x.beginPath(); x.arc(cx, cy, radius, 0, 7); x.fillStyle = fill; x.fill(); };
  x.save();
  x.translate(20, 500); x.scale(1.04, 1.04);
  x.lineCap = x.lineJoin = 'round';
  const yarn = new Path2D(svg.querySelector('.yarn').getAttribute('d'));
  x.strokeStyle = light.anxiety; x.lineWidth = 9; x.stroke(yarn);
  x.strokeStyle = '#ffffff70'; x.lineWidth = 3; x.setLineDash([2, 11]); x.stroke(yarn); x.setLineDash([]);
  for (const [name, fill, hole] of [['.me', fixed.me, fixed.mehole], ['.you', light.you, fixed.youhole]]) {
    const g = svg.querySelector(name), [cx, cy] = g.getAttribute('transform').match(/[\d.]+/g).map(Number);
    circle(cx, cy, 62, fill);
    x.beginPath(); x.arc(cx, cy, 49, 0, 7); x.strokeStyle = '#0000001f'; x.lineWidth = 4; x.stroke();
    g.querySelectorAll('.hole').forEach(h => circle(cx + +h.getAttribute('cx'), cy - 4, 8.5, hole));
  }
  x.restore();
}
