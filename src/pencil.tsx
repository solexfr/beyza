import {Cost} from './credits'
import { useEffect, useRef, useState } from "react";
import { Navigate, useSearchParams, Link } from "react-router-dom";
import { AppShell } from "./dashboard";
import { useSession } from "./session";
import { api,reportUsage } from "./api";
import { useLang, useText } from "./prefs";
import { Pencil, Sparkles, Doc, Check, Close, Send } from "./icons";
import "./pencil.css";

type Lesson = { title: string; pages: string[]; minutes: number };
type Word = { word: string; meaning: string };
type Result = { credits:number; translation: string; words: Word[]; note: string };
type Point = { x: number; y: number };
const codes =
  "aa ab ae af ak am an ar as av ay az ba be bg bh bi bm bn bo br bs ca ce ch co cr cs cu cv cy da de dv dz ee el en eo es et eu fa ff fi fj fo fr fy ga gd gl gn gu gv ha he hi ho hr ht hu hy hz ia id ie ig ii ik io is it iu ja jv ka kg ki kj kk kl km kn ko kr ks ku kv kw ky la lb lg li ln lo lt lu lv mg mh mi mk ml mn mr ms mt my na nb nd ne ng nl nn no nr nv ny oc oj om or os pa pi pl ps pt qu rm rn ro ru rw sa sc sd se sg si sk sl sm sn so sq sr ss st su sv sw ta te tg th ti tk tl tn to tr ts tt tw ty ug uk ur uz ve vi vo wa wo xh yi yo za zh zu".split(
    " ",
  );
const names = new Map<string, string>();
const clean = (v: string) =>
  v
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("ı", "i")
    .replaceAll("ə", "e");
function languageCode(value: string) {
  if (!names.size) {
    for (const locale of ["en", "az", "tr", navigator.language]) {
      const display = new Intl.DisplayNames([locale], { type: "language" });
      for (const code of codes)
        names.set(clean(display.of(code) || code), code);
    }
    for (const code of codes) {
      const native = new Intl.DisplayNames([code], { type: "language" }).of(
        code,
      );
      if (native) names.set(clean(native), code);
      names.set(code, code);
    }
    for (const [key, val] of Object.entries({
      azeri: "az",
      azerice: "az",
      "azərbaycan dili": "az",
      azərbaycanca: "az",
      türkcə: "tr",
      ingiliscə: "en",
      rusca: "ru",
      ərəbcə: "ar",
      العربية: "ar",
      فارسی: "fa",
      русский: "ru",
      farsca: "fa",
      almanca: "de",
      fransızca: "fr",
      çincə: "zh",
    }))
      names.set(clean(key), val);
  }
  return names.get(clean(value));
}

function LanguagePrompt({ submit }: { submit: (code: string) => void }) {
  const t = useText(),
    [draft, edit] = useState(""),
    [invalid, warn] = useState(false);
  return (
    <>
      <div className="pen-scroll">
        <p className="pen-bubble">
          {t(
            "Merhaba, ben Beyza. Seçtiğin metni hangi dilde çevirmemi ve açıklamamı istersin?",
            "Salam, mən Beyzayam. Seçdiyin mətni hansı dilə tərcümə edib izah etməyimi istəyirsən?",
          )}
        </p>
        <p className="pen-tip">
          {t(
            "Önce dilini yaz, ardından kalemi alıp metni vurgula.",
            "Əvvəlcə dilini yaz, sonra qələmi götür və mətni seç.",
          )}
        </p>
        {invalid && (
          <p role="alert">
            {t(
              "Dil adını veya iki harfli kodunu yaz. Örneğin English veya EN.",
              "Dilin adını və ya iki hərfli kodunu yaz. Məsələn, Azərbaycanca və ya AZ.",
            )}
          </p>
        )}
      </div>
      <form
        className="pen-chat"
        onSubmit={(e) => {
          e.preventDefault();
          const code = languageCode(draft);
          if (!code) warn(true);
          else submit(code);
        }}
      >
        <input
          autoFocus
          maxLength={60}
          aria-label={t("Ana dilin", "Ana dilin")}
          placeholder={t("Dilini yaz…", "Dilini yaz…")}
          value={draft}
          onChange={(e) => {
            edit(e.target.value);
            warn(false);
          }}
        />
        <button
          className="pen-red"
          aria-label={t("Gönder", "Göndər")}
          disabled={!draft.trim()}
        >
          <Send />
        </button>
      </form>
    </>
  );
}

type Exchange = { question: string; answer: string; credits:number };
function Followup({
  source,
  text,
  language,
}: {
  source: string;
  text: string;
  language: string;
}) {
  const t = useText(),
    [draft, edit] = useState(""),
    [history, add] = useState<Exchange[]>([]),
    [pending, wait] = useState(false),
    [error, fail] = useState("");
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (log.current && history.length)
      log.current.scrollTop = log.current.scrollHeight;
  }, [history]);
  return (
    <>
      {!!(history.length || pending || error) && (
        <div ref={log} className="pen-log" aria-live="polite">
          {history.map((m, i) => (
            <div key={i}>
              <p className="pen-user" dir="auto">
                {m.question}
              </p>
              <p className="pen-bubble" dir="auto">
                {m.answer}<Cost amount={m.credits}/>
              </p>
            </div>
          ))}
          {pending && <p>{t("Beyza düşünüyor…", "Beyza düşünür…")}</p>}
          {error && <p role="alert">{error}</p>}
        </div>
      )}
      <form
        className="pen-chat"
        onSubmit={async (e) => {
          e.preventDefault();
          if (pending || !draft.trim()) return;
          wait(true);
          fail("");
          try {
            const next = await api("pencil/ask", {
              source,
              text,
              language,
              question: draft.trim(),
              history: history.slice(-3).map(({question,answer})=>({question,answer})),
            });
            add([...history, next]);
            edit("");
          } catch (e) {
            fail((e as Error).message);
          } finally {
            wait(false);
          }
        }}
      >
        <input
          aria-label={t("Metin hakkında soru", "Mətn haqqında sual")}
          placeholder={t("Bu metin hakkında sor…", "Bu mətn barədə soruş…")}
          maxLength={600}
          value={draft}
          disabled={pending}
          onChange={(e) => edit(e.target.value)}
        />
        <button
          aria-label={t("Gönder", "Göndər")}
          className="pen-red"
          disabled={pending || !draft.trim()}
        >
          <Send />
        </button>
      </form>
    </>
  );
}
function Tool({
  on,
  toggle,
  mouse,
  locked,
}: {
  locked: boolean;
  on: boolean;
  toggle: () => void;
  mouse: React.RefObject<Point | null>;
}) {
  const icon = useRef<HTMLImageElement>(null),
    dock = useRef<HTMLButtonElement>(null),
    t = useText();
  useEffect(() => {
    if (!on) return;
    const box = dock.current!.getBoundingClientRect();
    let x = box.left + box.width / 2,
      y = box.bottom - 20,
      vx = 0,
      vy = 0,
      frame = 0,
      last = performance.now();
    const reduce =
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.focus === "true";
    const zoom = parseFloat(getComputedStyle(document.body).zoom) || 1;
    function draw(now: number) {
      const target = mouse.current ?? { x, y };
      const dt = Math.min(2, Math.max(0.1, (now - last) / 16.67));
      last = now;
      vx = (vx + (target.x - x) * 0.23 * dt) * Math.pow(0.48, dt);
      vy = (vy + (target.y - y) * 0.23 * dt) * Math.pow(0.48, dt);
      x = reduce ? target.x : x + vx * dt;
      y = reduce ? target.y : y + vy * dt;

      if (icon.current)
        icon.current.style.transform =
          "translate3d(" +
          x / zoom +
          "px," +
          y / zoom +
          "px,0) translate(-7.5%,-92.5%) rotate(" +
          Math.max(-10, Math.min(10, (vx + vy) * 0.23)) +
          "deg)";
      frame = requestAnimationFrame(draw);
    }
    function move(e: PointerEvent) {
      mouse.current = { x: e.clientX, y: e.clientY };
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") toggle();
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("keydown", key);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("keydown", key);
    };
  }, [on]);
  return (
    <>
      <button
        className="pen-dock"
        disabled={locked}
        ref={dock}
        aria-pressed={on}
        onClick={(e) => {
          mouse.current = e.detail ? { x: e.clientX, y: e.clientY } : null;
          toggle();
        }}
      >
        <span>{t("Çeviri Kalemi", "Tərcümə qələmi")}</span>
        <span className="pen-cup">
          <svg viewBox="0 0 50 132" aria-hidden="true">
            <path
              d="M12 9Q12 3 18 3H32Q38 3 38 9V90L25 123 12 90Z"
              fill="#a2adbe12"
              stroke="#909aa8"
              strokeDasharray="4 3"
            />
            <ellipse
              cx="25"
              cy="90"
              rx="21"
              ry="6"
              fill="none"
              stroke="#aab1ba"
            />
            <path
              d="M4 90q21 12 42 0l-4 34q0 5-5 5H13q-5 0-5-5Z"
              stroke="#aab1ba"
              fill="#dce0e664"
            />
          </svg>
          {!on && <img draggable={false} src="/stickers/pencil.png" alt="" />}
        </span>
        <span>
          <Pencil size={17} />
          <span>
            {on
              ? t("Kalem Alındı", "Qələm götürüldü")
              : t("Kalemi Al", "Qələmi götür")}
            <small>
              {locked
                ? t("Önce dilini yaz", "Əvvəl dilini yaz")
                : on
                  ? t("Metni vurgulayın", "Mətni seçin")
                  : t("Başlamak için tıklayın", "Başlamaq üçün kliklə")}
            </small>
          </span>
        </span>
      </button>
      {on && (
        <img
          className="pen-follow"
          ref={icon}
          src="/stickers/pencil.png"
          alt=""
          draggable={false}
        />
      )}
    </>
  );
}

function Passage({
  lesson,
  on,
  select,
  mouse,
}: {
  mouse: React.RefObject<Point | null>;
  lesson: Lesson;
  on: boolean;
  select: (text: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ at: Range; id: number; x: number; y: number } | null>(
    null,
  );
  const [range, mark] = useState<Range>();
  function point(x: number, y: number) {
    const doc = document as Document & {
      caretPositionFromPoint?: (
        x: number,
        y: number,
      ) => { offsetNode: Node; offset: number } | null;
    };
    const pos = doc.caretPositionFromPoint?.(x, y);
    const r = pos
      ? document.createRange()
      : document.caretRangeFromPoint?.(x, y);
    if (pos && r) {
      r.setStart(pos.offsetNode, pos.offset);
      r.collapse(true);
    }
    if (
      !r ||
      !ref.current?.contains(r.startContainer) ||
      r.startContainer.nodeType !== Node.TEXT_NODE
    )
      return null;
    return r;
  }
  function update(e: React.PointerEvent) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const b = point(e.clientX, e.clientY);
    if (!b) return;
    const [start, end] =
      d.at.compareBoundaryPoints(Range.START_TO_START, b) <= 0
        ? [d.at, b]
        : [b, d.at];
    const r = start.cloneRange();
    r.setEnd(end.startContainer, end.startOffset);
    if (!r.collapsed) mark(r);
    return r;
  }
  useEffect(() => {
    if (!range || !ref.current) return;
    if ("highlights" in CSS) {
      CSS.highlights.set("pencil", new Highlight(range));
      return () => {
        CSS.highlights.delete("pencil");
      };
    }
    const s = window.getSelection();
    s?.removeAllRanges();
    s?.addRange(range);
    return () => s?.removeAllRanges();
  }, [range]);
  return (
    <div
      ref={ref}
      className={"pen-text" + (on ? " drawing" : "")}
      tabIndex={0}
      onPointerDown={(e) => {
        if (!on || e.button !== 0 || !e.isPrimary) return;
        mouse.current = { x: e.clientX, y: e.clientY };
        const at = point(e.clientX, e.clientY);
        if (!at) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { at, id: e.pointerId, x: e.clientX, y: e.clientY };
      }}
      onPointerMove={update}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onPointerUp={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        let r = update(e) ?? range;
        drag.current = null;
        if (Math.hypot(d.x - e.clientX, d.y - e.clientY) < 4) {
          const node = d.at.startContainer,
            offset = d.at.startOffset;
          const word = Array.from(
            (node.textContent || "").matchAll(/[\p{L}\p{M}’'-]+/gu),
          ).find((m) => m.index! <= offset && m.index! + m[0].length >= offset);
          if (!word) return;
          r = d.at.cloneRange();
          r.setStart(node, word.index!);
          r.setEnd(node, word.index! + word[0].length);
          mark(r);
        }
        if (!r || r.collapsed) return;
        const text = Array.from(
          r.cloneContents().childNodes,
          (n) => n.textContent,
        )
          .join(" ")
          .trim();
        if (text) select(text);
      }}
    >
      {lesson.pages.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

export function PencilPage() {
  const { user } = useSession(),
    [params] = useSearchParams();
  const source = params.get("course") || "anadolu";
  if (!user)
    return <Navigate replace to="/login" state={{ from: "/pencil" }} />;
  return (
    <AppShell>
      <Desk key={user.id + source} source={source} />
    </AppShell>
  );
}
function Desk({ source }: { source: string }) {
  const { user } = useSession(),
    [lang] = useLang(),
    t = useText();
  const [lesson, load] = useState<Lesson>(),
    [error, fail] = useState(""),
    [attempt, retry] = useState(0);
  const [on, take] = useState(false),
    mouse = useRef<Point | null>(null);
  const [text, choose] = useState(""),
    [language, change] = useState("");
  const [open, show] = useState(false),
    [words, list] = useState<Word[]>([]);
  const [result, set] = useState<Result>(),
    [pending, wait] = useState(false),
    [saved, save] = useState(false);
  const [issue, alert] = useState(""),
    [playing, play] = useState(false),
    [audioBusy, prepare] = useState(false);
  const audio = useRef<AudioContext | null>(null),
    job = useRef(0);
  function stop() {
    void audio.current?.close();
    audio.current = null;
    play(false);
    prepare(false);
  }

  useEffect(() => {
    let live = true;
    fail("");
    api("pencil/lesson?source=" + encodeURIComponent(source))
      .then((v) => {
        if (live) load(v);
      })
      .catch((e) => {
        if (live) fail(e.message);
      });
    return () => {
      live = false;
    };
  }, [source, attempt]);
  useEffect(() => {
    const n = ++job.current;
    stop();
    save(false);
    set(undefined);
    alert("");
    list([]);
    wait(false);
    if (open || text) {
      wait(true);
      const query = open
        ? api("pencil/words?language=" + encodeURIComponent(language))
        : api("pencil/analyze", { source, text, language });
      query
        .then((v) => {
          if (job.current === n) {
            if (open) list(v);
            else set(v);
          }
        })
        .catch((e) => {
          if (job.current === n) alert(e.message);
        })
        .finally(() => {
          if (job.current === n) wait(false);
        });
    }
    return () => {
      job.current++;
      void audio.current?.close();
      audio.current = null;
    };
  }, [language, text, open, attempt, source]);
  async function listen() {
    if (audio.current) {
      stop();
      return;
    }
    const ctx = (audio.current = new AudioContext());
    prepare(true);
    alert("");
    try {
      await ctx.resume();
      const response = await fetch("/api/pencil/listen", {
        method: "POST",
        headers: {
          "X-Beyza": "1",
          "X-Account": user!.id,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ source, text, language }),
        signal: AbortSignal.timeout(35000),
      });
      reportUsage(response);
      if (!response.ok) throw Error();
      const data = await ctx.decodeAudioData(await response.arrayBuffer());
      if (audio.current !== ctx) return;
      const node = ctx.createBufferSource();
      node.buffer = data;
      node.connect(ctx.destination);
      node.onended = () => {
        if (audio.current === ctx) stop();
      };
      node.start();
      prepare(false);
      play(true);
    } catch {
      if (audio.current === ctx) {
        stop();
        alert(
          t("Ses açılamadı. Tekrar dene.", "Səs açılmadı. Yenidən cəhd et."),
        );
      }
    }
  }
  const dictionary = (rows: Word[]) => (
    <ul>
      {rows.map((w, i) => (
        <li key={i}>
          <span lang="tr">{w.word}</span> · <bdi>{w.meaning}</bdi>
        </li>
      ))}
    </ul>
  );
  const target = language
    ? new Intl.DisplayNames([lang === "Azərbaycanca" ? "az" : "tr"], {
        type: "language",
      }).of(language)
    : "";
  return (
    <div className="pen-layout">
      <section className="pen-sheet">
        <div className="pen-reading">
          {source !== "anadolu" && (
            <Link to={"/courses/" + source}>
              {t("Kursa Dön", "Kursa qayıt")}
            </Link>
          )}
          {error ? (
            <p role="alert">
              {error}{" "}
              <button onClick={() => retry((v) => v + 1)}>
                {t("Tekrar dene", "Yenidən cəhd et")}
              </button>
            </p>
          ) : !lesson ? (
            <p role="status">{t("Yükleniyor…", "Yüklənir…")}</p>
          ) : (
            <>
              <header>
                <div>
                  <h1>{lesson.title}</h1>
                  <span>
                    <Doc size={14} />
                    {t("Yazılı Ders", "Yazılı dərs")} · {lesson.minutes}{" "}
                    {t("dk okuma", "dəq oxu")}
                  </span>
                </div>
                <p>
                  {t(
                    "Metni okuyun ve anlamadığınız kelimeleri kalemle vurgulayarak çevirin.",
                    "Mətni oxuyun və anlamadığınız sözləri qələmlə seçərək tərcümə edin.",
                  )}
                </p>
              </header>
              <Passage
                mouse={mouse}
                key={language}
                lesson={lesson}
                on={on}
                select={(v) => {
                  show(false);
                  choose(v);
                }}
              />
            </>
          )}
        </div>
        <Tool
          locked={!language || !lesson}
          on={on}
          mouse={mouse}
          toggle={() => take((v) => !v)}
        />
      </section>
      <aside className="pen-panel">
        <section className="pen-card">
          <header>
            <Sparkles size={21} />
            <h2>
              Beyza AI ·{" "}
              {t("Çeviri ve Kelime Analizi", "Tərcümə və söz təhlili")}
            </h2>
            <i />
          </header>
          {!language ? (
            <LanguagePrompt submit={change} />
          ) : (
            <>
              <div className="pen-lang">
                <span>{target}</span>
                <button
                  onClick={() => {
                    take(false);
                    choose("");
                    change("");
                    show(false);
                  }}
                >
                  {t("Dili değiştir", "Dili dəyiş")}
                </button>
              </div>
              <div className="pen-scroll" key={text + language + open}>
                {open ? (
                  <h3>{t("Kelimelerim", "Sözlərim")}</h3>
                ) : (
                  <>
                    <h3>{t("Vurgulanan Metin", "Seçilmiş mətn")}</h3>
                    <div className="pen-quote">
                      {text
                        ? "“" + text + "”"
                        : t(
                            "Kalemi alın ve metin üzerinde sürükleyin. Tek bir kelimeye de dokunabilirsiniz.",
                            "Qələmi götürüb mətn üzərində sürükləyin. Tək bir sözə də toxuna bilərsiniz.",
                          )}
                    </div>
                  </>
                )}
                {!open && (
                  <div className="pen-target">
                    <h3>
                      {target} · {t("Çeviri", "Tərcümə")}
                    </h3>
                    <span>{language.toUpperCase()}</span>
                  </div>
                )}
                {issue && (
                  <p role="alert">
                    {issue}{" "}
                    {!result && (
                      <button onClick={() => retry((v) => v + 1)}>
                        {t("Tekrar dene", "Yenidən cəhd et")}
                      </button>
                    )}
                  </p>
                )}
                {pending ? (
                  <div role="status" className="pen-loading">
                    {t("Hazırlanıyor…", "Hazırlanır…")}
                  </div>
                ) : open ? (
                  words.length ? (
                    dictionary(words)
                  ) : (
                    !issue && (
                      <p>
                        {t(
                          "Henüz kelime kaydetmedin.",
                          "Hələ söz saxlamamısan.",
                        )}
                      </p>
                    )
                  )
                ) : result ? (
                  <>
                    <div className="pen-translation" dir="auto">
                      “{result.translation}”
                    </div>
                    <h3>
                      {t(
                        "Kelime Analizi & Anlamları",
                        "Sözlərin təhlili və mənaları",
                      )}
                    </h3>
                    {dictionary(result.words)}
                    <h3>
                      {t(
                        "Dil Bilgisi & Kültür Notu",
                        "Qrammatika və mədəniyyət qeydi",
                      )}
                    </h3>
                    <p dir="auto">{result.note}</p>
                    <Cost amount={result.credits}/>
                  </>
                ) : (
                  !issue && (
                    <p className="pen-tip">
                      {t(
                        "Yalnızca seçtiğiniz metin çeviri için yapay zekâya gönderilir. Kalemi bırakmak için tekrar tıklayın veya Esc tuşuna basın.",
                        "Yalnız seçdiyiniz mətn tərcümə üçün süni intellektə göndərilir. Qələmi yerinə qoymaq üçün yenidən klikləyin və ya Esc basın.",
                      )}
                    </p>
                  )
                )}
              </div>
              <footer>
                {!open && result && (
                  <button
                    className="pen-red"
                    disabled={saved}
                    onClick={async () => {
                      const n = job.current;
                      try {
                        await api("pencil/save", {
                          language,
                          source,
                          text,
                          words: result.words,
                        });
                        if (n === job.current) {
                          save(true);
                          alert("");
                        }
                      } catch (e) {
                        if (n === job.current) alert((e as Error).message);
                      }
                    }}
                  >
                    {saved ? (
                      <>
                        <Check />
                        {t("Kaydedildi", "Saxlanıldı")}
                      </>
                    ) : (
                      t("Kelimeleri Kaydet", "Sözləri saxla")
                    )}
                  </button>
                )}
                {!open && text && (
                  <button onClick={listen}>
                    {playing || audioBusy
                      ? t("Durdur", "Dayandır")
                      : t("Sesli Dinle", "Səsləndir")}
                  </button>
                )}
                <button
                  className="pen-library"
                  title={
                    open ? t("Kapat", "Bağla") : t("Kelimelerim", "Sözlərim")
                  }
                  aria-label={
                    open ? t("Kapat", "Bağla") : t("Kelimelerim", "Sözlərim")
                  }
                  onClick={() => show(!open)}
                >
                  {open ? (
                    <Close />
                  ) : (
                    <>
                      <Doc size={16} />
                      {!result && t("Kelimelerim", "Sözlərim")}
                    </>
                  )}
                </button>
              </footer>
              {!open && result && (
                <Followup
                  key={text + language}
                  {...{ source, text, language }}
                />
              )}
            </>
          )}
        </section>
      </aside>
    </div>
  );
}
