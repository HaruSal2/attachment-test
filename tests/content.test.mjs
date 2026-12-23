// 문항과 유형 내용, 채점 규칙
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync as rd } from 'node:fs';
import { score, typeOf, MID, NEAR } from '../src/js/score.js';

const json = f => JSON.parse(rd(new URL('../' + f, import.meta.url)));
const items = json('content/questions.json').items, types = json('content/types.json');
const fill = f => Object.fromEntries(items.map(q => [q.id, f(q)]));
const to = (a, v) => fill(q => { const n = q.dim === 'a' ? a : v; return q.rev ? 8 - n : n; });

test('문항: id가 겹치지 않고 두 축의 수가 같다', () => {
  assert.equal(new Set(items.map(q => q.id)).size, items.length);
  assert.equal(items.filter(q => q.dim === 'a').length, items.filter(q => q.dim === 'v').length);
  for (const q of items) assert.ok(['a', 'v'].includes(q.dim) && q.text && q.tip, q.id);
  for (const d of ['a', 'v']) assert.ok(items.some(q => q.dim === d && q.rev) && items.some(q => q.dim === d && !q.rev), '축마다 정방향과 역방향 문항이 모두 있어야 합니다');
});
test('유형: 네 가지가 있고 결과에 필요한 글이 채워져 있다', () => {
  assert.deepEqual(Object.keys(types).sort(), ['anxious', 'avoidant', 'fearful', 'secure']);
  for (const [k, t] of Object.entries(types)) {
    for (const f of ['name', 'file', 'line', 'thread', 'summary']) assert.ok(t[f], `${k}.${f}`);
    assert.equal(t.practice.length, 3); assert.equal(typeOf(...t.at), k);
  }
});
test('채점: 역방향 문항을 뒤집어 네 유형이 맞게 나온다', () => {
  for (const [a, v, type] of [[2, 2, 'secure'], [6, 2, 'anxious'], [2, 6, 'avoidant'], [6, 6, 'fearful']]) {
    const r = score(items, to(a, v));
    assert.deepEqual([r.a, r.v, r.type, r.shaky, r.near], [a, v, type, false, []]);
  }
});
test('채점: 한 번호만 누르면 알린다', () => { for (let n = 1; n <= 7; n++) assert.ok(score(items, fill(() => n)).shaky, `${n}번`); });
test('채점: 기준점 가까이는 경계로 알린다', () => {
  const r = score(items, to(MID, 2)); assert.equal(r.type, 'anxious'); assert.deepEqual(r.near, ['secure']); assert.ok(NEAR > 0);
});
