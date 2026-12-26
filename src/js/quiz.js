// 문항 화면: 한 문항씩 보여 주고 답을 모읍니다.
import { DATA, $, calm } from './data.js';
import { progress } from './store.js';

const LABELS = ['전혀 아니다', '아니다', '조금 아니다', '보통이다', '조금 그렇다', '그렇다', '매우 그렇다'];
const items = DATA.items;
let run = { who: 'love', index: 0, answers: {} }, locked = false;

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
  $('q').focus({ preventScroll: true });
}

/** onDone({ who, answers }), onQuit() */
export function setupQuiz({ onDone, onQuit }) {
  $('scale').innerHTML = LABELS.map((l, i) => `<button type="button" data-n="${i + 1}" aria-label="${l}" title="${l}"></button>`).join('');

  function answer(n) {
    if (locked) return;
    locked = true;
    run.answers[items[run.index].id] = n;
    press(n);
    setTimeout(() => {
      locked = false;
      run.index++;
      if (run.index < items.length) { progress.save(run); draw(); }
      else { progress.clear(); onDone({ who: run.who, answers: run.answers }); }
    }, calm ? 60 : 200);
  }

  $('scale').onclick = e => { const b = e.target.closest('button'); if (b) answer(+b.dataset.n); };
  $('back').onclick = () => { if (run.index && !locked) { run.index--; draw(); } };
  $('quit').onclick = () => { if (!locked) { progress.clear(); onQuit(); } };
  addEventListener('keydown', e => {
    if (!$('quiz').hidden && /^[1-7]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) answer(+e.key);
  });

  return {
    start(who) { run = { who, index: 0, answers: {} }; draw(); },
    resume(saved) { run = saved; draw(); }
  };
}
