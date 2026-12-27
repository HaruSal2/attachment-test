// 결과 화면과 유형 글이 함께 쓰는 조각. cite(ids)는 근거 표시를 만드는 함수로, 쓰는 쪽에서 넘겨 줍니다.
const STEPS = ['계기', '떠오르는 생각', '드는 느낌', '하게 되는 행동', '돌아오는 결과'];

/** 글의 줄바꿈을 문단으로. tail은 마지막 문단 끝에 붙는다 */
export const paras = (text, tail = '', cls = '') => { const l = text.split('\n'); return l.map((s, i) => `<p${cls && ` class="${cls}"`}>${s}${i === l.length - 1 ? tail : ''}</p>`).join(''); };

export const eyes = (t, cite) => `
<div class="eyes"><p><span>나를 보는 눈</span>${t.self}</p><p><span>상대를 보는 눈</span>${t.other}</p></div>
${paras(t.eyes, cite(t.eyesRefs))}`;

export const loop = t => `
<ol class="flow">${t.loop.map((s, i) => `<li><span>${STEPS[i]}</span>${s}</li>`).join('')}</ol>`;

export const plan = (t, cite) => `
<ol class="plan">${t.plan.map((p, i) => `<li><span class="wk">${i + 1}주</span><div><h3>${p.title}</h3><p>${p.do}</p><p class="why study">${p.why}${cite([p.ref])}</p></div></li>`).join('')}</ol>`;

export const letter = t => `<blockquote class="letter">${t.letter}</blockquote>`;
