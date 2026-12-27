// 문항 화면: 한 문항씩 보여 주고 답을 모읍니다.
import { DATA, $, calm } from './data.js';
import { progress } from './store.js';

const LABELS = ['전혀 아니다', '아니다', '조금 아니다', '보통이다', '조금 그렇다', '그렇다', '매우 그렇다'];
const FRESH = 300; // 문항이 뜨고 이 시간(ms) 안의 답은 앞 문항을 두 번 누른 것으로 보고 받지 않는다
const items = DATA.items;
let run = { who: 'love', index: 0, answers: {} }, timer = 0, shownAt = 0;

const buttons = () => [...$('scale').children];
const press = n => buttons().forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n));

function draw() {
  const q = items[run.index];
  $('count').textContent = `${run.index + 1} / ${items.length}`;
  $('who').textContent = DATA.targets[run.who].ask;
  $('q').textContent = q.text;
  $('scene').textContent = q.scene;
  $('back').disabled = run.index === 0;
  $('stitch').innerHTML = items.map((_, i) => `<line class="${i < run.index ? 'on' : ''}" x1="${i * 20 + 4}" x2="${i * 20 + 14}" y1="8" y2="8"/>`).join('');
  press(run.answers[q.id]);
  $('scale').classList.add('still'); // 마우스가 그 자리에 있어도 새 문항의 버튼이 고른 것처럼 보이지 않게
  shownAt = performance.now();
  $('q').focus({ preventScroll: true });
}

/** onDone({ who, answers }), onQuit() */
export function setupQuiz({ onDone, onQuit }) {
  $('scale').innerHTML = LABELS.map((l, i) => `<button type="button" data-n="${i + 1}" aria-label="${l}" title="${l}"></button>`).join('');

  function answer(n) {
    if (timer || performance.now() - shownAt < FRESH) return;
    run.answers[items[run.index].id] = n;
    press(n);
    timer = setTimeout(() => {
      timer = 0;
      run.index++;
      if (run.index < items.length) { progress.save(run); draw(); }
      else { progress.clear(); onDone({ who: run.who, answers: run.answers }); }
    }, calm ? 60 : 200);
  }

  $('scale').onclick = e => { const b = e.target.closest('button'); if (b) answer(+b.dataset.n); };
  $('scale').onpointerout = () => $('scale').classList.remove('still');
  $('back').onclick = () => { if (run.index && !timer) { run.index--; draw(); } };
  $('quit').onclick = () => { stop(); progress.clear(); onQuit(); };
  addEventListener('keydown', e => {
    if (!$('quiz').hidden && !e.repeat && /^[1-7]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) answer(+e.key);
  });

  const stop = () => { clearTimeout(timer); timer = 0; };

  return {
    /** 화면을 떠날 때. 기다리던 다음 문항으로 넘어가지 않게 한다 */
    stop,
    start(who) { run = { who, index: 0, answers: {} }; draw(); },
    resume(saved) { run = saved; draw(); }
  };
}
