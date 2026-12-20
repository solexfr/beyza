// API istemcisi. Eski arayüzdeki davranış korunur (UI_FUNKSIONALLIQ.md 0.1).
export type Account = {id: string, profile: Record<string, any>, role: string, email: string, rev: number, adult: boolean}

let epoch = 0, owner = ''
export function account(next: string) { if (next !== owner) { epoch++; owner = next } }

export class Problem extends Error { constructor(message: string, public status = 0) { super(message) } }

export function reportUsage(res:Response,inline=false){
  const cost=Number(res.headers.get('X-Credits-Used'))
  if(cost>0 || res.status===402)window.dispatchEvent(new Event('credits-change'))
  if(cost>0 && !inline)window.dispatchEvent(new CustomEvent('credits-used',{detail:cost}))
}

export async function api(path: string, body?: unknown, method = body === undefined ? 'GET' : 'POST'): Promise<any> {
  const ticket = epoch
  let res: Response
  try {
    res = await fetch('/api/' + path, {
      method,
      headers: {'X-Beyza': '1', 'X-Account': owner, ...(body instanceof FormData ? {} : {'Content-Type': 'application/json'})},
      body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(36000),
      cache: 'no-store',
    })
  } catch { throw new Problem('Bağlantı kesildi. İşlem doğrulanmadı. Bağlantını kontrol edip tekrar dene.') }
  if (ticket !== epoch) throw new Problem('Hesap değişti.')
  const inlineCost=['pencil/ask','pencil/analyze','voice/live'].includes(path)
  reportUsage(res,path==='chat/turns'||path==='chat/quiz-review'||inlineCost)
  const data = await res.json().catch(() => { throw new Problem('Yanıt okunamadı. Tekrar dene.', res.status) })
  if (!res.ok) {
    if (res.status === 401 && owner && !path.startsWith('auth/')) window.dispatchEvent(new Event('expired'))
    const wait = res.status === 429 && res.headers.get('retry-after') ? ' ' + res.headers.get('retry-after') + ' sn sonra tekrar dene.' : ''
    throw new Problem((data?.message || 'İşlem tamamlanamadı. Tekrar dene.') + wait, res.status)
  }
  if(inlineCost)data.credits=Number(res.headers.get('X-Credits-Used'))
  return data
}

export function read(k: string) { try { return localStorage.getItem(k) } catch { return null } }
export function save(k: string, v?: string) { try { if (v === undefined) localStorage.removeItem(k); else localStorage.setItem(k, v); return true } catch { return false } }

// Akış: POST /api/<path>, yanıt NDJSON. Her {"t":"d","v":...} parçası onDelta'ya gider; {"t":"end","turn"} döner.
export async function stream(path: string, body: unknown, onDelta: (text: string) => void, onStart?: (ev: any) => void, onWidget?: (kind:'quiz'|'flashcards') => void): Promise<any> {
  const ticket = epoch
  let res: Response
  try {
    res = await fetch('/api/' + path, {method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(90000),
      headers: {'X-Beyza': '1', 'X-Account': owner, 'Content-Type': 'application/json'}, body: JSON.stringify(body)})
  } catch { throw new Problem('Bağlantı kesildi. İşlem doğrulanmadı. Bağlantını kontrol edip tekrar dene.') }
  if (ticket !== epoch) throw new Problem('Hesap değişti.')
  if(res.status===402)reportUsage(res)
  if (!res.ok || !res.body) {
    const data = await res.json().catch(() => null)
    if (res.status === 401 && owner) window.dispatchEvent(new Event('expired'))
    const wait = res.status === 429 && res.headers.get('retry-after') ? ' ' + res.headers.get('retry-after') + ' sn sonra tekrar dene.' : ''
    throw new Problem((data?.message || 'İşlem tamamlanamadı. Tekrar dene.') + wait, res.status)
  }
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
  let buf = '', end: any = null
  try {
    for (;;) {
      const {value, done} = await reader.read()
      if (done) break
      if (ticket !== epoch) { reader.cancel().catch(() => {}); throw new Problem('Hesap değişti.') }
      buf += value
      let nl
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl); buf = buf.slice(nl + 1)
        if (!line.trim()) continue
        const ev = JSON.parse(line)
        if (ev.t === 'd') onDelta(ev.v)
        else if (ev.t === 'quiz' || ev.t === 'flashcards') onWidget?.(ev.t)
        else if (ev.t === 'start') onStart?.(ev)
        else if (ev.t === 'end') end = ev.turn
        else if (ev.t === 'err') throw new Problem(ev.message, ev.status)
      }
    }
  } catch (e) {
    if (e instanceof Problem) throw e
    throw new Problem('Bağlantı yanıt sırasında kesildi. Tekrar dene.')
  }
  if (!end) throw new Problem('Yanıt tamamlanmadı. Tekrar dene.')
  window.dispatchEvent(new Event('credits-change'))
  return end
}
export async function speechAudio(context: AudioContext, text:string, signal:AbortSignal, greeting=false) {
 const ticket=epoch
 const response=await fetch('/api/voice/speech',{
   method:'POST',headers:{'Content-Type':'application/json','X-Beyza':'1','X-Account':owner},
   body:JSON.stringify({text,greeting}),signal,cache:'no-store'
 })
 if(ticket===epoch)reportUsage(response)
 if(!response.ok)throw new Error((await response.json()).message || 'Ses oluşturulamadı.')
 const audio=await context.decodeAudioData(await response.arrayBuffer())
 if(ticket!==epoch || signal.aborted)throw new Error('İstek iptal edildi.')
 return audio
}
