import {Cost} from './credits'
import {useUi} from './locale'
import {
  Arrow,
  Check,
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
import { api } from "./api";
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

function Sound({
  r,
  bookmark,
  toggle,
}: {
  r: Lesson;
  bookmark: boolean;
  toggle: () => void;
}) {
  const ui = useUi()

  const ref = useRef<HTMLAudioElement>(null);
  const [time, seek] = useState(0),
    [duration, setDuration] = useState(0),
    [playing, play] = useState(false);
  const [follow, track] = useState(true),
    [loop, repeat] = useState(false),
    [error, fail] = useState(false);
  const lines = r.pages[0].split(/(?<=\.)\s+/);
  const jump = (t: number) => {
    if (ref.current)
      ref.current.currentTime = Math.max(0, Math.min(duration, t));
  };
  return (
    <>
      <section className="ls-card ls-pad">
        <div className="ls-banner">
          <h1>{r.title}</h1>
          {r.author} · {r.topic}
          <svg viewBox="0 0 480 44" aria-hidden="true">
            {Array.from({ length: 96 }, (_, i) => {
              const h =
                3 + Math.abs(Math.sin(i * 0.41) * Math.cos(i * 0.09)) * 17;
              return (
                <path
                  key={i}
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  d={"M" + (i * 5 + 2) + " " + (22 - h) + "v" + 2 * h}
                />
              );
            })}
          </svg>
        </div>
        <audio
          ref={ref}
          src={r.media}
          loop={loop}
          preload="auto"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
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
            <input
              className="ls-seek"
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
              <button aria-label={ui("2 saniye geri")} onClick={() => jump(time - 2)}>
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
              <input
                aria-label={ui("Ses seviyesi")}
                type="range"
                min="0"
                max="1"
                step=".01"
                defaultValue="1"
                onChange={(e) => (ref.current!.volume = +e.target.value)}
              />
              <button
                aria-label={ui("Tekrarla")}
                aria-pressed={loop}
                onClick={() => repeat(!loop)}
              >
                <Repeat />
              </button>
              <button aria-pressed={bookmark} onClick={toggle}>
                {bookmark ? ui("Kaydedildi") : ui("Kaydet")}
              </button>
              <button aria-pressed={follow} onClick={() => track(!follow)}>
                {ui("Transkripti Takip Et")}
              </button>
            </div>
          </>
        )}
      </section>
      <section className="ls-card ls-pad">
        <h2>{ui("Ses Kaydı Metni (Transkript)")}</h2>
        {lines.map((line, i) => (
          <button
            key={i}
            className="ls-cue"
            aria-current={
              follow &&
              !!duration &&
              i === Math.min(lines.length - 1, Math.floor(time / 2.4))
            }
            onClick={() => jump(i * 2.4)}
          >
            [{clock(i * 2.4)}]　{line}
          </button>
        ))}
      </section>
    </>
  );
}

function Diagram({ tree }: { tree: boolean }) {
  const ui = useUi()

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
  const ui = useUi()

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
    [history, append] = useState<{question:string,answer:string,cost:number}[]>([]);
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
            <button onClick={() => retry(attempt + 1)}>{ui("Tekrar dene")}</button>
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
    title = page ? ui(labels[page]) : r.title;
  const teacher = (
    <div className="ls-row ls-teacher">
      <span className="ls-avatar">{r.author[0]}</span>
      {r.author} · {r.topic} {ui("Öğretmeni")}
      <button onClick={() => open(1)}>{ui("Soru Sor")}</button>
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
    select(i);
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
  const pdf = (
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
      <Download /> {ui("Ders Notunu PDF Olarak İndir")}
    </button>
  );
  const actions = (
    <div className="ls-row ls-actions">
      {pdf}
      <Link to={'/pencil?course='+encodeURIComponent(r.id)}><Pencil size={16}/> {ui('Çeviri Kalemi')}</Link>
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
                  " " + ui("Olarak İşaretle ve Devam Et")}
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
    <div className="ls">
      <header className="site-header ls-header">
        <Logo />
        <Link className="ls-back" to="/courses">
          <Arrow direction="left" /> {ui("Kursa Dön")}
        </Link>
        <span className="ls-crumb">
          Kurslar　/　{r.title}　{ui("/　Ders")} {page + 1} · {ui(labels[page])}
        </span>
        <div className="header-actions">
          <HeaderTools />
          <details>
            <summary aria-label={ui("Hesap")}>
              <span className="ls-avatar">
                {user?.profile.name?.[0] || "B"}
              </span>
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
        <div className="ls-left">
          {audio && !page && (
            <Sound r={r} bookmark={saved} toggle={() => mark(count, !saved)} />
          )}
          <section className="ls-card">
            {video && !page && (
              <video
                controls
                playsInline
                preload="auto"
                aria-label={r.title}
                src={r.media}
                onError={() =>
                  fail(
                    "Video yüklenemedi. Metin aşağıda. Sayfayı yenileyerek tekrar dene.",
                  )
                }
              />
            )}
            <div className="ls-pad">
              {(!audio || !!page) && (
                <>
                  {written && (
                    <div className="ls-row">
                      <small>
                        <Clock size={14} /> {r.minutes} {ui("dk okuma　 ·")}　{" "}
                        {r.topic}
                      </small>
                      <small className="ls-end">
                        {ui("Okuma ilerlemesi · %")}{percent}
                        {progress}
                      </small>
                    </div>
                  )}
                  {written && teacher}
                  <h1>{title}</h1>
                  {!written && teacher}
                </>
              )}
              {(written || !!page) && (
                <div className="ls-text">
                  {written && !page && (
                    <Diagram tree={id.endsWith("ana-fikir")} />
                  )}
                  <p>{r.pages[page]}</p>
                  <h2>{r.study[0]}</h2>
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
                  {[
                    audio ? "Dinleme Notları" : "Ders Hakkında",
                    "YZ Asistanı",
                    "Notlar & Ekler",
                    "Soru - Cevap",
                  ].map((t, i) => (
                    <button
                      key={i}
                      aria-pressed={i === tab}
                      onClick={() => open(i)}
                    >
                      {i === 1 && <Sparkles size={16} />}
                      {ui(t)}
                    </button>
                  ))}
                </div>
                {tab === 0 && (
                  <>
                    {written || page ? r.desc : <p>{r.pages[page]}</p>}
                    <div className="ls-row ls-prompts">
                      {ui("Yapay Zekaya Sor:")}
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
                        append((h) => [...h, {question,answer:data.answer.text,cost:data.answer.credits??0}]);
                        ask("");
                      });
                    }}
                  >
                    {history.map((s, i) => (
                      <div key={i}>
                        <p dir="auto">{s.question}</p>
                        <p dir="auto">{s.answer}</p>
                        <Cost amount={s.cost}/>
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
        <aside className="ls-card">
          <div className="ls-pad">
            <h2>{ui("Kurs İçeriği")}</h2>
            <small>
              {count} / {total} {ui("Ders Tamamlandı · %")}{percent}
            </small>
            {progress}
          </div>
          <details open>
            <summary>
              <Chevron size={17} /> {ui("Bölüm 1 ·")} {r.title}
              <small>{total} {ui("Ders")}</small>
            </summary>
            {r.pages.map((_, i) => (
              <button
                key={i}
                aria-current={i === page}
                onClick={() => go(i)}
                className="ls-item"
              >
                {i < count ? (
                  <span className="ls-check">
                    <Check size={13} />
                  </span>
                ) : (
                  <FormatIcon name={i ? "Yazılı" : format(r)} />
                )}
                <span>
                  {ui("Ders")} {i + 1}: {i ? ui(labels[i]) : r.title}
                  <small>
                    {i ? ui("Uygulama") : ui(format(r))} · {r.topic}
                  </small>
                  {i < count ? (
                    <em>Tamamlandı</em>
                  ) : i === page ? (
                    <em>{ui("Şu an açık")}</em>
                  ) : null}
                </span>
              </button>
            ))}
          </details>
        </aside>
      </main>
    </div>
  );
}
