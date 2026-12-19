// Dosyayı kişisel kaynak yapar: POST /api/upload (metin/OCR işi), iş hazır olunca POST /api/me/sources.
// Hem Kaynaklar sütunu hem sohbet kutusundaki "Dosya veya fotoğraf ekle" kullanır.
import {api} from './api'

export const ACCEPT = '.pdf,.png,.jpg,.jpeg,.txt,.md,application/pdf,image/png,image/jpeg,text/plain,text/markdown'
export type Source = {id: string, kind: 'note' | 'file' | 'web', title: string, url: string, created: number, size: number}

export function checkFile(f: File) {
  if (!/\.(pdf|png|jpe?g|txt|md)$/i.test(f.name)) return f.name + ': PDF, PNG, JPG, TXT ve MD dosyaları ekleyebilirsin.'
  if (f.size > 20 * 1024 * 1024) return f.name + ': Dosya başına sınır 20 MB.'
  return ''
}

export async function uploadSource(f: File): Promise<Source> {
  const problem = checkFile(f)
  if (problem) throw new Error(problem)
  const fd = new FormData(); fd.append('file', f, f.name)
  const {id} = await api('upload', fd)
  let job: any = {status: 'waiting'}
  for (let i = 0; i < 80 && (job.status === 'waiting' || job.status === 'working'); i++) {
    await new Promise(r => setTimeout(r, 1500))
    job = await api('upload/' + id)
  }
  if (job.status !== 'ready') throw new Error(job.status === 'error' ? 'Dosyadaki metin okunamadı.' : 'Dosya okuma çok uzun sürdü. Tekrar dene.')
  const s: Source = await api('me/sources', {kind: 'file', title: f.name.slice(0, 120), job: id})
  window.dispatchEvent(new CustomEvent('beyza-source-added', {detail: s}))
  return s
}
