import { createContext } from "solid-js";
import { createStore } from "solid-js/store";

export interface RenderOptions {
  showHitboxes: boolean;
  showGrabBoxes: boolean;
  showHitstun: boolean;
  showInvincibility: boolean;
  showIntangibility: boolean;
  invincibilityColor: string;
  intangibilityColor: string;
}

const defaults: RenderOptions = {
  showHitboxes: false,
  showGrabBoxes: false,
  showHitstun: false,
  showInvincibility: false,
  showIntangibility: false,
  invincibilityColor: "#00cbe6",
  intangibilityColor: "#91f6e1",
};

export const RenderOptionsContext = createContext(defaults);

export function createRenderOptions() {
  const [options, update] = createStore({ ...defaults });

  function setRenderOptions(changes: Partial<RenderOptions>) {
    for (const key of ["invincibilityColor", "intangibilityColor"] as const) {
      const color = changes[key];
      if (color !== undefined && !CSS.supports("color", color)) {
        throw new TypeError(`${key} must be a CSS color`);
      }
    }
    update(changes);
  }

  return { options, setRenderOptions };
}
