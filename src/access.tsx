import {speechAudio} from "./api"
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
  return p?.gpt_reader ? (
    <Reader key={user!.id + lang} />
  ) : null;
}

const items =
  'a[href],button,input:not([type=hidden]),textarea,select,summary,h1,h2,h3,h4,p,li,article,legend,td,th,[role=alert],[role=status],[role=button],[tabindex="0"],.bp-answer,.ls-hint,img[alt],label';
function Reader() {
  const t = useText(),
    { pathname } = useLocation();
  const [playing, set] = useState(false),
    [problem, warn] = useState("");
  const current = useRef<HTMLElement | null>(null);
  const context=useRef<AudioContext|null>(null)
  const job=useRef<AbortController|null>(null)
  const source=useRef<AudioBufferSourceNode|null>(null)
  const timer=useRef<number>(0)
  const sequence = useRef(0);
  function stop() {
    sequence.current++;
    clearTimeout(timer.current)
    job.current?.abort()
    source.current?.stop()
    source.current=null
    warn("")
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
        : el instanceof HTMLImageElement ? el.alt : el.innerText) ||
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
    const words = el.closest(".account-mail,.account-name,.prefs form p,.prefs form h3,.auth code,[data-private]")
      ? t("Hesap bilgisi","Hesab məlumatı") : text(el).replace(/\S+@\S+\.\S+/g,t("E-posta","E-poçt"));
    if (!words) return;
    stop();
    current.current = el;
    el.classList.add("reader-target");
    const ctx=context.current??=new AudioContext()
    void ctx.resume().catch(()=>{})
    const n=sequence.current,request=new AbortController()
    job.current=request
    const chunks=words.match(/.{1,360}(?:\s|$)|.{1,360}/gu)||[]
    async function next(){
      if(n!==sequence.current)return
      const chunk=chunks.shift()
      if(!chunk){source.current=null;set(false);return}
      warn(t("GPT ses hazırlıyor…","GPT səs hazırlayır…"))
      try{
        const buffer=await speechAudio(ctx,chunk,request.signal)
        if(n!==sequence.current)return
        const node=ctx.createBufferSource()
        source.current=node;node.buffer=buffer;node.connect(ctx.destination)
        node.onended=()=>void next()
        node.start()
        warn("");set(ctx.state==="running")
      }catch{
        if(n===sequence.current){set(false);warn(t("GPT sesi alınamadı. Tekrar dene.","GPT səsi alınmadı. Yenidən cəhd et."))}
      }
    }
    timer.current=window.setTimeout(()=>void next(),250)
  }
  function move(dir: number) {
    if(document.querySelector(".live-page"))return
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
    let last: HTMLElement | null=null, at=0
    function target(e:Event){
      if(!(e.target instanceof Element)||e.target.closest('.read-tools,.live-page,video,audio,[inert]'))return null
      const el=e.target.closest<HTMLElement>('button,a[href],input,textarea,select,summary,[role=button],label')||
        e.target.closest<HTMLElement>(items)||e.target.closest<HTMLElement>('span,small,div')
      return el instanceof HTMLLabelElement && el.control ? el.control : el
    }
    function second(el:HTMLElement){
      return el===last&&el===current.current&&performance.now()-at<600
    }
    function down(e:MouseEvent){
      if(e.button!==0)return
      const el=target(e)
      if(!el||second(el))return
      e.stopImmediatePropagation()
      if(e.type==='mousedown'||(e instanceof PointerEvent&&e.pointerType==='mouse'))e.preventDefault()
    }
    function click(e:MouseEvent){
      if(e.detail===0 && !(e instanceof PointerEvent && e.pointerType))return
      const el=target(e)
      if(!el)return
      if(second(el)){
        last=null
        stop()
        return
      }
      e.preventDefault()
      e.stopImmediatePropagation()
      last=el
      at=performance.now()
      speak(el)
    }
    function read(e: Event) {
      const el=target(e)
      if(el&&el!==current.current)speak(el)
    }
    function key(e: KeyboardEvent) {
      if(document.querySelector(".live-page"))return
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
    function silence(){stop()}
    window.addEventListener('live-open',silence)
    document.addEventListener("touchstart", touchStart, { passive: true });
    document.addEventListener("touchend", touchEnd, { passive: true });
    document.addEventListener("focusin", read);
    document.addEventListener("pointerdown",down,true)
    document.addEventListener("mousedown",down,true)
    document.addEventListener("click",click,true)
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("touchstart", touchStart);
      document.removeEventListener("touchend", touchEnd);
      document.removeEventListener("focusin", read);
      document.removeEventListener("pointerdown",down,true)
      document.removeEventListener("mousedown",down,true)
      document.removeEventListener("click",click,true)
      document.removeEventListener("keydown", key);
      window.removeEventListener('live-open',silence)
      stop()
      void context.current?.close()
      context.current=null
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
            void context.current?.suspend();
            set(false);
          } else if (source.current && context.current) {
            void context.current.resume();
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
