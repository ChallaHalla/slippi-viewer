import { unzipSync, strFromU8 } from "fflate";
import { zipsBaseUrl } from "~/state/spectateStore";

export type AnimationFrames = string[];
export interface CharacterAnimations {
  [animationName: string]: AnimationFrames;
}

const animationsCache = new Map<number, CharacterAnimations>();

export const fetchAnimations = async (
  externalCharacterId: number
): Promise<CharacterAnimations> => {
  if (animationsCache.has(externalCharacterId)) {
    return animationsCache.get(externalCharacterId) as CharacterAnimations;
  }

  let zipUrl = zipsBaseUrl();
  if (!zipUrl.endsWith("/")) zipUrl += "/";
  zipUrl += characterZipUrlByExternalId[externalCharacterId];

  const animations = await load(zipUrl);
  if (animationsCache.size >= 6) {
    const oldest = animationsCache.keys().next().value;
    if (oldest !== undefined) animationsCache.delete(oldest);
  }
  animationsCache.set(externalCharacterId, animations);
  return animations;
};

const characterZipUrlByExternalId = [
  "zips/captainFalcon.zip",
  "zips/donkeyKong.zip",
  "zips/fox.zip",
  "zips/mrGameAndWatch.zip",
  "zips/kirby.zip",
  "zips/bowser.zip",
  "zips/link.zip",
  "zips/luigi.zip",
  "zips/mario.zip",
  "zips/marth.zip",
  "zips/mewtwo.zip",
  "zips/ness.zip",
  "zips/peach.zip",
  "zips/pikachu.zip",
  "zips/iceClimbers.zip",
  "zips/jigglypuff.zip",
  "zips/samus.zip",
  "zips/yoshi.zip",
  "zips/zelda.zip",
  "zips/sheik.zip",
  "zips/falco.zip",
  "zips/youngLink.zip",
  "zips/doctorMario.zip",
  "zips/roy.zip",
  "zips/pichu.zip",
  "zips/ganondorf.zip",
];

async function load(url: string): Promise<CharacterAnimations> {
  const bridge = (window as typeof window & {
    webkit?: { messageHandlers: { readAnimation?: { postMessage(path: string): Promise<string> } } };
  }).webkit?.messageHandlers.readAnimation;
  let bytes: Uint8Array;
  if (bridge) {
    const name = url.slice(url.lastIndexOf("/") + 1);
    const base64 = await bridge.postMessage(name);
    bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
  } else {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Character animation could not be loaded.");
    bytes = new Uint8Array(await response.arrayBuffer());
  }
  const fileBuffers = unzipSync(bytes);
  return Object.fromEntries(
    Object.entries(fileBuffers).map(([name, buffer]) => [
      name.replace(".json", ""),
      JSON.parse(strFromU8(buffer)),
    ])
  );
}
