// 브라우저 저장. 같은 도메인의 다른 페이지와 섞이지 않도록 이름 앞에 storagePrefix를 붙입니다.
import { DATA } from './data.js';

const key = name => DATA.storagePrefix + name;
const read = (name, fallback) => {
  try { return JSON.parse(localStorage.getItem(key(name))) ?? fallback; } catch { return fallback; }
};
const write = (name, value) => { try { localStorage.setItem(key(name), JSON.stringify(value)); } catch { /* 저장이 막힌 브라우저 */ } };
const remove = name => { try { localStorage.removeItem(key(name)); } catch { /* 저장이 막힌 브라우저 */ } };

const inRange = n => typeof n === 'number' && n >= 1 && n <= 7;

export const results = {
  /** { love: { a, v }, friend: … } 에서 올바른 값만 */
  all: () => Object.fromEntries(Object.entries(read('results', {})).filter(([who, r]) => DATA.targets[who] && inRange(r?.a) && inRange(r?.v))),
  save(who, { a, v }, answers) { write('results', { ...results.all(), [who]: { a, v, answers } }); },
  /** 지금 문항에 모두 답한 결과만. 문항이 바뀌면 다시 볼 수 없다 */
  viewable: () => Object.entries(results.all()).filter(([, r]) => DATA.items.every(q => inRange(r.answers?.[q.id]))),
  clear: () => remove('results')
};

export const progress = {
  /** 하던 테스트. 문항이 바뀌어 답이 맞지 않으면 null */
  load() {
    const p = read('progress', null), items = DATA.items;
    const ok = p && DATA.targets[p.who] && p.index > 0 && p.index < items.length && items.slice(0, p.index).every(q => inRange(p.answers?.[q.id]));
    return ok ? p : null;
  },
  save: p => write('progress', p),
  clear: () => remove('progress')
};
