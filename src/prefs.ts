// Beyza'nın yanıt dili tercihi. Arayüz tr-TR kalır; bu seçim yalnız yapay zekânın açıklama dilini değiştirir
// (sunucuda Turn.language). Tarayıcıda saklanır ve açık tüm bileşenlere aynı anda bildirilir.
import {useEffect, useState} from 'react'
import {read, save} from './api'

export type Lang = 'Türkçe' | 'İngilizce' | 'Arapça'
export const langs: [Lang, string, string][] = [['Türkçe', 'Türkçe', 'TR'], ['İngilizce', 'English', 'EN'], ['Arapça', 'العربية', 'AR']]
const KEY = 'beyza-lang', EVENT = 'beyza-lang'

export function getLang(): Lang {
  const v = read(KEY)
  return langs.some(l => l[0] === v) ? v as Lang : 'Türkçe'
}

export function useLang(): [Lang, (v: Lang) => void] {
  const [lang, setLang] = useState(getLang)
  useEffect(() => {
    const sync = () => setLang(getLang())
    window.addEventListener(EVENT, sync); window.addEventListener('storage', sync)
    return () => { window.removeEventListener(EVENT, sync); window.removeEventListener('storage', sync) }
  }, [])
  return [lang, (v: Lang) => { save(KEY, v); window.dispatchEvent(new Event(EVENT)) }]
}
