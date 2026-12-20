import { useEffect, useState } from "react";
import { api, read, save } from "./api";
import { useSession } from "./session";

export type Lang = "Türkçe" | "Azərbaycanca";
export const langs: [Lang, string, string][] = [
  ["Türkçe", "Türkçe", "TR"],
  ["Azərbaycanca", "Azərbaycanca", "AZ"],
];
export function getLang(): Lang {
  return document.documentElement.lang.startsWith("az")
    ? "Azərbaycanca"
    : "Türkçe";
}
export const guestLanguage = (): Lang =>
  read("beyza-lang") === "Azərbaycanca" ? "Azərbaycanca" : "Türkçe";
export function useLang(): [Lang, (v: Lang) => Promise<void>] {
  const { user, set } = useSession();
  const [guest, update] = useState(guestLanguage);
  useEffect(() => {
    if (user) return;
    const sync = () => update(guestLanguage());
    window.addEventListener("storage", sync);
    window.addEventListener("beyza-lang", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("beyza-lang", sync);
    };
  }, [user]);
  const lang = user
    ? user.profile.language === "Azərbaycanca"
      ? "Azərbaycanca"
      : "Türkçe"
    : guest;
  return [
    lang,
    async (language) => {
      if (user)
        set(await api("me/settings", { rev: user.rev, language }, "PATCH"));
      else {
        if (!save("beyza-lang", language)) throw Error("Dil kaydedilemedi.");
        window.dispatchEvent(new Event("beyza-lang"));
      }
    },
  ];
}
export function useText() {
  const [lang] = useLang();
  return (tr: string, az: string) => (lang === "Azərbaycanca" ? az : tr);
}
