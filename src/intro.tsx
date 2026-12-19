// "Beyza" yazısının giriş animasyonu (kullanıcının soru.ai projesindeki beyza-intro bileşeninden uyarlandı).
// Harfler tek tek yazılır; "y" ve "z" kıvılcıma dönüşüp yükselir, sonra ekranın altına düşer ve altta ışık
// yayar. B, e, a bulanıklaşıp kaybolur, yerine durağan Beyza yazısı ve başlık gelir. Sayfa başına bir kez oynar;
// prefers-reduced-motion açıksa hiç oynamaz.
import {useEffect, useId, useRef, useState} from 'react'
import {Wordmark} from './landing'

type Segment = [number, number] | [number, number, number, number, number, number]

// Her harf ve kıvılcımı 12 saat yönünde kübik bölümden oluşur; düz bölümler kalkışta bükülebilsin diye
// uç noktalarını kontrol noktası olarak kullanır.
function outline(segments: Segment[]) {
  const points: number[] = []
  for (const segment of segments) {
    if (points.length && segment.length === 2) points.push(...points.slice(-2), ...segment)
    points.push(...segment)
  }
  return points
}

const y = outline([
  [2, 55], [25, 55], [61, 160], [97, 55], [119, 55], [67, 191],
  [59, 213, 53, 226, 39, 233], [31, 237, 18, 239, 6, 235],
  [6, 217], [25, 221, 34, 218, 42, 200], [50, 182], [26, 118], [2, 55],
])
const z = outline([
  [229, 55], [229, 70], [156, 168], [229, 168], [229, 186], [182, 186],
  [131, 186], [131, 171], [204, 73], [133, 73], [133, 55], [181, 55], [229, 55],
])

function sparkle(center: number, radius: number) {
  const points = [-.2, -.86]
  for (let turn = 0; turn < 4; turn++) {
    for (let [x, y] of [
      [-.125, -1.047], [.125, -1.047], [.2, -.86],
      [.31, -.6], [.32, -.47], [.39, -.39],
      [.47, -.32], [.6, -.31], [.86, -.2],
    ]) {
      for (let i = 0; i < turn; i++) [x, y] = [-y, x]
      points.push(x, y)
    }
  }
  return points.map(value => center + radius * value)
}

const small = sparkle(60, 51.5)
const large = sparkle(150, 81.5)

function morph(from: number[], to: number[], progress: number) {
  const [x, y, ...curves] = from.map((value, i) => value + (to[i] - value) * progress)
  return `M${x} ${y} C${curves.join(' ')}Z`
}

const typing = 300, hold = 1000, lift = 470, drop = 620, liftPower = 2.5, dropPower = 3, perspective = 640
let played = false

export function BeyzaIntro({title}: {title: string}) {
  const id = useId()
  const [run] = useState(() => !played && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [typed, setTyped] = useState(0)
  const [phase, setPhase] = useState<'intro' | 'reveal' | 'done'>(run ? 'intro' : 'done')
  const [impact, setImpact] = useState<number | null>(null)
  const mark = useRef<SVGSVGElement>(null), first = useRef<SVGPathElement>(null), second = useRef<SVGPathElement>(null)
  const blur = useRef<SVGFEGaussianBlurElement>(null), word = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!run) return
    played = true
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const svg = mark.current!, left = first.current!, right = second.current!, filter = blur.current!, text = word.current!
    let frame: number, start: number | undefined, launch: number | undefined, count = 0
    let origin = 0, centerX = 0, rise = 0, size = 0, hit = false, revealing = false

    function measureFlight() {
      const slot = svg.parentElement!.getBoundingClientRect()
      size = slot.width; centerX = slot.left + size / 2; origin = slot.top + size / 2
      rise = Math.min(size * 2.5, window.innerHeight * .15)
      svg.style.position = 'fixed'
      svg.style.inset = `${slot.top}px auto auto ${slot.left}px`
    }

    function draw(now: number) {
      start ??= now
      if (motion.matches) { window.removeEventListener('resize', measureFlight); setPhase('done'); return }
      const letters = Math.min(5, Math.floor((now - start) / (typing / 5)))
      if (count !== letters) { count = letters; setTyped(count); if (count === 5) launch = now + hold }
      if (launch !== undefined && now >= launch) {
        if (!size) { measureFlight(); window.addEventListener('resize', measureFlight) }
        const t = now - launch
        const up = Math.min(1, t / lift), down = Math.max(0, (t - lift) / drop)
        const distance = window.innerHeight - origin + rise
        const offset = -rise * (1 - (1 - up) ** liftPower) + distance * down ** dropPower
        const flight = Math.min(1, t / (lift + drop))
        const depth = .68 * (1 - (1 - flight) ** 2)
        const radius = size / (2 * (1 - depth))
        if (!revealing && t >= lift) { revealing = true; setPhase('reveal') }
        if (!hit && down > 0 && origin + offset + radius >= window.innerHeight) { hit = true; setImpact(centerX) }
        if (down >= 1 && origin + offset - radius * 1.3 >= window.innerHeight) {
          window.removeEventListener('resize', measureFlight); setPhase('done'); return
        }
        const shape = up * up * (3 - 2 * up)
        left.setAttribute('d', morph(y, small, shape))
        right.setAttribute('d', morph(z, large, shape))
        svg.style.transform = `translateY(${offset}px) perspective(${perspective}px) translateZ(${depth * perspective}px)`
        const speed = up < 1 ? liftPower * rise * (1 - up) ** (liftPower - 1) / lift : dropPower * distance * down ** (dropPower - 1) / drop
        filter.setAttribute('stdDeviation', `0 ${Math.min(10, speed * 420 / radius)}`)
        svg.style.setProperty('--warmth', String(shape * 100) + '%')
        const nudge = Math.min(1, t / 85) * Math.max(0, 1 - t / 455) ** 2
        text.style.setProperty('--nudge', `${nudge * .11}em`)
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', measureFlight) }
  }, [run])

  const cursor = <span className="bi-cursor" />
  return <div className="bi" data-revealing={phase !== 'intro'} data-run={run}>
    <p className="bp-mark bi-mark"><Wordmark /></p>
    <h2 className="bi-title">{title}</h2>
    {impact !== null && <span className="bi-glow" style={{left: impact}} aria-hidden="true" onAnimationEnd={() => setImpact(null)} />}
    {phase !== 'done' && <span className="bi-word" ref={word} aria-hidden="true">
      <span className="bi-before">
        {typed === 0 && cursor}
        <span style={{visibility: typed >= 1 ? 'visible' : 'hidden'}}>B</span>
        {typed === 1 && cursor}
        <span style={{visibility: typed >= 2 ? 'visible' : 'hidden'}}>e</span>
        {typed === 2 && cursor}
      </span>
      <span className="bi-pair">
        <svg ref={mark} viewBox="0 0 240 240">
          <defs>
            <linearGradient id={id + '-ink'} gradientUnits="userSpaceOnUse" x1="5" y1="50" x2="232" y2="190">
              <stop stopColor="var(--start)" />
              <stop offset=".5" stopColor="var(--middle)" />
              <stop offset="1" stopColor="var(--end)" />
            </linearGradient>
            <filter id={id + '-blur'} x="-25%" y="-50%" width="150%" height="200%">
              <feGaussianBlur ref={blur} stdDeviation="0 0" />
            </filter>
          </defs>
          <g fill={`url(#${id}-ink)`} filter={`url(#${id}-blur)`}>
            <path ref={first} visibility={typed >= 3 ? 'visible' : 'hidden'} d={morph(y, small, 0)} />
            <path ref={second} visibility={typed >= 4 ? 'visible' : 'hidden'} d={morph(z, large, 0)} />
          </g>
        </svg>
      </span>
      {typed === 3 && <span className="bi-halfway">{cursor}</span>}
      {typed === 4 && cursor}
      <span className="bi-after" style={{visibility: typed >= 5 ? 'visible' : 'hidden'}}>a</span>
    </span>}
  </div>
}
