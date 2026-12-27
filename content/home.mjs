// 첫 화면(테스트가 있는 페이지) 본문. 답의 \n 은 문단 나누기
import { paras } from '../src/js/parts.js';

const faq = [
  ['애착유형 테스트, 정확한가요?', '연구에서 쓰는 두 축(불안과 회피)을 따라 만들었지만 표준화된 임상 검사는 아니에요.\n내 경향을 돌아보는 용도로는 쓸 만하고, 진단이나 중요한 결정의 근거로 쓰기엔 부족해요.\n기준은 <a href="about.html">검사 방법과 한계</a>에, 참고한 논문은 <a href="evidence.html">연구 근거</a>에 모두 적어 두었어요.'],
  ['연인이 없는데 어떻게 답하나요?', '가장 최근의 연인이나 좋아했던 사람을 떠올려도 되고, 친구나 가족을 골라도 돼요. 대상을 바꿔 여러 번 해 보면 관계마다 다른 내 모습이 보여요.'],
  ['할 때마다 결과가 달라요.', '점수가 두 유형의 경계에 있으면 그날 기분에 따라 이름이 바뀔 수 있어요.\n유형 이름보다 불안 점수와 회피 점수가 어느 쪽에 있는지 봐 주세요.\n최근에 다퉜거나 이별했다면 며칠 뒤에 다시 해 보는 것도 좋아요.'],
  ['불안형이나 회피형이면 문제가 있는 건가요?', '아니에요. 불안정 애착은 병이 아니라 가까운 사이에서 나를 지키려고 익힌 방식이에요. 강점도 있고, 살면서 바뀌기도 해요.'],
  ['성인 애착유형과 아이의 애착유형은 같은 건가요?', '뿌리는 같은 이론이지만 재는 방법이 달라요.\n아이는 양육자와 떨어졌다 만날 때의 행동을 관찰하고, 이 검사 같은 성인용 설문은 지금 관계에서 느끼는 마음을 물어요.\n성인 결과로 어린 시절을 거꾸로 단정할 수는 없어요.'],
  ['제 답변이 저장되나요?', '답변은 어디로도 전송되지 않아요. 최근 답과 결과만 다시 볼 수 있도록 지금 쓰는 브라우저에 남고, 결과 화면에서 지울 수 있어요.']
];
export const home = ({ types, targets, facets, n, threadSvg }) => `
<section class="hero" id="start"><div class="wrap">
  <div class="say">
    <h1>애착유형 테스트</h1>
    <p class="lead">가까운 사람과 나 사이의 거리를 ${n}문항으로 알아봐요. 5분쯤 걸리고, 가입 없이 결과가 바로 나와요.</p>
    <fieldset id="pick"><legend>누구를 떠올리며 답할까요?</legend>
      ${Object.entries(targets).map(([k, { name: t }], i) => `<label><input type="radio" name="who" value="${k}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}
    </fieldset>
    <button class="go" id="go" type="button">테스트 시작하기</button>
    <button class="plain" id="resume" type="button" hidden></button>
    <p id="past" hidden></p>
    <noscript><p>테스트를 하려면 브라우저에서 자바스크립트를 켜 주세요.</p></noscript>
  </div>
  <div class="pic" id="heroThread">${threadSvg(2.1, 2.2, '실로 이어진 두 단추').replace('0 0 1000 380', '150 30 700 340')}</div>
</div></section>

<section class="quiz" id="quiz" hidden><div class="wrap narrow">
  <div class="bar"><button type="button" id="back" class="plain">이전 문항</button><span id="count"></span><button type="button" id="quit" class="plain">그만두기</button></div>
  <svg id="stitch" viewBox="0 0 ${n * 20} 16" preserveAspectRatio="none" aria-hidden="true"></svg>
  <p class="who" id="who"></p>
  <h2 id="q" tabindex="-1"></h2>
  <p id="scene"></p>
  <div class="scale" id="scale" role="group" aria-labelledby="q" aria-describedby="scene"></div>
  <div class="ends"><span>전혀 아니다</span><span>보통</span><span>매우 그렇다</span></div>
  <p class="hint">정답은 없어요. 바라는 모습 말고 평소 모습으로 골라 주세요. <span class="keys">키보드 숫자 1~7로도 답할 수 있어요.</span></p>
</div></section>

<section class="result" id="result" hidden></section>

<div id="read">
<section class="try"><div class="wrap two">
  <div><h2>두 가지 마음이 사이를 만들어요</h2>
  <p>애착유형은 성격 네 종류가 아니라 두 마음의 조합이에요. <b>불안</b>은 상대가 멀어질까 걱정하는 정도, <b>회피</b>는 가까워지는 걸 불편해하는 정도예요. 직접 움직여서 실이 어떻게 달라지는지 보세요.</p>
  <label class="sl">애착 불안<input type="range" id="rA" min="1" max="7" step="0.1" value="5.4"></label>
  <label class="sl">애착 회피<input type="range" id="rV" min="1" max="7" step="0.1" value="2.4"></label></div>
  <figure><div id="tryThread">${threadSvg(5.4, 2.4)}</div><figcaption id="tryCap" aria-live="polite"><b>${types.anxious.name}</b> ${types.anxious.line}</figcaption></figure>
</div></section>

<section class="six"><div class="wrap"><h2>결과는 여섯 갈래까지 풀어 드려요</h2>
  <p class="intro">같은 불안형이어도 누구는 버려질까 걱정하고, 누구는 자꾸 확인하고 싶어 해요. 그래서 두 점수를 세 갈래씩 나눠 보여 드려요.</p>
  <div class="two up">${[['a', '애착 불안'], ['v', '애착 회피']].map(([d, h]) => `<div><h3>${h}</h3><dl class="${d}">${Object.values(facets).filter(f => f.dim === d).map(f => `<div><dt>${f.name}</dt><dd>${f.what}</dd></div>`).join('')}</dl></div>`).join('')}</div>
</div></section>

<section class="kinds"><div class="wrap"><h2>네 가지 애착유형</h2>
  <div class="grid">${Object.values(types).map(t => `
    <a href="${t.file}">${threadSvg(...t.at)}<h3>${t.name}</h3><p>${t.line}</p><span>${t.name} 자세히 보기</span></a>`).join('')}
  </div></div></section>

<section class="more"><div class="wrap two">
  <div><h2>더 읽어 보기</h2><ul class="links">
    <li><a href="couple.html"><b>불안형과 회피형의 연애</b>쫓고 물러서는 고리를 끊는 대화와 유형별 궁합 10가지</a></li>
    <li><a href="change.html"><b>애착유형은 바뀔 수 있을까</b>안정형에 가까워지는 6가지 연습</a></li>
    <li><a href="evidence.html"><b>이 사이트가 기댄 연구</b>논문마다 알아낸 것, 쓴 곳, 조심할 점</a></li>
    <li><a href="about.html"><b>검사 방법과 한계</b>문항과 채점 기준, 이 검사가 말해 줄 수 없는 것</a></li></ul></div>
  <div class="faq"><h2>자주 묻는 질문</h2>${faq.map(([q, a]) => `<details><summary>${q}</summary>${paras(a)}</details>`).join('')}</div>
</div></section>
</div>`;
