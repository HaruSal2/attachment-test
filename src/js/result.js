// 결과 화면: 점수를 받아 HTML을 만들고 공유, 저장, 다시 하기를 연결합니다.
import { DATA, $, one } from './data.js';
import { score, levelOf } from './score.js';
import { results } from './store.js';
import { threadSvg } from './thread.js';
import { saveCard } from './card.js';
import { paras, eyes, loop, plan, letter } from './parts.js';

const { types, targets, items, facets, levels, refs } = DATA;
const pct = n => ((n - 1) / 6 * 100).toFixed(1);

const meter = (n, name, cls, low, high) => `
  <div class="meter ${cls}"><p><b>${name}</b><strong>${one(n)}</strong></p>
    <div role="img" aria-label="7점 중 ${one(n)}점"><i style="width:${pct(n)}%"></i></div>
    <p class="small"><span>${low}</span><span>${high}</span></p></div>`;

// 지도: 점이 가장자리에서 잘리지 않게 안쪽 8~92%에 놓는다. 가까이 있는 점은 이름을 한곳에 모아 적는다
const spot = n => 50 + (n - 4) * 14;
function dots(who, r) {
  const list = [[who, r], ...Object.entries(results.all()).filter(([k]) => k !== who)].map(([k, x]) => ({ x: spot(x.v), y: 100 - spot(x.a), names: [targets[k].name], now: k === who }));
  const shown = [];
  for (const p of list) {
    const near = shown.find(q => Math.abs(q.x - p.x) < 26 && Math.abs(q.y - p.y) < 13);
    if (near) { near.names.push(...p.names); p.names = []; } else shown.push(p);
  }
  return list.reverse().map(p => `<b class="${p.now ? 'now' : ''}${p.x < 25 ? ' l' : p.x > 75 ? ' r' : ''}${p.y > 80 ? ' t' : ''}" style="left:${p.x.toFixed(1)}%;top:${p.y.toFixed(1)}%">${p.names.length ? `<small>${p.names.join(', ')}</small>` : ''}</b>`).join('');
}
const map = (who, r) => `
  <div class="map" role="img" aria-label="불안 ${one(r.a)}점, 회피 ${one(r.v)}점의 위치"><em class="u">위로 갈수록 불안</em><em class="r">오른쪽일수록 회피</em>
    ${['anxious', 'fearful', 'secure', 'avoidant'].map(k => `<span class="${k === r.type ? 'on' : ''}"><i>${types[k].name}</i></span>`).join('')}${dots(who, r)}</div>`;

// 근거 표시: 연구 근거 페이지의 해당 논문으로 연결한다
const cite = ids => ` <span class="cite">근거 ${ids.map(id => `<a href="evidence.html#${id}">${refs[id]}</a>`).join(', ')}</span>`;
const LEVEL = { low: '낮은 편', mid: '가운데', high: '높은 편' };

// 점수만 먼저 보이고, 누르면 풀이가 열린다
const facetRow = ([id, n]) => {
  const f = facets[id], lv = levelOf(n);
  return `<details><summary><span class="fh"><b>${f.name}</b><strong>${one(n)}<small>${LEVEL[lv]}</small></strong></span>
    <span class="fbar ${f.dim}" aria-hidden="true"><i style="width:${pct(n)}%"></i></span></summary>
    <p class="small">${f.what}</p><p>${f[lv]}${lv === 'high' && f.refs ? cite(f.refs) : ''}</p></details>`;
};
const facetBlock = (r, dim, title) => `<div class="facets"><h3>${title}</h3>${Object.keys(facets).filter(k => facets[k].dim === dim).map(k => facetRow([k, r.facets[k]])).join('')}</div>`;

// 여섯 갈래의 높낮이를 한 문장으로
function shape(r) {
  const of = d => Object.keys(facets).filter(k => facets[k].dim === d).sort((x, y) => r.facets[y] - r.facets[x]);
  const [a, v] = [of('a'), of('v')], flat = l => r.facets[l[0]] - r.facets[l[2]] < .5;
  const top = l => `<b>${facets[l[0]].name}</b>`;
  if (flat(a) && flat(v)) return '불안과 회피 모두 세 갈래의 점수가 고르게 나왔어요.';
  if (flat(a)) return `불안의 세 갈래는 서로 비슷하고, 회피에서는 ${top(v)} 점수가 가장 높아요.`;
  if (flat(v)) return `불안에서는 ${top(a)} 점수가 가장 높고, 회피의 세 갈래는 서로 비슷해요.`;
  return `불안에서는 ${top(a)}, 회피에서는 ${top(v)} 점수가 가장 높아요.`;
}

const tips = top => top.length
  ? `<ul class="tips">${top.map(q => `<li><b>“${q.text}”${q.rev ? '에 아니라고 답했어요' : ''}</b><p>${q.tip}</p></li>`).join('')}</ul>`
  : '<p>불안이나 회피 쪽으로 크게 기운 답이 없었어요. 지금 이 관계에서 비교적 편안하게 지내고 있다는 뜻일 수 있어요.</p>';

const fold = (title, hint, body) => `<details><summary><span><h3>${title}</h3><small>${hint}</small></span></summary><div>${body}</div></details>`;

const view = (who, r, t) => `
<div class="rhead"><div class="wrap"><div>
  <p class="who">${targets[who].of} 떠올린 나는</p><h2 id="rt" tabindex="-1">${t.name}</h2><p class="lead">${t.line}</p>${paras(t.summary)}
  ${r.near.length ? `<p class="note">경계에 있어요. 점수가 기준점 가까이에 있어서 ${r.near.map(k => `<a href="${types[k].file}">${types[k].name}</a>`).join(', ')}의 모습도 함께 있을 수 있어요. 이름보다 아래 점수를 봐 주세요.</p>` : ''}
  ${r.shaky ? '<p class="note">서로 맞지 않는 답이 꽤 있었어요. 급하게 골랐다면 결과를 가볍게 보고, 여유 있을 때 다시 해 보세요.</p>' : ''}
</div><figure>${threadSvg(r.a, r.v, '내 점수로 그린 실')}<figcaption class="small">${t.thread}</figcaption></figure></div></div>
<div class="rbody"><div class="wrap">
  <section class="two">
    <div><h2>내 마음의 두 점수</h2>
      ${meter(r.a, '애착 불안', 'a', '덜 걱정해요', '자주 걱정해요')}<p>${levels.a[levelOf(r.a)]}</p>
      ${meter(r.v, '애착 회피', 'v', '기대기 편해요', '거리가 필요해요')}<p>${levels.v[levelOf(r.v)]}${cite(levels.refs)}</p></div>
    <div>${map(who, r)}<p class="small">1점부터 7점까지예요. 다른 사람과 비교한 순위가 아니라 내 답의 평균이에요. ${levels.targets[who]}</p></div>
  </section>
  <section><h2>여섯 갈래로 나눠 보면</h2><p class="intro">${shape(r)} 갈래를 누르면 풀이가 열려요.</p>
    <div class="two up">${facetBlock(r, 'a', '불안의 세 갈래')}${facetBlock(r, 'v', '회피의 세 갈래')}</div></section>
  <section class="folds"><h2>더 알고 싶은 것만 펼쳐 보세요</h2>
    ${fold('마음이 흘러가는 순서', '서운한 일이 생겼을 때 자주 보이는 다섯 단계', `<p class="intro">연구에서 말하는 경향을 일상 장면으로 풀어 쓴 예시라, 모든 칸이 나와 같지 않아도 돼요. 가장 익숙한 칸 하나가 바꿔 보기 좋은 자리예요.</p>${loop(t)}${eyes(t, cite)}`)}
    ${fold('강점과 다툴 때의 모습', '내가 가진 강점, 다툴 때, 나를 진정시키는 것', `<h4>내가 가진 강점</h4><ul class="do">${t.strengths.map(x => `<li>${x}</li>`).join('')}</ul><h4>다툴 때</h4>${paras(t.conflict, cite(t.conflictRefs))}<h4>진정할 때</h4>${paras(t.calms, cite(t.calmsRefs))}`)}
    ${fold('유난히 크게 답한 문항', r.top.length ? `${r.top.length}개 문항과 해 볼 만한 것` : '크게 기운 답이 없었어요', tips(r.top))}
    ${fold('4주 동안 해 볼 연습', '한 주에 하나씩, 작은 것부터', `<p class="intro">못 한 주가 있으면 그 주를 한 번 더 하면 돼요.</p>${plan(t, cite)}`)}
    ${fold('상대에게 건네는 말', '직접 설명하기 어려울 때 고쳐서 보낼 글', `${letter(t)}<button class="go alt" id="copy" type="button">글 복사하기</button><p class="small" id="copied" role="status"></p>`)}
  </section>
  <p class="note">${t.help} 정신건강 위기상담전화 <a href="tel:15770199">1577-0199</a>는 24시간 열려 있어요.</p>
  <section class="two up"><div><h2>결과 나누기</h2><div class="acts"><button class="go" id="share" type="button">결과 링크 보내기</button><button class="go alt" id="card" type="button">이미지로 저장</button></div>
      <p class="small" id="said" role="status">링크를 받은 사람은 유형과 두 점수만 볼 수 있어요.</p>
      <p class="reads"><a href="${t.file}">${t.name} 더 깊이 읽기</a> <a href="couple.html">유형별 연애 궁합</a>${r.type === 'secure' ? '' : ' <a href="change.html">안정형에 가까워지는 법</a>'}</p></div>
    <div><h2>다른 사람을 떠올리면?</h2><p>관계마다 결과가 달라질 수 있어요.${cite(['fraley2011'])}</p>
    <div class="acts">${Object.entries(targets).map(([k, w]) => `<button class="go alt" type="button" data-w="${k}">${w.name}${k === who ? ' 다시 하기' : ''}</button>`).join('')}</div>
    <button class="plain" id="wipe" type="button">저장된 결과 지우기</button></div></section>
  <p class="small">이 결과는 진단이 아니에요. 펼쳐 보는 글은 유형에 맞춘 일반적인 설명이라 나와 다를 수 있어요. <a href="about.html">검사 방법과 한계</a></p>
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
  results.save(who, r, answers);
  $('result').innerHTML = view(who, r, t);
  $('result').querySelectorAll('[data-w]').forEach(b => { b.onclick = () => onRestart(b.dataset.w); });
  $('share').onclick = async () => say(await share(r, t));
  $('card').onclick = () => saveCard(who, r, t).then(() => say('이미지를 저장했어요.'), () => say('이미지를 만들지 못했어요. 화면을 캡처해 주세요.'));
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(t.letter); $('copied').textContent = '복사했어요. 내 말투로 고쳐서 보내 보세요.'; }
    catch { $('copied').textContent = '복사하지 못했어요. 글을 길게 눌러 복사해 주세요.'; }
  };
  $('wipe').onclick = e => {
    results.clear();
    $('result').querySelector('.map').outerHTML = map(who, r);
    e.target.textContent = '지웠어요';
    e.target.disabled = true;
  };
}
