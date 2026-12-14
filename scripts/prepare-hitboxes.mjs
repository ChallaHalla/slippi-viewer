// Convert libmelee's recorded hitboxes to sparse tables indexed by Slippi counters.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";

const revision = "1da979657122facd0750ea99cf6858255e198326";
const base = "https://raw.githubusercontent.com/altf4/libmelee/" + revision + "/";
function download(path, digest) {
  const data = execFileSync("curl", ["-fsSL", base + path], { maxBuffer: 32 << 20 });
  if (digest && createHash("sha256").update(data).digest("hex") !== digest) {
    throw new Error("Unexpected checksum for " + path);
  }
  return data.toString();
}

// The pinned files contain only numeric and boolean fields.
function rows(name, digest) {
  return download("melee/" + name, digest).trim().split(/\r?\n/).slice(1)
    .map(line => line.replaceAll('"', "").split(","));
}

const zeroBased = new Set();
for (const [character, action, zero] of rows("actiondata.csv",
  "af329461b27b19e83f3a491f512e09873c53623f9d3eaba52825a4b844596137")) {
  if (zero === "True") zeroBased.add(character + "/" + action);
}

// Internal character IDs and special grab actions from libmelee FrameData.is_grab.
const commandGrabs = {
  2: [353, 354], 5: [347, 353], 14: [346, 351], 16: [351, 352], 25: [353, 354]
};
const data = {};
const round = value => Math.round(Number(value) * 1000) / 1000;
for (const row of rows("framedata.csv",
  "8e0d811290b511902076c0011db1a0116356a7ddaa68dfa369ea4f5dcdc93777")) {
  const [character, action, frame] = row.slice(0, 3).map(Number);
  // Fox and Falco Side B use separate shadow items. A fixed offset from Fox
  // drifts when travel ends early or the fighter hits a wall.
  if ((character === 1 || character === 22) && [348, 349, 351, 352].includes(action)) continue;
  const boxes = [];
  for (const i of [3, 7, 11, 15]) {
    if (row[i] === "True" && Number(row[i + 1]) > 0) {
      boxes.push([round(row[i + 2]), round(row[i + 3]), round(row[i + 1])]);
    }
  }
  if (!boxes.length) continue;
  const grab = action === 212 || action === 214 || commandGrabs[character]?.includes(action);
  const moves = data[character] ??= {};
  const move = moves[action] ??= { kind: grab ? "grab" : "attack", frames: {} };
  const counter = frame - Number(zeroBased.has(character + "/" + action));
  move.frames[counter] = boxes;
}

mkdirSync("hitboxes", { recursive: true });
writeFileSync("hitboxes/LICENSE.txt", download("LICENSE.txt"));
writeFileSync("hitboxes/data.json", JSON.stringify(data));
