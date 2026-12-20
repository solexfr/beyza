// Landing page ikonları (24×24, currentColor). Sosyal medya ikonları dolu çizilir.
const line = {fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const}

export function Search() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" {...line}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
}
export function Globe() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="28" height="28" {...line} strokeWidth={1.4}><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2c3 3 4 6.5 4 10s-1 7-4 10M12 2C9 5 8 8.5 8 12s1 7 4 10" /></svg>
}
export function Help() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="28" height="28" {...line} strokeWidth={1.4}><circle cx="12" cy="12" r="10" /><path d="M9.3 9a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.5-2.7 4" /><path d="M12 17.5h.01" strokeWidth={2.2} /></svg>
}
export function Chat() {
  return <svg aria-hidden="true" viewBox="0 0 48 48" width="44" height="44" {...line} strokeWidth={2}><path d="M4 6h22a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H13l-6 5v-5H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" /><path d="M31 15h13a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3v6l-6-6H22a2 2 0 0 1-2-2v-4" /></svg>
}
export function MathSigns() {
  return <svg aria-hidden="true" viewBox="0 0 48 48" width="44" height="44" {...line} strokeWidth={2}><path d="M11 4v14M4 11h14M30 11h14M5 30l12 12M17 30 5 42M30 36h14" /><circle cx="37" cy="30.5" r=".6" fill="currentColor" /><circle cx="37" cy="41.5" r=".6" fill="currentColor" /></svg>
}
export function Atom() {
  return <svg aria-hidden="true" viewBox="0 0 48 48" width="44" height="44" {...line} strokeWidth={2}><ellipse cx="24" cy="24" rx="20" ry="8" /><ellipse cx="24" cy="24" rx="20" ry="8" transform="rotate(60 24 24)" /><ellipse cx="24" cy="24" rx="20" ry="8" transform="rotate(120 24 24)" /><circle cx="24" cy="24" r="3" /></svg>
}
export function Flask() {
  return <svg aria-hidden="true" viewBox="0 0 48 48" width="44" height="44" {...line} strokeWidth={2}><path d="M17 3h14M19 3v4h10V3M20 7v12L7 40a4 4 0 0 0 3.5 6h27a4 4 0 0 0 3.5-6L28 19V7" /><path d="M12.5 33h23" /><circle cx="27" cy="39" r="2" /></svg>
}
export function YouTube() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor" /><path d="m10 9 5 3-5 3z" fill="#e6e6e6" /></svg>
}
export function Facebook() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21z" /></svg>
}
export function Instagram() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth={2}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r=".8" fill="currentColor" stroke="none" /></svg>
}
export function LinkedIn() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M4 9h3.3v11H4zM5.6 3.5a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8zM9.5 9h3.2v1.5h.1c.5-.9 1.6-1.8 3.3-1.8 3.5 0 4.1 2.3 4.1 5.3v6h-3.3v-5.3c0-1.3 0-2.9-1.8-2.9s-2.1 1.4-2.1 2.8V20H9.5z" /></svg>
}
export function XLogo() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><path fill="none" stroke="currentColor" strokeWidth={1.2} d="M3.5 3.5h5l12 17h-5zM20 3.5l-7 8M4 20.5l7.2-8" /></svg>
}
export function PanelRight() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="28" height="28" {...line} strokeWidth={1.5}><rect x="3" y="3.5" width="18" height="17" rx="3" /><path d="M15 4v16" /></svg>
}
export function Close() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" {...line}><path d="m18 6-12 12M6 6l12 12" /></svg>
}
export function PanelLeft() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" {...line} strokeWidth={1.6}><rect x="3" y="4.5" width="18" height="15" rx="3.5" /><path d="M7.5 9v6" /></svg>
}
export function Plus() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" {...line} strokeWidth={2}><path d="M12 5v14M5 12h14" /></svg>
}
export function Mic() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" {...line} strokeWidth={1.7}><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg>
}
export function Send() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" {...line} strokeWidth={2}><path d="M12 19V5M6 11l6-6 6 6" /></svg>
}
// Ana panel ikonları: 24'lük ızgara, 1.75 çizgi, yuvarlak uçlar (hepsi aynı ailede).
type P = {size?: number}
const ln = (size = 22) => ({'aria-hidden': true, viewBox: '0 0 24 24', width: size, height: size, ...line, strokeWidth: 1.75})
export function Sparkles({size = 24}: P) {
  return <svg {...ln(size)} fill="currentColor" stroke="none"><path d="m12 2 1.7 6.3L20 10l-6.3 1.7L12 18l-1.7-6.3L4 10l6.3-1.7z"/><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/></svg>
}
export function Slides({size = 24}: P) {
  return <svg {...ln(size)} strokeWidth={1.8}><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 8h10v8H7z"/></svg>
}
export function MapIcon({size = 24}: P) {
  return <svg {...ln(size)} strokeWidth={1.8}><rect x="2" y="9" width="6" height="6" rx="2"/><rect x="15" y="3" width="6" height="7" rx="2"/><rect x="15" y="14" width="6" height="7" rx="2"/><path d="M8 12h4M15 6h-3v12h3"/></svg>
}
export function Sliders({size = 24}: P) {
  return <svg {...ln(size)} strokeWidth={1.8}><path d="M2 6h11m4 0h5M15 3v6M2 12h4m4 0h12M8 9v6M2 18h10m4 0h6m-8-3v6"/></svg>
}
export function Bubble({size = 18}: P) {
  return <svg {...ln(size)}><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-4.2 3.6a.5.5 0 0 1-.8-.4z" /></svg>
}
export function Find({size = 18}: P) {
  return <svg {...ln(size)}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.3-4.3" /></svg>
}
export function Folder({size = 22}: P) {
  return <svg {...ln(size)}><path d="M3.5 7A1.5 1.5 0 0 1 5 5.5h4l2 2h8A1.5 1.5 0 0 1 20.5 9v8.5A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z" /></svg>
}
export function Chevron({size = 14}: P) {
  return <svg {...ln(size)}><path d="m6 9 6 6 6-6" /></svg>
}
export function ArrowUp({size = 16}: P) {
  return <svg {...ln(size)} strokeWidth={2.2}><path d="M12 19V5M6 11l6-6 6 6" /></svg>
}
export function Doc({size = 18}: P) {
  return <svg {...ln(size)}><path d="M14 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8z" /><path d="M14 3.5V8h4.5M9 13h6M9 16.5h4" /></svg>
}
export function Pencil({size = 18}: P) {
  return <svg {...ln(size)}><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" /><path d="m13.5 6.5 4 4" /></svg>
}
export function LinkIcon({size = 18}: P) {
  return <svg {...ln(size)}><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" /><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" /></svg>
}
export function Trash({size = 16}: P) {
  return <svg {...ln(size)}><path d="M4 7h16M9.5 7V5h5v2M6.5 7l1 12.5h9l1-12.5M10 11v5M14 11v5" /></svg>
}
export function Logout({size = 18}: P) {
  return <svg {...ln(size)}><path d="M14 4.5h4a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5h-4M10 16.5 5.5 12 10 7.5M5.5 12H15" /></svg>
}
export function Moon({size = 22}: P) {
  return <svg {...ln(size)}><path d="M20.9 13A8.5 8.5 0 0 1 11 3.1 8.6 8.6 0 1 0 20.9 13z" /></svg>
}
export function Sun({size = 22}: P) {
  return <svg {...ln(size)}><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
}
export function Quiz({size = 24}: P) {
  return <svg {...ln(size)} strokeWidth={1.8}><path d="M7 5q0-3 3-3h9q3 0 3 3v12H7zM2 7v14h15M12 7a2.5 2.5 0 1 1 4 2l-1.5 2m0 3h.1"/></svg>
}
export function Heart({size = 24}: P) {
  return <svg {...ln(size)} strokeWidth={1.8}><path d="M12 20 4.8 13a5 5 0 0 1 7.2-7 5 5 0 0 1 7.2 7z"/><path d="M7 12h3l1-2 2 4 1-2h3"/></svg>
}
export function Cards({size = 24}: P) {
  return <svg {...ln(size)} strokeWidth={1.8}><rect x="6" y="3" width="15" height="13" rx="3"/><path d="m2 10 1 9q.5 3 4 2l10-2M10 7h7m-7 4h4"/></svg>
}
export function Clip({size = 20}: P) {
  return <svg {...ln(size)}><path d="m20.5 11.5-8.3 8.3a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9" /></svg>
}
export function Slash({size = 20}: P) {
  return <svg {...ln(size)}><rect x="3.5" y="3.5" width="17" height="17" rx="3" /><path d="m14.5 8-5 8" /></svg>
}
export function Bell({size = 24}: P) {
  return <svg {...ln(size)}>
    <path d="M5.5 10a6.5 6.5 0 0 1 13 0c0 3.1.7 4.4 1.6 5.7a1.2 1.2 0 0 1-1 1.9H4.9a1.2 1.2 0 0 1-1-1.9c.9-1.3 1.6-2.6 1.6-5.7Z"/>
    <path d="M12 2v1.5m-2 17a2.6 2.6 0 0 0 4 0"/>
  </svg>
}

export function Mentors({size = 22}: P) {
  return <svg {...ln(size)}>
    <circle cx="9" cy="8" r="3.5"/>
    <path d="M2 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1M16 5a3.5 3.5 0 0 1 0 6.5M18 15a5 5 0 0 1 4 5"/>
  </svg>
}

export function Arrow({direction, size = 16}: P & {direction: 'left' | 'right'}) {
  return <svg {...ln(size)}><path transform={direction === 'left' ? 'rotate(180 12 12)' : undefined} d="M3 12h18m-7-7 7 7-7 7"/></svg>
}
export function Download({size = 16}: P) {
  return <svg {...ln(size)}><path d="M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>
}
export function Check({size = 16}: P) {
  return <svg {...ln(size)}><path d="m4 12 5 5L20 6"/></svg>
}
export function Clock({size = 16}: P) {
  return <svg {...ln(size)}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
}
export function Seek({forward = false, size = 21}: P & {forward?: boolean}) {
  return <svg {...ln(size)}><path transform={forward ? 'translate(24 0) scale(-1 1)' : undefined} d="M12 2 9 5l3 3M9 5h3a8 8 0 1 1-7.4 5"/><path strokeWidth="1.45" d="M10 11.5a2 2 0 0 1 4 .5c0 1.5-2 2.5-4 4.5h4"/></svg>
}
export function Repeat({size = 18}: P) {
  return <svg {...ln(size)}><path d="m16 2 3 3-3 3M19 5H7a4 4 0 0 0-4 4v2m5 11-3-3 3-3m-3 3h12a4 4 0 0 0 4-4v-2"/></svg>
}
export function Playback({playing, size = 20}: P & {playing:boolean}) {
  return <svg {...ln(size)} fill="currentColor">{playing ? <path d="M6 5h3v14H6zm9 0h3v14h-3z"/> : <path d="M7 4v16l13-8z"/>}</svg>
}
