import { replayStore, adjust, jump, pause, togglePause } from "~/state/replayStore";

function displayTime(frame: number): string {
  const seconds = Math.floor(Math.max(0, frame - 123) / 60);
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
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
        <button type="button" onClick={() => step(-1)} aria-label="Previous frame">−1f</button>
        <button type="button" class="replay-toggle" onClick={togglePause}>
          {replayStore.running ? "Pause" : "Play"}
        </button>
        <button type="button" onClick={() => step(1)} aria-label="Next frame">+1f</button>
        <button type="button" onClick={() => step(120)} aria-label="Forward two seconds">+2s</button>
      </div>
    </div>
  );
}
