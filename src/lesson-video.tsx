import { useRef, useState } from "react";
import { Playback, Seek } from "./icons";
import { useUi } from "./locale";

export function LessonVideo({
  src,
  title,
  text,
  onDuration,
  onError,
}: {
  src: string;
  title: string;
  text: string;
  onDuration: (duration: number) => void;
  onError: (message: string) => void;
}) {
  const ui = useUi();
  const player = useRef<HTMLVideoElement>(null);
  const [duration, setDuration] = useState(0);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [muted, mute] = useState(false);
  const [captions, show] = useState(false);
  const [resolution, height] = useState(0);
  const lines = text.split(/(?<=\.)\s+/);
  const stamp = (n: number) =>
    [Math.floor(n / 60), Math.floor(n % 60)]
      .map((x) => String(x).padStart(2, "0"))
      .join(":");
  const label = (text: string) => ({ "aria-label": ui(text), title: ui(text) });
  function toggle() {
    const v = player.current!;
    if (v.paused) void v.play().catch(() => onError(ui("Video açılamadı.")));
    else v.pause();
  }
  async function expand(pip = false) {
    const v = player.current!;
    try {
      if (pip) {
        if (document.pictureInPictureElement)
          await document.exitPictureInPicture();
        else await v.requestPictureInPicture();
      } else if (document.fullscreenElement) await document.exitFullscreen();
      else await v.parentElement!.requestFullscreen();
    } catch {
      onError(ui("Bu görüntüleme modu tarayıcında kullanılamıyor."));
    }
  }
  return (
    <div className="ls-film">
      <video
        ref={player}
        src={src}
        playsInline
        preload="auto"
        aria-label={title}
        onClick={toggle}
        onLoadedMetadata={(e) => {
          const v = e.currentTarget;
          setDuration(v.duration);
          onDuration(v.duration);
          height(v.videoHeight);
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onError={() =>
          onError(
            ui(
              "Video yüklenemedi. Metin aşağıda. Sayfayı yenileyerek tekrar dene.",
            ),
          )
        }
      />
      <div className="ls-film-title">{title}</div>
      {captions && duration > 0 && (
        <span className="ls-caption">
          {
            lines[
              Math.min(
                lines.length - 1,
                Math.floor((time / duration) * lines.length),
              )
            ]
          }
        </span>
      )}
      <div className="ls-film-bar">
        <input
          type="range"
          min={0}
          max={duration}
          step={0.01}
          value={time}
          {...label("Video konumu")}
          style={{
            background:
              "linear-gradient(90deg,var(--red) " +
              (duration ? (time * 100) / duration : 0) +
              "%,#ffffff55 0)",
          }}
          onChange={(e) => (player.current!.currentTime = +e.target.value)}
        />
        <div>
          <button {...label(playing ? "Duraklat" : "Oynat")} onClick={toggle}>
            <Playback playing={playing} size={17} />
          </button>
          <button
            {...label("2 saniye geri")}
            onClick={() =>
              (player.current!.currentTime = Math.max(0, time - 2))
            }
          >
            <Seek size={17} />
          </button>
          <button
            {...label(muted ? "Sesi aç" : "Sesi kapat")}
            onClick={() => {
              player.current!.muted = !muted;
              mute(!muted);
            }}
          >
            <svg viewBox="0 0 24 24">
              <path d="M3 9h4l5-5v16l-5-5H3z" />
              <path
                d={
                  muted || !volume
                    ? "M16 9l6 6m0-6-6 6"
                    : "M15 8q4 4 0 8m3-11q7 7 0 14"
                }
              />
            </svg>
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step=".01"
            value={muted ? 0 : volume}
            {...label("Ses seviyesi")}
            onChange={(e) => {
              const v = player.current!;
              v.volume = +e.target.value;
              setVolume(v.volume);
              v.muted = false;
              mute(false);
            }}
          />
          <span>
            {stamp(time)} / {stamp(duration)}
          </span>
          <select
            {...label("Oynatma hızı")}
            defaultValue="1"
            onChange={(e) => (player.current!.playbackRate = +e.target.value)}
          >
            {[0.5, 0.75, 1, 1.25, 1.5, 2].map((n) => (
              <option key={n} value={n}>
                {n}×
              </option>
            ))}
          </select>
          <button
            {...label("Ders metni")}
            aria-pressed={captions}
            onClick={() => show(!captions)}
          >
            CC
          </button>
          {resolution > 0 && <span className="ls-pixels">{resolution}p</span>}
          {document.pictureInPictureEnabled && (
            <button
              {...label("Resim içinde resim")}
              onClick={() => expand(true)}
            >
              <svg viewBox="0 0 24 24">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="M12 11h7v6h-7z" />
              </svg>
            </button>
          )}
          {document.fullscreenEnabled && (
            <button {...label("Tam ekran")} onClick={() => expand()}>
              <svg viewBox="0 0 24 24">
                <path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
