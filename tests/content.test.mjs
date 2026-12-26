// 문항과 유형 내용, 채점 규칙
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync as rd, readdirSync } from 'node:fs';
import { score, typeOf, levelOf, MID, NEAR } from '../src/js/score.js';

const json = f => JSON.parse(rd(new URL('../' + f, import.meta.url)));
const items = json('content/questions.json').items, types = json('content/types.json'), facets = json('content/facets.json'), levels = json('content/levels.json');
const fill = f => Object.fromEntries(items.map(q => [q.id, f(q)]));
const to = (a, v) => fill(q => { const n = q.dim === 'a' ? a : v; return q.rev ? 8 - n : n; });

test('문항: id가 겹치지 않고 두 축의 수가 같다', () => {
  assert.equal(new Set(items.map(q => q.id)).size, items.length);
  assert.equal(items.filter(q => q.dim === 'a').length, items.filter(q => q.dim === 'v').length);
  for (const q of items) assert.ok(['a', 'v'].includes(q.dim) && q.text && q.tip, q.id);
  for (const d of ['a', 'v']) assert.ok(items.some(q => q.dim === d && q.rev) && items.some(q => q.dim === d && !q.rev), '축마다 정방향과 역방향 문항이 모두 있어야 합니다');
});
test('문항: 여섯 갈래에 6문항씩, 갈래마다 역방향 문항이 있다', () => {
  assert.equal(Object.keys(facets).length, 6);
  for (const [k, f] of Object.entries(facets)) {
    const mine = items.filter(q => q.facet === k);
    assert.equal(mine.length, 6, k); assert.equal(mine.filter(q => q.rev).length, 2, k);
    assert.ok(mine.every(q => q.dim === f.dim && q.scene), k);
    for (const x of ['name', 'what', 'low', 'mid', 'high']) assert.ok(f[x], `${k}.${x}`);
  }
});
test('유형: 네 가지가 있고 결과에 필요한 글이 채워져 있다', () => {
  assert.deepEqual(Object.keys(types).sort(), ['anxious', 'avoidant', 'fearful', 'secure']);
  for (const [k, t] of Object.entries(types)) {
    for (const f of ['name', 'file', 'line', 'thread', 'summary', 'self', 'other', 'eyes', 'conflict', 'calms', 'letter', 'help']) assert.ok(t[f], `${k}.${f}`);
    assert.equal(t.loop.length, 5); assert.equal(t.plan.length, 4); assert.equal(t.strengths.length, 3); assert.equal(typeOf(...t.at), k);
  }
});
test('근거: 인용한 논문이 모두 목록에 있고, 목록의 논문은 모두 쓰인다', () => {
  const lib = json('content/references.json'), used = new Set(levels.refs);
  for (const t of Object.values(types)) [...t.eyesRefs, ...t.conflictRefs, ...t.calmsRefs, ...t.plan.map(p => p.ref)].forEach(r => used.add(r));
  for (const f of Object.values(facets)) f.refs?.forEach(r => used.add(r));
  for (const f of readdirSync(new URL('../content/pages/', import.meta.url))) for (const [, id] of rd(new URL('../content/pages/' + f, import.meta.url), 'utf8').matchAll(/\[\[(\w+)\]\]/g)) used.add(id);
  for (const id of used) assert.ok(lib.items[id], `목록에 없음: ${id}`);
  for (const [id, r] of Object.entries(lib.items)) {
    assert.ok(used.has(id), `쓰이지 않음: ${id}`); assert.ok(lib.groups[r.group], id);
    for (const x of ['short', 'cite', 'found', 'used', 'limit']) assert.ok(r[x], `${id}.${x}`);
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
  assert.equal(score(items, to(MID, MID)).near.length, 3, '두 축이 모두 경계면 나머지 세 유형을 모두 알린다');
});
test('풀이: 단계가 맞게 나뉘고 갈래 점수가 축 점수와 맞는다', () => {
  assert.deepEqual([1, 2.99, 3, 4.99, 5, 7].map(levelOf), ['low', 'low', 'mid', 'mid', 'high', 'high']);
  const r = score(items, to(6, 2));
  for (const [k, f] of Object.entries(facets)) assert.equal(r.facets[k], f.dim === 'a' ? 6 : 2, k);
});
