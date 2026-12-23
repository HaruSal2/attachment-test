// 결과 화면: 점수를 받아 HTML을 만들고 공유, 저장, 다시 하기를 연결합니다.
import { DATA, $, one } from './data.js';
import { score } from './score.js';
import { results } from './store.js';
import { threadSvg } from './thread.js';
import { saveCard } from './card.js';

const { types, targets, items } = DATA;
const pct = n => ((n - 1) / 6 * 100).toFixed(1);

const meter = (n, name, cls, low, high) => `
  <div class="meter ${cls}"><p><b>${name}</b><strong>${one(n)}</strong></p>
    <div role="img" aria-label="7점 중 ${one(n)}점"><i style="width:${pct(n)}%"></i></div>
    <p class="small"><span>${low}</span><span>${high}</span></p></div>`;

const dot = (who, r, now) => `<b class="${now ? 'now' : ''}" style="left:${pct(r.v)}%;top:${100 - pct(r.a)}%"><small>${targets[who].name}</small></b>`;

const map = (who, r) => `
  <div class="map" role="img" aria-label="불안 ${one(r.a)}점, 회피 ${one(r.v)}점의 위치"><em class="u">불안 높음</em><em class="r">회피 높음</em>
    ${['anxious', 'fearful', 'secure', 'avoidant'].map(k => `<span class="${k === r.type ? 'on' : ''}">${types[k].name}</span>`).join('')}
    ${Object.entries(results.all()).filter(([k]) => k !== who).map(([k, x]) => dot(k, x)).join('')}${dot(who, r, true)}</div>`;

const tips = top => top.length
  ? `<h2>유난히 크게 답한 마음</h2><ul class="tips">${top.map(q => `<li><b>“${q.text}”${q.rev ? '에 아니라고 답했어요' : ''}</b><p>${q.tip}</p></li>`).join('')}</ul>`
  : '<h2>크게 흔들리는 문항이 없었어요</h2><p>불안이나 회피 쪽으로 크게 기운 답이 없었어요. 지금 이 관계에서 비교적 편안하게 지내고 있다는 뜻일 수 있어요.</p>';

const view = (who, r, t) => `
<div class="rhead"><div class="wrap"><div>
  <p class="who">${targets[who].of} 떠올린 나는</p><h2 id="rt" tabindex="-1">${t.name}</h2><p class="lead">${t.line}</p><p>${t.thread}</p>
  ${r.near.length ? `<p class="note">경계에 있어요. ${r.near.map(k => types[k].name).join(', ')}에 가까운 모습도 함께 있을 수 있으니 같이 읽어 보세요.</p>` : ''}
  ${r.shaky ? '<p class="note">서로 맞지 않는 답이 꽤 있었어요. 급하게 골랐다면 결과를 가볍게 보고, 여유 있을 때 다시 해 보세요.</p>' : ''}
</div>${threadSvg(r.a, r.v, '내 점수로 그린 실')}</div></div>
<div class="rbody"><div class="wrap">
  <div class="two">
    <div><h2>내 마음의 두 점수</h2><p>${t.summary}</p>
      ${meter(r.a, '애착 불안', 'a', '덜 걱정해요', '자주 걱정해요')}${meter(r.v, '애착 회피', 'v', '기대기 편해요', '거리가 필요해요')}
      <p class="small">1점부터 7점까지이고 가운데 선이 4점이에요. 다른 사람과 비교한 순위가 아니라 내 답의 평균이에요.</p></div>
    ${map(who, r)}
  </div>
  <div class="two rsec">
    <div>${tips(r.top)}</div>
    <div><h2>이번 주에 해 볼 것</h2><ul class="do">${t.practice.map(p => `<li>${p}</li>`).join('')}</ul>
      <p><a href="${t.file}"><b>${t.name} 자세히 읽기</b></a></p>
      ${r.type === 'secure' ? '' : '<p><a href="change.html"><b>안정형에 가까워지는 5가지 연습</b></a></p>'}
      <p><a href="couple.html"><b>유형별 연애 궁합 보기</b></a></p>
      <h2 class="rshare">결과 나누기</h2>
      <div class="acts"><button class="go" id="share" type="button">결과 링크 보내기</button><button class="go alt" id="card" type="button">이미지로 저장</button></div>
      <p class="small" id="said" role="status">링크를 받은 사람은 유형과 두 점수를 볼 수 있어요.</p></div>
  </div>
  <h2 class="rsec">다른 사람을 떠올리면 달라질까요?</h2><p>같은 사람도 관계마다 결과가 달라요. 다시 하면 위 지도에 점이 함께 찍혀요.</p>
  <div class="acts">${Object.entries(targets).map(([k, w]) => `<button class="go alt" type="button" data-w="${k}">${w.name}${k === who ? ' 다시 하기' : ''}</button>`).join('')}<button class="plain" id="wipe" type="button">저장된 결과 지우기</button></div>
  <p class="small rnote">이 결과는 진단이 아니에요. 최근에 다퉜거나 이별했다면 평소보다 높게 나올 수 있어요. <a href="about.html">검사 방법과 한계</a></p>
</div></div>`;

async function share(r, t) {
  const url = `${new URL(t.file, DATA.siteUrl)}#s=${one(r.a)},${one(r.v)}`, text = `나는 ${t.name}: ${t.line}`;
  if (navigator.share) {
    try { await navigator.share({ title: DATA.keyword, text, url }); return ''; }
    catch (e) { if (e.name === 'AbortError') return ''; }
  }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); return '링크를 복사했어요. 보내고 싶은 곳에 붙여 넣으세요.'; }
  catch { return url; }
}

export function showResult({ who, answers }, onRestart) {
  const r = score(items, answers), t = types[r.type], say = text => { if (text) $('said').textContent = text; };
  results.save(who, r);
  $('result').innerHTML = view(who, r, t);
  $('result').querySelectorAll('[data-w]').forEach(b => { b.onclick = () => onRestart(b.dataset.w); });
  $('share').onclick = async () => say(await share(r, t));
  $('card').onclick = () => saveCard(who, r, t).then(() => say('이미지를 저장했어요.'), () => say('이미지를 만들지 못했어요. 화면을 캡처해 주세요.'));
  $('wipe').onclick = e => {
    results.clear();
    $('result').querySelectorAll('.map b:not(.now)').forEach(x => x.remove());
    e.target.textContent = '지웠어요';
  };
}
