// 첫 화면의 시작점. 화면 전환만 맡고, 실제 일은 quiz.js와 result.js가 합니다.
import { DATA, $, calm } from './data.js';
import { progress, results } from './store.js';
import { setupQuiz } from './quiz.js';
import { showResult } from './result.js';
import { threadInner } from './thread.js';
import { typeOf } from './score.js';

// 화면마다 보이는 구역
const VIEWS = { home: ['start', 'read'], quiz: ['quiz'], result: ['result'] };
function show(name) {
  for (const id of ['start', 'quiz', 'result', 'read']) $(id).hidden = !VIEWS[name].includes(id);
  scrollTo(0, 0);
}

// 브라우저의 뒤로 가기와 새로고침이 통하도록 지금 화면을 방문 기록에 적어 둔다
const push = state => history.pushState(state, ''), swap = state => history.replaceState(state, '');

const quiz = setupQuiz({
  onQuit() { swap({ view: 'home' }); home(); },
  onDone(run) { swap({ view: 'result', who: run.who }); open(run); }
});

function open(run) {
  show('result');
  showResult(run, start);
  $('rt').focus({ preventScroll: true });
}
function start(who) { push({ view: 'quiz' }); show('quiz'); quiz.start(who); }
function resume(saved) { show('quiz'); quiz.resume(saved); }

/** 방문 기록에 적힌 화면을 다시 연다. 저장된 것이 없으면 첫 화면 */
function restore(state) {
  quiz.stop();
  const saved = state?.view === 'quiz' && progress.load();
  const past = state?.view === 'result' && results.viewable().find(([who]) => who === state.who);
  if (saved) resume(saved);
  else if (past) open({ who: past[0], answers: past[1].answers });
  else home();
}
addEventListener('popstate', e => { if (e.state) restore(e.state); }); // state가 없으면 페이지 안의 # 이동

/** 첫 화면. 이어 하기와 지난 결과는 열 때마다 새로 확인한다 */
function home() {
  const saved = progress.load(), past = results.viewable();
  $('resume').hidden = !saved;
  if (saved) {
    $('resume').textContent = `${saved.index}문항까지 한 테스트 이어 하기`;
    $('resume').onclick = () => { push({ view: 'quiz' }); resume(saved); };
  }
  $('past').hidden = !past.length;
  $('past').textContent = '지난 결과 다시 보기: ';
  for (const [who, r] of past) {
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'plain', textContent: DATA.targets[who].name });
    b.onclick = () => { push({ view: 'result', who }); open({ who, answers: r.answers }); };
    $('past').append(b, ' ');
  }
  show('home');
}

$('go').onclick = () => start(document.querySelector('[name=who]:checked').value);
if (history.state?.view && history.state.view !== 'home') restore(history.state);
else { swap({ view: 'home' }); home(); }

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
