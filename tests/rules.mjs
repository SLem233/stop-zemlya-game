import { test } from "node:test";
import assert from "node:assert/strict";
import { Round } from "../src/game.ts";
import { shelter } from "../src/shelter.ts";
import { rules } from "../src/config.ts";
import { free, house } from "../src/world.ts";
const idle = { x: 0, y: 0 };
test("six children, initial AI, contact both ways, pause", () => {
  const r = new Round();
  assert.equal(r.list.length, 6);
  assert.ok(r.tag.id);
  const [me] = r.list,
    first = r.tag;
  Object.assign(me, { x: first.x, y: first.y });
  r.stop();
  assert.ok(!r.freeze);
  r.tick(0.01, idle);
  assert.equal(r.tag, me);
  r.tick(0.01, idle);
  assert.equal(r.tag, me);
  r.paused = true;
  const snapshot = JSON.stringify(r);
  r.tick(2, idle);
  assert.equal(JSON.stringify(r), snapshot);
  r.paused = false;
  r.grace = 0;
  r.tick(0.01, idle);
  assert.equal(r.tag, first);
});
test("shelter timers, capacity, expiration and cooldown", () => {
  const r = new Round(),
    group = r.list.filter((p) => p !== r.tag);
  for (const p of group) {
    Object.assign(p, house);
    shelter(p, false, 0);
    assert.equal(p.safe, 30);
  }
  const [a, b] = group;
  shelter(a, false, 25);
  assert.equal(a.safe, 5);
  assert.equal(b.safe, 30);
  Object.assign(r.tag, house);
  r.tick(0.01, idle);
  assert.notEqual(r.tag, a);
  shelter(a, false, 5);
  shelter(a, false, 10);
  assert.equal(a.safe, 0);
  r.tick(0.01, idle);
  assert.equal(r.tag, a);
  b.x = 740;
  shelter(b, false, 0);
  assert.equal(b.cooldown, 10);
  Object.assign(b, house);
  shelter(b, false, 1);
  assert.equal(b.safe, 0);
  b.x = 740;
  shelter(b, false, 1);
  shelter(b, false, 10);
  Object.assign(b, house);
  shelter(b, false, 0);
  assert.equal(b.safe, 30);
});
for (const chance of [0, 1])
  test("freeze, error chance " + chance, () => {
    const r = new Round(),
      [me, b] = r.list;
    r.transfer(me);
    r.grace = 0;
    b.x = me.x;
    b.y = me.y;
    const old = rules.stop.errorChance;
    rules.stop.errorChance = chance;
    r.stop();
    rules.stop.errorChance = old;
    const expected = r.freeze.candidate ?? me;
    for (let i = 0; i < 182; i++) {
      r.tick(1 / 60, idle);
      assert.equal(r.tag, me);
    }
    for (let i = 0; i < 2; i++) r.tick(1 / 60, idle);
    assert.equal(r.tag, expected);
  });
test("five minutes of play stay inside the park", () => {
  const r = new Round();
  let changes = 0;
  for (let i = 0; i < 18000; i++) {
    const tag = r.tag;
    r.tick(1 / 60, { x: Math.cos(i / 90), y: Math.sin(i / 90) });
    if (tag !== r.tag) changes++;
    for (const p of r.list) assert.ok(free(p.x, p.y));
  }
  assert.ok(changes > 0);
});
test("analog input, release, AI leaving shelter", () => {
  const r = new Round(),
    [me] = r.list;
  const bot = r.list.find((p) => p.id && p !== r.tag);
  Object.assign(bot, house);
  shelter(bot, false, 0);
  r.tick(0.01, { x: 0.5, y: 0 });
  assert.equal(me.x, 655 + rules.playerSpeed * 0.005);
  const x = me.x;
  r.tick(0.01, idle);
  assert.equal(me.x, x);
  for (let i = 0; i < 600 && bot.inHouse; i++) r.tick(1 / 60, idle);
  assert.ok(!bot.inHouse);
});
test("pause preserves shelter and freeze time", () => {
  const r = new Round(),
    [me, b] = r.list;
  Object.assign(b, house);
  shelter(b, false, 0);
  r.transfer(me);
  r.stop();
  r.paused = true;
  r.tick(60, idle);
  assert.equal(b.safe, 30);
  assert.equal(r.freeze.elapsed, 0);
});
