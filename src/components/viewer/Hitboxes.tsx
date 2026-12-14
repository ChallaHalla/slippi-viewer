import { For, Show } from "solid-js";
import { itemHitboxes } from "./itemHitboxes";
import { RenderData } from "~/common/types";
import { access } from "~/state/accessor";

type Circle = [x: number, y: number, radius: number];
type Move = { kind: "attack" | "grab"; frames: Record<number, Circle[]> };
declare const __HITBOX_DATA__: Record<number, Record<number, Move>> | null;

const moves = __HITBOX_DATA__;
export const hasHitboxes = moves !== null;
export const colors = { attack: "#ef303e", grab: "#9333ea" };

export function Hitboxes(props: { attack: boolean; grab: boolean }) {
  return (
    <>
      <Show when={props.attack}>
        <For each={itemHitboxes(access("currentFrame")?.items ?? [])}>
          {([x, y, radius]) => (
            <g data-hitbox="attack" fill={colors.attack} fill-opacity="0.38"
              stroke={colors.attack} stroke-width="0.35" pointer-events="none">
              <circle cx={x} cy={y} r={radius} />
            </g>
          )}
        </For>
      </Show>
      <FighterHitboxes attack={props.attack} grab={props.grab} />
    </>
  );
}

function FighterHitboxes(props: { attack: boolean; grab: boolean }) {
  return (
    <For each={access("renderDatas")}>
      {({ playerState: state }: RenderData) => {
        const move = moves?.[state.internalCharacterId]?.[state.actionStateId];
        const boxes = move?.frames[Math.floor(state.actionStateFrameCounter)];
        if (!move || !boxes) return null;
        const color = colors[move.kind];
        return (
          <Show when={props[move.kind]}>
            <g data-character={state.internalCharacterId} data-hitbox={move.kind} fill={color} fill-opacity="0.38"
              stroke={color} stroke-width="0.35" pointer-events="none">
              <For each={boxes}>
                {([x, y, radius]) => (
                  <circle cx={state.xPosition + x * state.facingDirection}
                    cy={state.yPosition + y} r={radius} />
                )}
              </For>
            </g>
          </Show>
        );
      }}
    </For>
  );
}
