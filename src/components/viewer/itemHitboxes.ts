import type { ItemUpdate } from "~/common/types";

type Circle = [x: number, y: number, radius: number];

// World-space radii from the viewer's Item.tsx and SmashWiki's SSBM
// special-move tables. Item origins are already in camera/world coordinates.
// Exclude held, charging and expired states instead of guessing from velocity.
function circles(item: ItemUpdate): Circle[] {
  const { typeId, state, xPosition: x, yPosition: y } = item;
  const center = (radius: number): Circle[] => [[x, y, radius]];
  switch (typeId) {
    case 0x38: // Fox Illusion
    case 0x39: // Falco Phantasm
      return state === 1 ? [[x, y + (typeId === 0x38 ? 3.906 : 5.999616), 4.15989]] : [];
    case 0x30: case 0x82: // Mario fireball, Kirby copy
      return state === 0 ? center(600 / 256) : [];
    case 0x31: case 0x83: // Dr. Mario capsule
      return state === 0 ? center(800 / 256) : [];
    case 0x69: case 0x84: // Luigi fireball
      return state === 0 ? center(500 / 256) : [];
    case 0x40: case 0x41: case 0x8c: case 0x8d: // Link and Young Link arrows
      return state === 1 ? center(1) : [];
    case 0x4f: case 0x98: // Sheik needle
      return state === 0 ? center(500 / 256) : [];
    case 0x56: // Yoshi egg
      if (state === 2) return center(2500 / 256);
      return state === 1 ? center(1000 / 256) : [];
    case 0x59: case 0x5b: case 0x93: case 0x95: // Airborne Thunder Jolt
      return state === 0 ? center(4) : [];
    case 0x5d: // Samus bomb
      if (state === 3) return center(6);
      return state === 1 ? center(500 / 256) : [];
    case 0x5e: case 0x97: { // Samus charge shot
      const size = [300, 400, 500, 600, 700, 800, 900, 1200][item.chargeShotChargeLevel];
      return item.isChargeShotLaunched && size ? center(size / 256) : [];
    }
    case 0x5f: // Samus missile
      return state === 0 || state === 1 ? center((item.samusMissileType === 0 ? 500 : 600) / 256) : [];
    case 0x63: // Peach turnip
      return state === 2 ? center(600 / 256) : [];
    case 0x6a: case 0x85: // Ice Shot
      return state === 2 || state === 3 ? center(800 / 256) : [];
    case 0x7a: case 0x9b: // Mr. Game & Watch Chef
      return state === 0 ? center(500 / 256) : [];
    default:
      return [];
  }
}

export function itemHitboxes(items: readonly ItemUpdate[]): Circle[] {
  // Repeated updates for one spawn can occur on a replay frame.
  const latest = new Map<number, ItemUpdate>();
  for (const item of items) latest.set(item.spawnId, item);
  return Array.from(latest.values()).flatMap(circles);
}
