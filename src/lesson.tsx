import { Flashcards } from "./flashcards";
import { LessonVideo } from "./lesson-video";
import { Cost } from "./credits";
import { useUi } from "./locale";
import {
  Arrow,
  Check,
  Plus,
  Doc,
  Chevron,
  Clock,
  Download,
  Playback,
  Pencil,
  Repeat,
  Seek,
  Sparkles,
} from "./icons";
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { api, read, save } from "./api";
import { useSession } from "./session";
import { getLang } from "./prefs";
import { HeaderTools, Logo } from "./landing";
import { format, FormatIcon } from "./courses";
import type { Resource } from "./header-pages";
import "./lesson.css";

type Lesson = Resource & {
  pages: string[];
  media: string;
  study: string[];
  mark: { position?: number; done?: number; saved?: number; owner?: string };
};
const labels = ["Konu anlatımı", "Uygulama"];
const clock = (t: number) =>
  [Math.floor(t / 60), Math.floor(t % 60)]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");

export function LessonPage() {
  const { id = "" } = useParams(),
    { user } = useSession();
  if (!/^sunum-ders-[a-z-]+$/.test(id))
    return <Navigate replace to="/courses" />;
  if (!user)
    return <Navigate replace to="/login" state={{ from: "/courses/" + id }} />;
  return <Reader key={user.id + id} id={id} />;
}

const soundTerms: Record<string, { front: string; back: string }[]> = {
  "sunum-ders-ritim": [
    {
      front: "Ritim",
      back: "Uzun ve kısa seslerin zaman içinde oluşturduğu düzen.",
    },
    {
      front: "Vuruş",
      back: "Müziğe eşlik ederken ayağınla düzenli olarak tuttuğun zaman birimi.",
    },
    {
      front: "Tempo",
      back: "Vuruşların ne kadar hızlı ya da yavaş ilerlediği.",
    },
  ],
  "sunum-ders-perde": [
    {
      front: "Ses perdesi",
      back: "Bir sesi ince veya kalın olarak duymamızı sağlayan özellik.",
    },
    {
      front: "Ses şiddeti",
      back: "Sesin ne kadar güçlü ya da zayıf duyulduğu.",
    },
    { front: "İncelen ses", back: "Perdesi giderek yükselen ses." },
  ],
};

function Waveform({ position, src }: { position: number; src?: string }) {
  const [peaks, setPeaks] = useState<number[]>();
  useEffect(() => {
    if (!src || !src.startsWith("/demo-dersler/")) return;
    const abort = new AbortController();
    async function measure(url: string) {
      const response = await fetch(url, { signal: abort.signal });
      const bytes = await response.arrayBuffer();
      const buffer = await new OfflineAudioContext(1, 1, 16000).decodeAudioData(
        bytes,
      );
      const channel = buffer.getChannelData(0);
      const bins = Array.from({ length: 180 }, (_, i) => {
        let power = 0;
        const start = Math.floor((i * channel.length) / 180),
          end = Math.floor(((i + 1) * channel.length) / 180);
        for (let n = start; n < end; n++) power += channel[n] ** 2;
        return Math.sqrt(power / Math.max(1, end - start));
      });
      const max = Math.max(0.001, ...bins);
      if (!abort.signal.aborted) setPeaks(bins.map((x) => 2 + (20 * x) / max));
    }
    void measure(src).catch(() => {
      /* Playback remains available if analysis fails. */
    });
    return () => abort.abort();
  }, [src]);
  return (
    <svg
      className="ls-wave"
      viewBox="0 0 720 48"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {Array.from({ length: 180 }, (_, i) => {
        const h =
          peaks?.[i] ??
          2 + Math.abs(Math.sin(i * 0.075) * Math.cos(i * 0.053)) * 20;
        return (
          <path
            key={i}
            d={"M" + (i * 4 + 2) + " " + (24 - h) + "v" + 2 * h}
            stroke={i < position * 180 ? "var(--red)" : "var(--line)"}
            strokeWidth="2"
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
}

function Sound({
  setSeconds,
  r,
  bookmark,
  toggle,
}: {
  setSeconds: (seconds: number) => void;
  r: Lesson;
  bookmark: boolean;
  toggle: () => void;
}) {
  const ui = useUi();

  const ref = useRef<HTMLAudioElement>(null);
  const [time, seek] = useState(0),
    [duration, setDuration] = useState(0),
    [playing, play] = useState(false);
  const [follow, track] = useState(true),
    [loop, repeat] = useState(false),
    [error, fail] = useState(false);
  const lines = r.pages[0].split(/(?<=\.)\s+/);
  const interval = duration / lines.length;
  const cue = interval
    ? Math.min(lines.length - 1, Math.floor(time / interval))
    : 0;
  const [muted, mute] = useState(false);
  const jump = (t: number) => {
    if (ref.current)
      ref.current.currentTime = Math.max(0, Math.min(duration, t));
  };
  return (
    <>
      <section className="ls-card ls-pad ls-player">
        <div className="ls-banner">
          <Waveform position={1} />
          <span className="ls-badge">
            {ui("Sesli")} · {ui("Ders")} 1
          </span>
          <h1>
            {ui("Ders")} 1: {r.title}
          </h1>
          <span>
            {r.author}　·　{r.topic} {ui("Eğitmeni")}
          </span>
        </div>
        <audio
          ref={ref}
          src={r.media}
          loop={loop}
          preload="auto"
          muted={muted}
          onLoadedMetadata={(e) => {
            setDuration(e.currentTarget.duration);
            setSeconds(e.currentTarget.duration);
          }}
          onTimeUpdate={(e) => seek(e.currentTarget.currentTime)}
          onPlay={() => play(true)}
          onPause={() => play(false)}
          onError={() => fail(true)}
        />
        {error ? (
          <p role="alert">
            {ui("Ses açılamadı.")}{" "}
            <button
              onClick={() => {
                fail(false);
                ref.current?.load();
              }}
            >
              {ui("Tekrar dene")}
            </button>
          </p>
        ) : (
          <>
            <Waveform src={r.media} position={duration ? time / duration : 0} />
            <input
              className="ls-seek"
              style={{
                background:
                  "linear-gradient(90deg,var(--red) " +
                  (duration ? (time * 100) / duration : 0) +
                  "%,var(--line) 0)",
              }}
              aria-label={ui("Ses konumu")}
              type="range"
              min={0}
              max={duration}
              step=".01"
              value={time}
              onChange={(e) => jump(+e.target.value)}
            />
            <div className="ls-row">
              <small>{clock(time)}</small>
              <small className="ls-end">{clock(duration)}</small>
            </div>
            <div className="ls-row ls-controls">
              <button
                aria-label={ui("Önceki cümle")}
                onClick={() => jump((cue - 1) * interval)}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path d="M4 4v16M20 4 7 12l13 8z" />
                </svg>
              </button>
              <button
                aria-label={ui("2 saniye geri")}
                onClick={() => jump(time - 2)}
              >
                <Seek />
              </button>
              <button
                className="ls-red"
                aria-label={playing ? ui("Duraklat") : ui("Oynat")}
                onClick={() =>
                  playing
                    ? ref.current?.pause()
                    : ref.current?.play().catch(() => fail(true))
                }
              >
                <Playback playing={playing} />
              </button>
              <button
                aria-label={ui("2 saniye ileri")}
                onClick={() => jump(time + 2)}
              >
                <Seek forward />
              </button>
              <button
                aria-label={ui("Sonraki cümle")}
                onClick={() => jump((cue + 1) * interval)}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path d="M20 4v16M4 4l13 8-13 8z" />
                </svg>
              </button>
              <select
                aria-label={ui("Oynatma hızı")}
                className="ls-end"
                defaultValue="1"
                onChange={(e) => (ref.current!.playbackRate = +e.target.value)}
              >
                {[0.5, 0.75, 1, 1.25, 1.5, 2].map((v) => (
                  <option key={v} value={v}>
                    {v}×
                  </option>
                ))}
              </select>
              <button
                aria-label={ui(muted ? "Sesi aç" : "Sesi kapat")}
                onClick={() => mute(!muted)}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="M3 9h4l5-5v16l-5-5H3z" />
                  <path
                    d={
                      muted
                        ? "M16 9l6 6m0-6-6 6"
                        : "M15 8q4 4 0 8m3-11q7 7 0 14"
                    }
                  />
                </svg>
              </button>
              <input
                aria-label={ui("Ses seviyesi")}
                type="range"
                min="0"
                max="1"
                step=".01"
                defaultValue="1"
                onChange={(e) => {
                  mute(false);
                  ref.current!.volume = +e.target.value;
                }}
              />
              <button
                aria-label={ui("Tekrarla")}
                aria-pressed={loop}
                onClick={() => repeat(!loop)}
              >
                <Repeat />
              </button>
              <button
                aria-pressed={bookmark}
                aria-label={ui(bookmark ? "Kaydedildi" : "Kaydet")}
                onClick={toggle}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill={bookmark ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="M6 21V5q0-2 2-2h8q2 0 2 2v16l-6-4z" />
                </svg>
              </button>
              <button
                className="ls-follow"
                aria-pressed={follow}
                onClick={() => track(!follow)}
              >
                <svg
                  viewBox="0 0 20 20"
                  width="14"
                  height="14"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M2 5h2m2 0h12M2 10h2m2 0h12M2 15h2m2 0h12" />
                </svg>
                {ui("Transkripti Takip Et")}
              </button>
            </div>
          </>
        )}
      </section>
      <section className="ls-card ls-pad ls-transcript">
        {follow && <small className="ls-sync">{ui("Eş zamanlı")}</small>}
        <h2>{ui("Ses Kaydı Metni (Transkript)")}</h2>
        {lines.map((line, i) => (
          <button
            key={i}
            className="ls-cue"
            aria-current={follow && !!duration && i === cue}
            onClick={() => jump(i * interval)}
          >
            [{clock(i * interval)}]　{line}
          </button>
        ))}
      </section>
    </>
  );
}

function Diagram({ tree }: { tree: boolean }) {
  const ui = useUi();

  return (
    <figure className="ls-figure">
      <svg viewBox="0 0 160 80" aria-hidden="true">
        {tree ? (
          [26, 80, 134].map((x, i) => (
            <g key={x} transform={"translate(" + x + " 0)"}>
              <ellipse cx="0" cy="70" rx="23" ry="4" fill="#a1c695" />
              <path
                d="M0 70V22M0 45L-15 30M0 50L16 28"
                stroke="#956a4c"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
              />
              {i > 0 &&
                [
                  [-15, 29],
                  [16, 29],
                  [0, 19],
                ].map(([cx, cy]) => (
                  <circle
                    key={cx}
                    cx={cx}
                    cy={cy}
                    r={i === 1 ? 5 : 14}
                    fill={cx === 0 ? "#80b569" : "#539971"}
                  />
                ))}
            </g>
          ))
        ) : (
          <>
            <rect x="4" y="41" width="152" height="30" rx="4" fill="#ffd697" />
            {Array.from({ length: 29 }, (_, i) => (
              <path
                key={i}
                d={"M" + (10 + i * 5) + " 41v" + (i % 4 ? 7 : 15)}
                stroke="#64432c"
              />
            ))}
            <path d="M10 24h120l18 6-18 6H10z" fill="#d95f56" />
            <path d="M130 24l18 6-18 6z" fill="#d8b18d" />
            <text x="7" y="68" fontSize="11" fill="#583922">
              0
            </text>
          </>
        )}
      </svg>
      {tree ? ui("Günler içinde değişim") : ui("Sıfır noktasına hizala")}
    </figure>
  );
}

function Reader({ id }: { id: string }) {
  const ui = useUi();

  const { user, logout } = useSession();
  const [r, set] = useState<Lesson>(),
    [page, select] = useState(0),
    [count, complete] = useState(0),
    [saved, bookmark] = useState(false);
  const [busy, lock] = useState(false),
    [error, fail] = useState(""),
    [attempt, retry] = useState(0);
  const [tab, show] = useState(0),
    [note, edit] = useState(""),
    [question, ask] = useState(""),
    [message, status] = useState("");
  const [thread, link] = useState(""),
    [history, append] = useState<
      { question: string; answer: string; cost: number }[]
    >([]);
  const [practice, studyCards] = useState(false);
  const [compact, collapse] = useState(
    () => window.innerWidth <= 940 || read("lesson-outline") === "mini",
  );
  const [seconds, setSeconds] = useState(0);
  function toggleOutline() {
    collapse(!compact);
    if (window.innerWidth > 940)
      save("lesson-outline", compact ? "wide" : "mini");
  }
  const tools = useRef<HTMLDivElement>(null);
  const path = "resources/" + id;
  useEffect(() => {
    let live = true;
    fail("");
    api(path)
      .then((data: Lesson) => {
        if (!live) return;
        if (!data.study) throw Error("Kurs içeriği bulunamadı.");
        const n = data.mark.done ? data.pages.length : data.mark.position || 0;
        complete(n);
        select(Math.min(n, data.pages.length - 1));
        bookmark(!!data.mark.saved);
        set(data);
        if (!data.mark.owner)
          api(path + "/mark", {}).catch((e) => {
            if (live) fail(e.message);
          });
      })
      .catch((e) => {
        if (live) fail(e.message);
      });
    return () => {
      live = false;
    };
  }, [path, attempt]);
  async function run(task: () => Promise<void>) {
    if (busy) return;
    lock(true);
    fail("");
    status("");
    try {
      await task();
    } catch (e) {
      fail((e as Error).message);
    } finally {
      lock(false);
    }
  }
  if (!r)
    return (
      <div className="ls-pad">
        <Link to="/courses">
          <Arrow direction="left" /> {ui("Kursa Dön")}
        </Link>
        {error ? (
          <p role="alert">
            {error}{" "}
            <button onClick={() => retry(attempt + 1)}>
              {ui("Tekrar dene")}
            </button>
          </p>
        ) : (
          <p role="status">{ui("Ders yükleniyor…")}</p>
        )}
      </div>
    );
  const video = r.kind === "Video",
    audio = r.kind === "Ses",
    written = !video && !audio,
    total = r.pages.length;
  const percent = Math.round((count * 100) / total),
    title = page ? ui(labels[page] || "Uygulama") : r.title;
  const type = video ? "video" : audio ? "audio" : "written";
  const terms = audio && !page ? soundTerms[id] : undefined;
  const badge = (
    <span className="ls-badge">
      {ui(page ? "Yazılı" : format(r))} · {ui("Ders")} {page + 1}
    </span>
  );
  const teacher = (
    <div className="ls-row ls-teacher">
      <span className="ls-avatar">{r.author[0]}</span>
      <span>
        {r.author} · {r.topic} {ui("Öğretmeni")}
      </span>
      {!written && (
        <button onClick={() => open(1)}>
          <Plus /> {ui("Soru Sor")}
        </button>
      )}
    </div>
  );
  function open(i: number) {
    show(i);
    status("");
    requestAnimationFrame(() =>
      tools.current?.scrollIntoView({ block: "nearest" }),
    );
  }
  function go(i: number) {
    studyCards(false);
    select(i);
    if (window.innerWidth <= 940) collapse(true);
    show(0);
    status("");
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function mark(n: number, value: boolean) {
    return run(async () => {
      await api(
        path +
          "/mark?page=" +
          Math.min(n, total - 1) +
          "&saved=" +
          Number(value) +
          (n === total ? "&done=true&event=" + crypto.randomUUID() : ""),
        {},
      );
      complete(n);
      bookmark(value);
      if (n > count && n < total) go(n);
    });
  }
  const pdfButton = (short = false) => (
    <button
      onClick={() =>
        run(async () => {
          const res = await fetch("/api/" + path + "/study-sheet", {
            headers: { "X-Account": user!.id, "X-Beyza": "1" },
          });
          if (
            !res.ok ||
            !res.headers.get("content-type")?.includes("application/pdf")
          )
            throw Error("Ders notu indirilemedi. Tekrar dene.");
          const a = document.createElement("a");
          a.href = URL.createObjectURL(await res.blob());
          a.download = id + ".pdf";
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 30000);
        })
      }
    >
      {short ? <Plus /> : <Download />}{" "}
      {ui(short ? "İndir" : "Ders Notunu PDF Olarak İndir")}
    </button>
  );
  const actions = (
    <div className="ls-row ls-actions">
      {(!video || !!page) && !terms && pdfButton()}
      <Link
        title={ui("Çeviri Kalemi")}
        aria-label={ui("Çeviri Kalemi")}
        to={"/pencil?course=" + encodeURIComponent(r.id)}
      >
        <Pencil size={16} />
      </Link>
      <button className="ls-end" onClick={() => open(1)}>
        <Sparkles size={16} /> {ui("YZ Asistanına Sor")}
      </button>
      {count === total && page === total - 1 ? (
        <Link className="ls-red" to="/courses">
          Kurs tamamlandı <Check />
        </Link>
      ) : (
        <button
          className="ls-red"
          disabled={busy}
          onClick={() =>
            page < count
              ? go(page + 1)
              : page > count
                ? go(count)
                : mark(count + 1, saved)
          }
        >
          {page > count
            ? ui("Önceki dersi tamamla")
            : page < count
              ? ui("Devam Et")
              : page
                ? ui("Kursu Tamamla")
                : ui(video ? "İzlendi" : audio ? "Dinlendi" : "Okundu") +
                  " " +
                  ui("Olarak İşaretle ve Devam Et")}
          {page === count && page ? (
            <Check />
          ) : (
            <Arrow direction={page > count ? "left" : "right"} />
          )}
        </button>
      )}
    </div>
  );
  const progress = (
    <div className="ls-track">
      <div style={{ width: percent + "%" }} />
    </div>
  );
  return (
    <div className={"ls ls-" + type + (compact ? " ls-mini" : "")}>
      <header className="site-header ls-header">
        <Logo />
        <Link className="ls-back" to="/courses">
          <Arrow direction="left" /> {ui("Kursa Dön")}
        </Link>
        <span className="ls-crumb">
          Kurslar　/　{r.title}　/　
          <span>
            {ui("Ders")} {page + 1}: {ui(labels[page] || "Uygulama")}
          </span>
        </span>
        <div className="header-actions">
          <HeaderTools />
          <details>
            <summary aria-label={ui("Hesap")}>
              <span className="ls-avatar">
                {user?.profile.name?.[0] || "B"}
              </span>
              <span className="ls-account-label">{ui("Hesap")}</span>
            </summary>
            <div className="ls-account">
              {user?.profile.name}
              <button onClick={() => run(logout)}>{ui("Çıkış yap")}</button>
            </div>
          </details>
        </div>
      </header>
      {error && (
        <div role="alert">
          {error} <button onClick={() => fail("")}>{ui("Kapat")}</button>
        </div>
      )}
      <main className="ls-grid">
        <aside className="ls-outline" aria-label={ui("Kurs İçeriği")}>
          <button
            className="ls-resize"
            type="button"
            aria-expanded={!compact}
            onClick={toggleOutline}
            aria-label={compact ? ui("Kurs İçeriği (Genişlet)") : ui("Daralt")}
            data-tip={ui("Kurs İçeriği (Genişlet)")}
          >
            <Chevron size={15} />
            {!compact && ui("Daralt")}
          </button>
          <div className="ls-syllabus">
            {compact ? (
              <div className="ls-ring" aria-label={count + " / " + total}>
                <svg viewBox="0 0 40 40" aria-hidden="true">
                  <circle cx="20" cy="20" r="17" stroke="var(--line)" />
                  <circle
                    cx="20"
                    cy="20"
                    r="17"
                    pathLength="100"
                    stroke="var(--red)"
                    strokeDasharray={percent + " 100"}
                  />
                </svg>
                <span>{percent}%</span>
                <small>
                  {count}/{total}
                </small>
              </div>
            ) : (
              <div className="ls-summary">
                <h2>{ui("Kurs İçeriği")}</h2>
                <small>
                  {count} / {total}{" "}
                  {ui(
                    written
                      ? "Modül Okundu"
                      : audio
                        ? "Bölüm Tamamlandı"
                        : "Ders Tamamlandı",
                  )}{" "}
                  · %{percent}
                </small>
                {progress}
              </div>
            )}
            <details open key={String(compact)}>
              <summary hidden={compact}>
                <Chevron size={17} />
                {ui("Bölüm")} 1: {r.title}
                <small>
                  {total} {ui("Ders")} · {r.minutes} {ui("dk")}
                </small>
              </summary>
              {r.pages.map((content, i) => {
                const name = i === 0 ? r.title : ui(labels[i] || "Uygulama");
                const done = i < count;
                const active = i === page;
                const kind = i ? "Yazılı" : format(r);
                const duration =
                  i === 0 && seconds
                    ? clock(seconds)
                    : Math.max(
                        1,
                        Math.ceil(content.split(/\s+/).length / 160),
                      ) +
                      " " +
                      ui("dk okuma");
                return (
                  <button
                    key={i}
                    className="ls-item"
                    aria-current={active}
                    title={name}
                    aria-label={ui("Ders") + " " + (i + 1) + ": " + name}
                    onClick={() => go(i)}
                  >
                    <span className={done ? "ls-check" : "ls-symbol"}>
                      {done ? <Check size={13} /> : <FormatIcon name={kind} />}
                    </span>
                    {compact ? (
                      <span>
                        {!written && ui("Ders") + " "}
                        {i + 1}
                      </span>
                    ) : (
                      <span className="ls-entry">
                        {ui(audio ? "Bölüm" : "Ders")} {i + 1}: {name}
                        <small>
                          {duration}
                          {(done || active) && (
                            <em>
                              {ui(
                                done
                                  ? kind === "Sesli"
                                    ? "Dinlendi"
                                    : kind === "Video"
                                      ? "İzlendi"
                                      : "Okundu"
                                  : kind === "Sesli"
                                    ? "Şu an Dinleniyor"
                                    : kind === "Video"
                                      ? "Şu an İzleniyor"
                                      : "Şu an Okunuyor",
                              )}
                            </em>
                          )}
                        </small>
                      </span>
                    )}
                  </button>
                );
              })}
            </details>
          </div>
          {compact && (
            <button
              className="ls-expand"
              onClick={toggleOutline}
              aria-label={ui("Kurs İçeriği")}
            >
              <span>{ui("Kurs İçeriği")}</span>
              <Chevron />
            </button>
          )}
        </aside>
        <div className="ls-left">
          {audio && !page && (
            <Sound
              setSeconds={setSeconds}
              r={r}
              bookmark={saved}
              toggle={() => mark(count, !saved)}
            />
          )}
          <section className="ls-card">
            {video && !page && (
              <LessonVideo
                title={r.title + " · " + ui(labels[0])}
                src={r.media}
                text={r.pages[0]}
                onDuration={setSeconds}
                onError={fail}
              />
            )}
            <div className="ls-pad">
              {(!audio || !!page) && (
                <>
                  {!written && badge}
                  {written && (
                    <div className="ls-row ls-meta">
                      {badge}
                      <small>
                        <Clock size={14} /> {r.minutes} {ui("dk okuma")}{" "}
                        <span className="ls-topic">{r.topic}</span>
                      </small>
                      <small className="ls-end">
                        {ui("Okuma ilerlemesi · %")}
                        {percent}
                        {progress}
                      </small>
                      {compact && teacher}
                    </div>
                  )}
                  {written && !compact && teacher}
                  <h1>{title}</h1>
                  {!written && teacher}
                </>
              )}
              {(written || !!page) && (
                <div className="ls-text">
                  {written && !page && <p>{r.desc}</p>}
                  <h2>1. {ui(page ? "Uygulama" : "Konu anlatımı")}</h2>
                  {written && !page && (
                    <Diagram tree={id.endsWith("ana-fikir")} />
                  )}
                  <p>{r.pages[page]}</p>
                  <h2>2. {r.study[0]}</h2>
                  <p>{r.study[1]}</p>
                  <div className="ls-hint">
                    <h2>{ui("Kendin dene")}</h2>
                    {r.study[2]}
                  </div>
                </div>
              )}
              {(written || !!page) && actions}
              <div ref={tools}>
                <div className="ls-tabs">
                  {(terms ? [0, 2, 1, 3] : [0, 1, 2, 3]).map((i) => {
                    const t = [
                      terms
                        ? "Kelime Listesi"
                        : audio
                          ? "Dinleme Notları"
                          : "Ders Hakkında",
                      "YZ Asistanı",
                      terms ? "Ders Notları" : "Notlar & Ekler",
                      "Soru - Cevap",
                    ][i];
                    return (
                      <button
                        key={i}
                        aria-pressed={i === tab}
                        onClick={() => open(i)}
                      >
                        {i === 1 && <Sparkles size={16} />}
                        {ui(t)}
                      </button>
                    );
                  })}
                </div>
                {tab === 0 && terms && (
                  <>
                    <div className="ls-row ls-terms">
                      <button
                        aria-expanded={practice}
                        onClick={() => studyCards(!practice)}
                      >
                        <Doc size={14} />
                        {ui(
                          practice
                            ? "Kelime listesine dön"
                            : "Kelime kartlarımı çalış",
                        )}
                      </button>
                      {pdfButton()}
                    </div>
                    {practice ? (
                      <Flashcards deck={{ title: r.title, cards: terms }} />
                    ) : (
                      <dl>
                        {terms.map((term) => (
                          <div key={term.front}>
                            <dt>{term.front}</dt>
                            <dd>{term.back}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </>
                )}
                {tab === 0 && !terms && (
                  <>
                    {!written && !page && !audio && <p>{r.pages[page]}</p>}
                    {audio && !page && <p>{r.study[1]}</p>}
                    {video && !page && (
                      <div className="ls-file">
                        <Doc size={17} />
                        <span>{r.title}.pdf</span>
                        {pdfButton(true)}
                      </div>
                    )}
                    <div className="ls-row ls-prompts">
                      {[
                        "Konuyu özetle",
                        "Başka bir örnek ver",
                        "Pratik soru öner",
                      ].map((t) => (
                        <button
                          key={ui(t)}
                          onClick={() => {
                            ask(t);
                            open(1);
                          }}
                        >
                          {ui(t)}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {tab === 1 && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      run(async () => {
                        const data = await api("chat/turns", {
                          mode: "STUDY",
                          source: id,
                          page,
                          text: question.trim(),
                          id: crypto.randomUUID(),
                          thread,
                          language: getLang(),
                        });
                        if (!data.answer?.text)
                          throw Error("Yanıt alınamadı. Tekrar dene.");
                        link(data.thread);
                        append((h) => [
                          ...h,
                          {
                            question,
                            answer: data.answer.text,
                            cost: data.answer.credits ?? 0,
                          },
                        ]);
                        ask("");
                      });
                    }}
                  >
                    {history.map((s, i) => (
                      <div key={i}>
                        <p dir="auto">{s.question}</p>
                        <p dir="auto">{s.answer}</p>
                        <Cost amount={s.cost} />
                      </div>
                    ))}
                    <textarea
                      aria-label={ui("Ders sorusu")}
                      placeholder={ui("Bu dersle ilgili sorunu yaz…")}
                      value={question}
                      onChange={(e) => ask(e.target.value)}
                      disabled={busy}
                    />
                    <button
                      className="ls-red"
                      disabled={busy || !question.trim()}
                    >
                      {ui("Gönder")}
                    </button>
                  </form>
                )}
                {tab === 2 && (
                  <>
                    <textarea
                      aria-label={ui("Ders notum")}
                      value={note}
                      disabled={busy}
                      onChange={(e) => edit(e.target.value)}
                      placeholder={ui("Ders notunu yaz…")}
                    />
                    <button
                      disabled={busy || !note.trim()}
                      onClick={() =>
                        run(async () => {
                          await api("me/sources", {
                            kind: "note",
                            title: r.title,
                            body: note.trim(),
                          });
                          edit("");
                          status("Notun Kaynaklar bölümüne eklendi.");
                        })
                      }
                    >
                      {ui("Kaynaklarıma Ekle")}
                    </button>
                  </>
                )}
                {tab === 3 && (
                  <details>
                    <summary>{r.study[0]}</summary>
                    <p>{r.study[1]}</p>
                  </details>
                )}
                <span role="status">{busy ? ui("İşleniyor…") : message}</span>
              </div>
              {!written && !page && actions}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
