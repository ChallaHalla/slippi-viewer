import { customElement } from "solid-element";
import { MiniApp, setReplayPointerWrapper } from "~/components/MiniApp";
import { createRenderOptions, RenderOptions, RenderOptionsContext } from "~/state/renderOptions";
import { pause } from "~/state/replayStore";

interface HTMLSlippiViewer extends HTMLElement {
  setReplay(replayFile: File): Promise<void>;
  pause(): void;
  setRenderOptions(options: Partial<RenderOptions>): void;
  spectate(wsUrl: string): void;
  clear(): void;
}

customElement("slippi-viewer", { zipsBaseUrl: "/" },
  (props, { element }) => {
    element.setReplay = (file: File) => setReplayPointerWrapper({ mode: "replay", file });
    element.pause = pause;
    const { options, setRenderOptions } = createRenderOptions();
    element.setRenderOptions = setRenderOptions;
    element.spectate = (url: string) => {
      setReplayPointerWrapper({ mode: "spectate", url });
    };
    element.clear = () => {
      setReplayPointerWrapper(null);
    };
    return (
      <RenderOptionsContext.Provider value={options}>
        <MiniApp zipsBaseUrl={props.zipsBaseUrl} />
      </RenderOptionsContext.Provider>
    ) as HTMLSlippiViewer;
  });
