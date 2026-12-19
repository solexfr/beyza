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
export function Sparkles({size}: P) {
  return <svg {...ln(size)}><path d="M10 3.5l1.6 4.3a3 3 0 0 0 1.8 1.8L17.7 11l-4.3 1.6a3 3 0 0 0-1.8 1.8L10 18.7l-1.6-4.3a3 3 0 0 0-1.8-1.8L2.3 11l4.3-1.6a3 3 0 0 0 1.8-1.8z" /><path d="M18.5 2.8v3.4M16.8 4.5h3.4M19 16.5v2.8M17.6 17.9h2.8" /></svg>
}
export function Cap({size}: P) {
  return <svg {...ln(size)}><path d="M2.5 9 12 4.5 21.5 9 12 13.5z" /><path d="M6.5 11v4.6c0 1.6 2.5 3 5.5 3s5.5-1.4 5.5-3V11M21.5 9v5.5" /></svg>
}
export function Users({size}: P) {
  return <svg {...ln(size)}><circle cx="9" cy="8.5" r="3.5" /><path d="M2.8 19.5c.6-3.2 3.2-5.2 6.2-5.2s5.6 2 6.2 5.2" /><path d="M15.5 5.2a3.4 3.4 0 0 1 0 6.6M17.6 14.6c2 .7 3.3 2.4 3.6 4.9" /></svg>
}
export function Gear({size}: P) {
  return <svg {...ln(size)}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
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
export function Gauge({size = 20}: P) {
  return <svg {...ln(size)}><path d="M4.2 17.5a8.5 8.5 0 1 1 15.6 0" /><path d="m12 13 3.6-4.2" /><circle cx="12" cy="13.6" r="1.4" /><path d="M7 17.5h10" /></svg>
}
export function Heart({size = 20}: P) {
  return <svg {...ln(size)}><path d="M12 20s-7.5-4.4-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.6 12 20 12 20z" /><path d="M8.5 12h2l1-2 1.5 4 1-2h1.5" /></svg>
}
export function Book({size = 20}: P) {
  return <svg {...ln(size)}><path d="M12 6.5c-1.8-1.4-4.4-2-7.5-2v13c3.1 0 5.7.6 7.5 2 1.8-1.4 4.4-2 7.5-2v-13c-3.1 0-5.7.6-7.5 2z" /><path d="M12 6.5v13" /></svg>
}
export function Clip({size = 20}: P) {
  return <svg {...ln(size)}><path d="m20.5 11.5-8.3 8.3a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9" /></svg>
}
export function Slash({size = 20}: P) {
  return <svg {...ln(size)}><rect x="3.5" y="3.5" width="17" height="17" rx="3" /><path d="m14.5 8-5 8" /></svg>
}