import { onCleanup } from "solid-js";
import { replayStore, adjust, jump, pause, togglePause } from "~/state/replayStore";

function displayTime(frame: number): string {
  const seconds = Math.floor(Math.max(0, frame - 123) / 60);
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

function FrameButton(props: { direction: -1 | 1 }) {
  let timer: number | undefined;

  function stop() {
    window.clearTimeout(timer);
    timer = undefined;
  }

  function advance() {
    pause();
    adjust(props.direction);
  }

  function start(event: PointerEvent & { currentTarget: HTMLButtonElement }) {
    if (!event.isPrimary || event.button !== 0) return;
    stop();
    event.currentTarget.setPointerCapture(event.pointerId);
    advance();
    timer = window.setTimeout(function repeat() {
      const before = replayStore.frame;
      advance();
      if (replayStore.frame !== before) timer = window.setTimeout(repeat, 80);
    }, 350);
  }

  window.addEventListener("blur", stop);
  document.addEventListener("visibilitychange", stop);
  onCleanup(() => {
    stop();
    window.removeEventListener("blur", stop);
    document.removeEventListener("visibilitychange", stop);
  });

  return (
    <button type="button" class="frame-step"
      aria-label={props.direction === 1 ? "Next frame" : "Previous frame"}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
      onContextMenu={event => event.preventDefault()}
      onClick={event => {
        // Keyboard and assistive clicks have no preceding pointer press.
        if (event.detail === 0) advance();
      }}>
      {props.direction === 1 ? "+1f" : "−1f"}
    </button>
  );
}

export function Controls() {
  const lastFrame = () => (replayStore.replayData?.frames.length ?? 1) - 1;
  function step(frames: number) {
    pause();
    adjust(frames);
  }

  return (
    <div class="replay-controls">
      <div class="replay-timeline">
        <span>{displayTime(replayStore.frame)}</span>
        <input
          type="range"
          aria-label="Replay timeline"
          min={0}
          max={lastFrame()}
          value={replayStore.frame}
          onInput={(event) => {
            pause();
            jump(event.currentTarget.valueAsNumber);
          }}
        />
        <span>{displayTime(lastFrame())}</span>
      </div>
      <div class="replay-transport">
        <button type="button" onClick={() => step(-120)} aria-label="Back two seconds">−2s</button>
        <FrameButton direction={-1} />
        <button type="button" class="replay-toggle" onClick={togglePause}>
          {replayStore.running ? "Pause" : "Play"}
        </button>
        <FrameButton direction={1} />
        <button type="button" onClick={() => step(120)} aria-label="Forward two seconds">+2s</button>
      </div>
    </div>
  );
}
