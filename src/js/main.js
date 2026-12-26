// 첫 화면의 시작점. 화면 전환만 맡고, 실제 일은 quiz.js와 result.js가 합니다.
import { DATA, $, calm } from './data.js';
import { progress, results } from './store.js';
import { setupQuiz } from './quiz.js';
import { showResult } from './result.js';
import { threadInner } from './thread.js';
import { typeOf } from './score.js';

// 화면마다 보이는 구역
const VIEWS = { home: ['start', 'read'], quiz: ['quiz'], result: ['result', 'read'] };
function show(name) {
  for (const id of ['start', 'quiz', 'result', 'read']) $(id).hidden = !VIEWS[name].includes(id);
  scrollTo(0, 0);
}

const quiz = setupQuiz({
  onQuit: () => show('home'),
  onDone: open
});
function open(run) { showResult(run, start); show('result'); $('rt').focus({ preventScroll: true }); }
function start(who) { show('quiz'); quiz.start(who); }

$('go').onclick = () => start(document.querySelector('[name=who]:checked').value);

const saved = progress.load();
if (saved) {
  $('resume').textContent = `${saved.index}문항까지 한 테스트 이어 하기`;
  $('resume').hidden = false;
  $('resume').onclick = () => { show('quiz'); quiz.resume(saved); };
}

const past = results.viewable();
if (past.length) {
  $('past').append('지난 결과 다시 보기: ');
  for (const [who, r] of past) {
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'plain', textContent: DATA.targets[who].name });
    b.onclick = () => open({ who, answers: r.answers });
    $('past').append(b, ' ');
  }
  $('past').hidden = false;
}

// 첫 그림: 엉킨 실이 한 번 풀린다
if (!calm) {
  const svg = $('heroThread').firstElementChild, t0 = performance.now();
  requestAnimationFrame(function step(t) {
    const k = Math.min(1, Math.max(0, (t - t0) / 2200)), e = 1 - (1 - k) ** 3;
    svg.innerHTML = threadInner(6.4 - 4.3 * e, 4 - 1.8 * e);
    if (k < 1) requestAnimationFrame(step);
  });
}

// 두 마음을 직접 움직여 보는 구역
function tryIt() {
  const a = +$('rA').value, v = +$('rV').value, t = DATA.types[typeOf(a, v)];
  $('tryThread').firstElementChild.innerHTML = threadInner(a, v);
  $('tryCap').innerHTML = `<b>${t.name}</b> ${t.line}`;
}
$('rA').oninput = $('rV').oninput = tryIt;
tryIt();
