import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useSession } from "./session";
import { useLang, useText } from "./prefs";
import { Arrow, Playback, Close } from "./icons";

export function Access() {
  const { user } = useSession(),
    [lang] = useLang();
  const p = user?.profile;
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.lang = lang === "Azərbaycanca" ? "az-AZ" : "tr-TR";
    root.dataset.focus = String(!!p?.focus);
    root.dataset.scale = String(p?.size || 100);
  }, [lang, p]);
  return p?.reader && "speechSynthesis" in window ? (
    <Reader key={user!.id + lang} />
  ) : null;
}

const items =
  'a[href],button,input:not([type=hidden]),textarea,select,summary,h1,h2,h3,h4,p,li,article,legend,td,th,[role=alert],[role=status],[role=button],[tabindex="0"],.bp-answer,.ls-hint';
function Reader() {
  const t = useText(),
    { pathname } = useLocation();
  const [playing, set] = useState(false),
    [problem, warn] = useState("");
  const current = useRef<HTMLElement | null>(null);
  const speech = window.speechSynthesis;
  const sequence = useRef(0);
  function stop() {
    sequence.current++;
    speech.cancel();
    if (speech.paused) speech.resume();
    current.current?.classList.remove("reader-target");
    set(false);
  }
  function text(el: HTMLElement) {
    const control =
      el instanceof HTMLInputElement ||
      el instanceof HTMLTextAreaElement ||
      el instanceof HTMLSelectElement;
    const label =
      el.getAttribute("aria-label") ||
      el.getAttribute("title") ||
      (control
        ? el.labels?.[0]?.innerText || el.getAttribute("placeholder")
        : el.innerText) ||
      el.querySelector("img")?.alt ||
      "";
    const state =
      el.getAttribute("aria-checked") ??
      el.getAttribute("aria-pressed") ??
      (el instanceof HTMLInputElement && el.type === "checkbox"
        ? String(el.checked)
        : null);
    const kind =
      el.tagName === "BUTTON"
        ? t("Düğme", "Düymə")
        : el.tagName === "A"
          ? t("Bağlantı", "Keçid")
          : control
            ? t("Alan", "Sahə")
            : "";
    return [
      label.trim(),
      kind,
      state === null
        ? ""
        : state === "true"
          ? t("Seçili", "Seçilib")
          : t("Seçili değil", "Seçilməyib"),
    ]
      .filter(Boolean)
      .join(". ");
  }
  function speak(el: HTMLElement) {
    if (el.closest(".read-tools,[aria-hidden=true]")) return;
    const words = text(el);
    if (!words) return;
    stop();
    current.current = el;
    el.classList.add("reader-target");
    const lang = document.documentElement.lang;
    const voices = speech.getVoices().filter((v) => v.localService);
    const voice =
      voices.find((v) => v.lang.startsWith(lang.slice(0, 2))) ||
      voices.find((v) => v.lang.startsWith("tr")) ||
      voices[0];
    if (!voice) {
      warn(t("Yerel ses bulunamadı.", "Yerli səs tapılmadı."));
      return;
    }
    warn(
      voice.lang.startsWith(lang.slice(0, 2))
        ? ""
        : t("Türkçe ses yok.", "Azərbaycanca səs yoxdur."),
    );
    const n = sequence.current;
    const chunks = words.match(/.{1,170}(?:\s|$)|.{1,170}/gu) || [];
    function next() {
      if (n !== sequence.current) return;
      const chunk = chunks.shift();
      if (!chunk) {
        set(false);
        return;
      }
      const u = new SpeechSynthesisUtterance(chunk);
      u.voice = voice;
      u.lang = voice.lang;
      u.onend = next;
      u.onerror = () => {
        if (n === sequence.current) {
          warn(t("Okuma başlatılamadı.", "Oxuma başlamadı."));
          set(false);
        }
      };
      set(true);
      speech.speak(u);
    }
    next();
  }
  function move(dir: number) {
    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>(items),
    ).filter(
      (el) =>
        !el.closest(".read-tools,[aria-hidden=true],[inert]") &&
        el.getClientRects().length &&
        getComputedStyle(el).visibility === "visible" &&
        (!el.matches("article,li,td") || !el.querySelector(items)) &&
        text(el),
    );
    if (!nodes.length) return;
    const idx = current.current ? nodes.indexOf(current.current) : -1;
    const el =
      nodes[
        idx < 0
          ? dir > 0
            ? 0
            : nodes.length - 1
          : (idx + dir + nodes.length) % nodes.length
      ]!;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    if (
      el.matches("a,button,summary,[tabindex]") &&
      document.activeElement !== el
    ) {
      el.focus({ preventScroll: true });
      if (document.activeElement === el && current.current === el) return;
    }
    speak(el);
  }
  useEffect(() => {
    let last: HTMLElement | undefined,
      at = 0;
    function read(e: Event) {
      if (!(e.target instanceof Element)) return;
      const el = e.target.closest<HTMLElement>(items);
      if (!el || (last === el && Date.now() - at < 350)) return;
      last = el;
      at = Date.now();
      speak(el);
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") stop();
      if (e.altKey && ["ArrowRight", "ArrowLeft"].includes(e.key)) {
        e.preventDefault();
        move(e.key === "ArrowRight" ? 1 : -1);
      }
    }
    let start: Touch | undefined;
    function touchStart(e: TouchEvent) {
      start =
        e.touches.length === 1 &&
        e.target instanceof Element &&
        !e.target.closest(
          "input,textarea,select,video,.read-tools,.grade-scroll,.prefs nav",
        )
          ? e.touches[0]
          : undefined;
    }
    function touchEnd(e: TouchEvent) {
      const end = e.changedTouches[0];
      if (!start || !end) return;
      const dx = end.clientX - start.clientX,
        dy = end.clientY - start.clientY;
      start = undefined;
      if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy))
        move(dx < 0 ? 1 : -1);
    }
    speech.getVoices();
    document.addEventListener("touchstart", touchStart, { passive: true });
    document.addEventListener("touchend", touchEnd, { passive: true });
    document.addEventListener("focusin", read);
    document.addEventListener("click", read);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("touchstart", touchStart);
      document.removeEventListener("touchend", touchEnd);
      document.removeEventListener("focusin", read);
      document.removeEventListener("click", read);
      document.removeEventListener("keydown", key);
      stop();
      current.current = null;
    };
  }, [pathname]);
  return (
    <div
      className="read-tools"
      role="group"
      aria-label={t("Sesli okuma", "Səsli oxuma")}
    >
      {problem && <span role="status">{problem}</span>}
      <button
        aria-label={t("Önceki öğe", "Əvvəlki element")}
        onClick={() => move(-1)}
      >
        <Arrow direction="left" />
      </button>
      <button
        aria-label={
          playing ? t("Duraklat", "Fasilə ver") : t("Sesli oku", "Səsli oxu")
        }
        onClick={() => {
          if (playing) {
            speech.pause();
            set(false);
          } else if (speech.paused && speech.speaking) {
            speech.resume();
            set(true);
          } else if (current.current?.isConnected) speak(current.current);
          else move(1);
        }}
      >
        <Playback playing={playing} />
      </button>
      <button
        aria-label={t("Sonraki öğe", "Növbəti element")}
        onClick={() => move(1)}
      >
        <Arrow direction="right" />
      </button>
      <button
        aria-label={t("Okumayı durdur", "Oxumağı dayandır")}
        onClick={stop}
      >
        <Close />
      </button>
    </div>
  );
}
