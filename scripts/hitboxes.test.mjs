import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { transformSync } from "esbuild";

const data = JSON.parse(readFileSync("hitboxes/data.json", "utf8"));

test("standing and dash grabs are classified for every fighter", () => {
  for (let id = 0; id < 27; id++) {
    assert.equal(data[id][212].kind, "grab");
    assert.equal(data[id][214].kind, "grab");
  }
  assert.equal(data[5][347].kind, "grab");
});

test("Fox grab and aerial samples use raw replay counters", () => {
  const fox = data[1];
  assert.deepEqual(Object.keys(fox[212].frames), ["5", "6"]);
  assert.deepEqual(Object.keys(fox[214].frames), ["10", "11"]);
  assert.equal(fox[69].kind, "attack");
  assert.deepEqual(fox[69].frames[5][0], [1.816, 6.047, 5.156]);
});

test("every playable fighter has active ground, aerial and special samples", () => {
  for (let id = 0; id < 27; id++) {
    const moves = Object.keys(data[id]).map(Number);
    for (const [min, max] of [[44, 64], [65, 69], [341, 999]]) {
      assert.ok(moves.some(a => a >= min && a <= max && data[id][a].kind === "attack"), String(id));
    }
    for (const move of Object.values(data[id])) {
      assert.ok(Object.keys(move.frames).length);
      for (const boxes of Object.values(move.frames)) {
        for (const box of boxes) assert.ok(box.every(Number.isFinite) && box[2] > 0);
      }
    }
  }
});

const source = readFileSync("src/components/viewer/itemHitboxes.ts", "utf8");
const { code } = transformSync(source, { loader: "ts", format: "esm" });
const { itemHitboxes } = await import("data:text/javascript," + encodeURIComponent(code));
const item = (typeId, state, spawnId = 1) => ({ typeId, state, spawnId, xPosition: 10, yPosition: 0 });

test("Fox and Falco use only their active shadow, with distinct vertical offsets", () => {
  for (const id of [1, 22]) {
    for (const action of [348, 349, 351, 352]) assert.equal(data[id][action], undefined);
  }
  const fox = item(0x38, 1);
  const falco = item(0x39, 1, 2);
  assert.deepEqual(itemHitboxes([fox, fox, falco]), [[10, 3.906, 4.15989], [10, 5.999616, 4.15989]]);
  assert.deepEqual(itemHitboxes([fox, item(0x38, 2), item(0x39, 0, 2)]), []);
});

test("held items and charging shots stay clear until released", () => {
  for (const [type, state] of [[0x40, 1], [0x56, 1], [0x63, 2], [0x6a, 2]]) {
    assert.deepEqual(itemHitboxes([item(type, 0)]), []);
    assert.equal(itemHitboxes([item(type, state)]).length, 1);
  }
  const shot = { ...item(0x5e, 8), chargeShotChargeLevel: 7 };
  assert.deepEqual(itemHitboxes([shot]), []);
  assert.deepEqual(itemHitboxes([{ ...shot, isChargeShotLaunched: true }]), [[10, 0, 1200 / 256]]);
});
