import { useEffect, useState, type FormEvent } from "react";
import { Link, NavLink, Navigate, useParams } from "react-router-dom";
import { useUi } from "./locale";
import { AppShell } from "./dashboard";
import { api } from "./api";
import { useSession } from "./session";
import { useLang, useText, langs } from "./prefs";
import { Globe, Mentors, Sliders, Check, Help } from "./icons";
import "./settings.css";

type Run = (task: () => Promise<void>, message?: string) => Promise<void>;
function fields(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  const form = e.currentTarget;
  return {
    form,
    data: Object.fromEntries(new FormData(form)) as Record<string, string>,
  };
}
function Person() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="7" r="4" />
      <path d="M4 21v-2c0-7 16-7 16 0v2" />
    </svg>
  );
}
export function Settings() {
  const { user } = useSession();
  const { section = "account" } = useParams();
  if (!user)
    return (
      <Navigate to="/login" state={{ from: "/settings/" + section }} replace />
    );
  return (
    <AppShell>
      <SettingsHome key={user.id + section} section={section} />
    </AppShell>
  );
}
function SettingsHome({ section }: { section: string }) {
  const ui = useUi();
  const { user, set } = useSession(),
    [lang, language] = useLang(),
    t = useText();
  const [busy, lock] = useState(false),
    [error, fail] = useState(""),
    [status, say] = useState("");
  const tabs = [
    ["account", t("Hesap", "Hesab"), Person],
    ["accessibility", t("Erişilebilirlik", "Əlçatanlıq"), Sliders],
    ["family", t("Ebeveyn kontrolü", "Valideyn nəzarəti"), Mentors],
    ["community", t("Topluluk", "İcma"), Mentors],
    ["language", t("Dil", "Dil"), Globe],
  ] as const;
  const tab = tabs.find((v) => v[0] === section);
  if (!tab || !user) return <Navigate to="/settings/account" replace />;
  const p = user.profile;
  const run: Run = async (
    task,
    msg = t("Değişiklikler kaydedildi.", "Dəyişikliklər saxlanıldı."),
  ) => {
    if (busy) return;
    lock(true);
    fail("");
    say("");
    try {
      await task();
      say(msg);
    } catch (e) {
      fail((e as Error).message);
    } finally {
      lock(false);
    }
  };
  async function patch(change: object) {
    set(await api("me/settings", { rev: user!.rev, ...change }, "PATCH"));
  }
  const save = t("Kaydet", "Saxla"),
    cancel = t("Vazgeç", "Ləğv et");
  const buttons = (
    <div className="pref-actions">
      <button type="reset">{cancel}</button>
      <button className="pref-primary">{save}</button>
    </div>
  );
  const current = (
    <label>
      {t("Mevcut şifre", "Hazırkı parol")}
      <input
        autoComplete="current-password"
        name="old"
        type="password"
        required
        maxLength={128}
      />
    </label>
  );
  return (
    <div className="prefs">
      <nav aria-label={t("Ayarlar", "Ayarlar")}>
        <h1>Ayarlar</h1>
        {tabs.map(([key, label, Icon]) => (
          <NavLink
            key={key}
            to={"/settings/" + key}
            className={key === section ? "selected" : ""}
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
        <Link to="/settings/help">
          <Help />
          {t("Yardım", "Kömək")}
        </Link>
      </nav>
      <section className="pref-main">
        <div className="pref-inner">
          <h2>{tab[1]}</h2>
          {error && (
            <div className="pref-alert" role="alert">
              {ui(error)}{" "}
              <button
                onClick={() =>
                  run(async () => {
                    set(await api("me/profile"));
                  }, "")
                }
              >
                {t("Yenile", "Yenilə")}
              </button>
            </div>
          )}
          <div role="status">
            {busy ? t("İşleniyor…", "İcra olunur…") : status}
          </div>
          <fieldset disabled={busy}>
            {section === "account" && (
              <>
                <form
                  key={p.name}
                  onSubmit={(e) => {
                    const { data } = fields(e);
                    void run(() => patch({ name: data.name.trim() }));
                  }}
                >
                  <h3>{t("Profil bilgileri", "Profil məlumatları")}</h3>
                  <div className="pref-profile">
                    <span aria-hidden="true">{p.name?.[0]}</span>
                    <label>
                      {t("Görünen ad", "Görünən ad")}
                      <input
                        name="name"
                        required
                        pattern=".*\S.*"
                        defaultValue={p.name}
                        autoComplete="name"
                        maxLength={60}
                      />
                    </label>
                  </div>
                  {buttons}
                </form>
                <form
                  key={user.email}
                  onSubmit={(e) => {
                    const { data } = fields(e);
                    void run(async () =>
                      set(
                        await api("me/email", {
                          email: data.email,
                          password: data.old,
                        }),
                      ),
                    );
                  }}
                >
                  <h3>
                    {t("E-posta adresini değiştir", "E-poçt ünvanını dəyiş")}
                  </h3>
                  <p>
                    {t("Giriş adresin", "Giriş ünvanın")} · {user.email}
                  </p>
                  <div className="pref-pair">
                    <label>
                      {t("Yeni e-posta adresi", "Yeni e-poçt ünvanı")}
                      <input
                        type="email"
                        name="email"
                        autoComplete="email"
                        maxLength={200}
                        required
                      />
                    </label>
                    {current}
                  </div>
                  {buttons}
                </form>
                <form
                  onSubmit={(e) => {
                    const { form, data } = fields(e);
                    void run(async () => {
                      if (data.password !== data.confirm)
                        throw Error(
                          t("Şifreler eşleşmiyor.", "Parollar uyğun gəlmir."),
                        );
                      await api("auth/password", {
                        old: data.old,
                        password: data.password,
                      });
                      form.reset();
                    });
                  }}
                >
                  <h3>{t("Şifreyi değiştir", "Parolu dəyiş")}</h3>
                  <p>
                    {t(
                      "En az 8 karakter kullan. Diğer cihazlardaki oturumların kapanır.",
                      "Ən azı 8 simvol istifadə et. Digər cihazlardakı sessiyaların bağlanacaq.",
                    )}
                  </p>
                  {current}
                  <div className="pref-pair">
                    <label>
                      {t("Yeni şifre", "Yeni parol")}
                      <input
                        required
                        type="password"
                        minLength={8}
                        maxLength={128}
                        autoComplete="new-password"
                        name="password"
                      />
                    </label>
                    <label>
                      {t("Yeni şifreyi doğrula", "Yeni parolu təsdiqlə")}
                      <input
                        required
                        type="password"
                        minLength={8}
                        maxLength={128}
                        autoComplete="new-password"
                        name="confirm"
                      />
                    </label>
                  </div>
                  {buttons}
                </form>
              </>
            )}
            {section === "accessibility" && (
              <>
                <article>
                  <h3>{t("Yazı boyutu", "Şrift ölçüsü")}</h3>
                  <p>
                    {t(
                      "Tüm sayfalardaki metin ve kontrolleri büyüt.",
                      "Bütün səhifələrdə mətni və idarəetmə elementlərini böyüt.",
                    )}
                  </p>
                  <div className="pref-sizes">
                    {[100, 125, 150].map((size) => (
                      <button
                        key={size}
                        aria-pressed={(p.size || 100) === size}
                        onClick={() => run(() => patch({ size }))}
                      >
                        <span style={{ fontSize: size / 5 }}>Aa</span>
                        {size}%
                      </button>
                    ))}
                  </div>
                </article>
                {(
                  [
                    [
                      "focus",
                      t("Odak modu", "Fokus rejimi"),
                      t(
                        "Hareketi azaltır. Sohbet geçmişi ve kaynaklar sen açana kadar kapalı kalır.",
                        "Hərəkəti azaldır. Söhbət tarixçəsi və mənbələr sən açana qədər bağlı qalır.",
                      ),
                    ],
                    [
                      "gpt_reader",
                      t("Sesli ekran okuyucu", "Səsli ekran oxuyucusu"),
                      t(
                        "Bir kez dokunarak öğeyi seç ve dinle. Çift dokunarak aç. Alt + ok tuşlarıyla gez, Esc ile durdur.",
                        "Bir dəfə toxunaraq elementi seç və dinlə. İki dəfə toxunaraq aç. Alt + ox düymələri ilə keç, Esc ilə dayandır.",
                      ),
                    ],
                  ] as const
                ).map(([key, label, hint]) => (
                  <article key={key} className="pref-toggle">
                    <div>
                      <h3>{label}</h3>
                      <p>{hint}</p>
                      {key === "gpt_reader" && (
                        <p>
                          {t("Açtığında okunacak metin OpenAI’ye gönderilir. GPT yapay bir ses üretir. Parolalar ve PIN okunmaz.","Aktivləşdirdikdə oxunacaq mətn OpenAI-yə göndərilir. GPT süni səs yaradır. Parollar və PIN oxunmur.")}
                        </p>
                      )}
                    </div>
                    <button
                      role="switch"
                      aria-label={label}
                      aria-checked={!!p[key]}
                      onClick={() => run(() => patch({ [key]: !p[key] }))}
                    >
                      <span />
                    </button>
                  </article>
                ))}
                <button
                  onClick={() =>
                    run(() => patch({ focus: false, size: 100, gpt_reader: false }))
                  }
                >
                  {t("Varsayılanlara dön", "İlkin ayarlara qayıt")}
                </button>
              </>
            )}
            {section === "community" && <>
              <article><h3>{t("Mentor davetleri","Mentor dəvətləri")}</h3>
                <label><input type="checkbox" checked={!!p.invites} onChange={e=>{const invites=e.target.checked;void run(()=>patch({invites}))}}/>
                {t("Mentorluk davetlerine izin ver","Mentor dəvətlərinə icazə ver")}</label>
                <p>{t("Kapatırsan etkin davetler ve talepler geri çekilir.","Söndürsən aktiv dəvət və sorğular geri götürülür.")}</p>
                <Link to="/community/offers">{t("Talepler ve davetler","Sorğular və dəvətlər")}</Link>
              </article>
              {["teacher","expert"].includes(user.role)&&<form key={user.rev} onSubmit={e=>{
                e.preventDefault()
                const v=new FormData(e.currentTarget)
                void run(async()=>set(await api("me/profile",{...p,rev:user.rev,specialty:v.get("specialty"),available:v.has("available"),welcome:v.has("welcome"),share:v.has("share")},"PATCH")))
              }}>
                <h3>Kanal ayarları</h3>
                <label>Uzmanlık<input name="specialty" maxLength={70} defaultValue={p.specialty}/></label>
                <label><input type="checkbox" name="available" defaultChecked={p.available}/>Taleplere açığım</label>
                {user.role==="teacher"&&<>
                  <label><input type="checkbox" name="welcome" defaultChecked={p.welcome}/>Yeni üyelere bir kez otomatik davet gönder</label>
                  <label><input type="checkbox" name="share" defaultChecked={p.share}/>Onaylı kurumsal iletişim kartımı daveti kabul eden doğrulanmış yetişkinlere göster</label>
                  <p>Kopyalanmış bilgiler geri alınamaz. Çocuklar ve yaşı doğrulanmamış kişiler yalnızca denetimli kanalı kullanır.</p>
                </>}
                {buttons}
              </form>}
            </>}
            {section === "language" && (
              <article>
                <h3>
                  {t("Arayüz ve asistan dili", "İnterfeys və asistent dili")}
                </h3>
                <p>
                  {t(
                    "Üst menüden de değiştirebilirsin. Ders içerikleri özgün dilinde kalır.",
                    "Yuxarı menyudan da dəyişə bilərsən. Dərs məzmunu öz dilində qalır.",
                  )}
                </p>
                {langs.map(([key, name, code]) => (
                  <button
                    className="pref-language"
                    key={key}
                    aria-pressed={lang === key}
                    onClick={() => run(() => language(key), "")}
                  >
                    <span>{code}</span>
                    {name}
                    {lang === key && <Check />}
                  </button>
                ))}
              </article>
            )}
            {section === "family" && <Family run={run} />}
          </fieldset>
        </div>
      </section>
    </div>
  );
}

type FamilyLink = {
  id: string;
  email: string;
  locked: number;
  topics: string[];
};
type FamilyData = {
  role: "student" | "teacher" | "parent";
  links: FamilyLink[];
};
function Family({ run }: { run: Run }) {
  const t = useText();
  const [info, load] = useState<FamilyData>(),
    [error, fail] = useState(""),
    [version, retry] = useState(0);
  useEffect(() => {
    let active = true;
    fail("");
    api("school/family")
      .then((v) => {
        if (active) load(v);
      })
      .catch((e) => {
        if (active) fail(e.message);
      });
    return () => {
      active = false;
    };
  }, [version]);
  function refresh() {
    load(undefined);
    retry((n) => n + 1);
  }
  if (error)
    return (
      <p role="alert">
        {error}{" "}
        <button onClick={refresh}>{t("Tekrar dene", "Yenidən cəhd et")}</button>
      </p>
    );
  if (!info) return <p>{t("Yükleniyor…", "Yüklənir…")}</p>;
  const parent = info.role === "parent";
  if (info.role === "teacher")
    return (
      <article>
        {t(
          "Bu ayar öğrenci ve ebeveyn hesapları içindir.",
          "Bu ayar şagird və valideyn hesabları üçündür.",
        )}
      </article>
    );
  return (
    <>
      <article>
        <h3>
          {parent
            ? t("Bağlı öğrenciler", "Bağlı şagirdlər")
            : t("Ebeveyn hesabı", "Valideyn hesabı")}
        </h3>
        <p>
          {parent
            ? t(
                "Öğrenci kendi ayarlarından e-posta adresine istek gönderir. Bilgi türlerini seçip bir PIN belirleyerek onayla.",
                "Şagird öz ayarlarından e-poçt ünvanına sorğu göndərir. Məlumat növlərini seç və PIN təyin edərək təsdiqlə.",
              )
            : t(
                "Ebeveynin kendi hesabında isteği onaylar ve PIN belirler. Bağlantıyı kaldırmak için bu PIN gerekir.",
                "Valideyn öz hesabında sorğunu təsdiqləyir və PIN təyin edir. Bağlantını silmək üçün həmin PIN tələb olunur.",
              )}
        </p>
        <p>
          {t(
            "Özel öğretmen notları ve asistan sohbetleri paylaşılmaz.",
            "Müəllimin şəxsi qeydləri və asistentlə söhbətlər paylaşılmır.",
          )}
        </p>
        {parent && !info.links.length && (
          <p>
            {t("Henüz bağlantı isteği yok.", "Hələ bağlantı sorğusu yoxdur.")}
          </p>
        )}
      </article>
      {!parent && !info.links.length && (
        <form
          onSubmit={(e) => {
            const { data } = fields(e);
            void run(
              async () => {
                await api("school/links", {
                  email: data.email,
                  expected: "parent",
                });
                refresh();
              },
              t("İstek gönderildi.", "Sorğu göndərildi."),
            );
          }}
        >
          <label>
            {t("Ebeveynin e-posta adresi", "Valideynin e-poçt ünvanı")}
            <input type="email" required name="email" maxLength={200} />
          </label>
          <div className="pref-actions">
            <button className="pref-primary">
              {t("Bağlantı isteği gönder", "Bağlantı sorğusu göndər")}
            </button>
          </div>
        </form>
      )}
      {info.links.map((link) => (
        <FamilyCard key={link.id} {...{ link, parent, refresh, run }} />
      ))}
    </>
  );
}
function FamilyCard({
  link,
  parent,
  run,
  refresh,
}: {
  link: FamilyLink;
  parent: boolean;
  run: Run;
  refresh: () => void;
}) {
  const t = useText();
  const [mode, change] = useState<"edit" | "remove" | "reset">("edit");
  const editing = mode === "edit",
    locked = !!link.locked;
  const creating = mode === "reset" || (!locked && editing);
  const options = [
    ["grades", t("Notlar ve sonuçlar", "Qiymətlər və nəticələr")],
    ["attendance", t("Devam durumu", "Davamiyyət")],
    ["tasks", t("Ödevler ve sınavlar", "Ev tapşırıqları və imtahanlar")],
    ["analysis", t("Performans analizi", "Performans təhlili")],
  ];
  const remove = locked
    ? t("Bağlantıyı kaldır", "Bağlantını sil")
    : parent
      ? t("Reddet", "Rədd et")
      : t("İsteği iptal et", "Sorğunu ləğv et");
  return (
    <form
      key={mode}
      onSubmit={(e) => {
        const { data, form } = fields(e);
        const topics = new FormData(form).getAll("topic");
        void run(async () => {
          if (creating && data.pin !== data.repeat)
            throw Error(
              t("PIN kodları eşleşmiyor.", "PIN kodları uyğun gəlmir."),
            );
          if (editing && !topics.length)
            throw Error(
              t("En az bir bilgi türü seç.", "Ən azı bir məlumat növü seç."),
            );
          await api("school/family", {
            peer: link.id,
            action: editing ? (locked ? "update" : "accept") : mode,
            pin: data.pin,
            password: data.password,
            topics,
          });
          refresh();
        });
      }}
    >
      <h3>{link.email}</h3>
      <p>
        {locked
          ? t("PIN ile korunuyor", "PIN ilə qorunur")
          : t("Onay bekleniyor", "Təsdiq gözlənilir")}
      </p>
      {editing && (parent || locked) && (
        <>
          <p>
            {t(
              "Okul takibinde gösterilecek bilgiler",
              "Məktəb panelində göstəriləcək məlumatlar",
            )}
          </p>
          {options.map(([key, label]) => (
            <label className="pref-check" key={key}>
              <input
                disabled={!parent}
                type="checkbox"
                name="topic"
                defaultChecked={link.topics.includes(key)}
                value={key}
              />
              {label}
            </label>
          ))}
          {parent && (
            <p>
              {t(
                "Seçili kayıtlar için bildirim alırsın. Analizi okul takibinden açabilirsin.",
                "Seçilmiş qeydlər üçün bildiriş alacaqsan. Təhlili məktəb panelindən aça bilərsən.",
              )}
            </p>
          )}
          {locked && (
            <Link to="/school">
              {t("Okul takibine git", "Məktəb panelinə keç")}
            </Link>
          )}
        </>
      )}
      {mode === "remove" && (
        <p>
          {t(
            "Öğrenci bilgilerine erişim sonlanacak.",
            "Şagird məlumatlarına giriş dayandırılacaq.",
          )}
        </p>
      )}
      {mode === "reset" && (
        <label>
          {t("Ebeveyn hesabının şifresi", "Valideyn hesabının parolu")}
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
          />
        </label>
      )}
      {(editing ? parent : mode === "reset" || locked) && (
        <div className="pref-pair">
          <label>
            {creating
              ? t("Yeni PIN (6 rakam)", "Yeni PIN (6 rəqəm)")
              : t("Ebeveyn PIN’i", "Valideyn PIN-i")}
            <input
              name="pin"
              type="password"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              autoComplete="off"
              required
            />
          </label>
          {creating && (
            <label>
              {t("PIN’i doğrula", "PIN-i təsdiqlə")}
              <input
                type="password"
                name="repeat"
                inputMode="numeric"
                maxLength={6}
                pattern="[0-9]{6}"
                required
                autoComplete="off"
              />
            </label>
          )}
        </div>
      )}
      <div className="pref-actions">
        {editing ? (
          <>
            <button type="button" onClick={() => change("remove")}>
              {remove}
            </button>
            {parent && locked && (
              <button type="button" onClick={() => change("reset")}>
                {t("PIN’i yenile", "PIN-i yenilə")}
              </button>
            )}
          </>
        ) : (
          <button type="button" onClick={() => change("edit")}>
            {t("Vazgeç", "Ləğv et")}
          </button>
        )}
        {(!editing || parent) && (
          <button className="pref-primary">
            {mode === "remove"
              ? remove
              : !locked
                ? t("Onayla", "Təsdiqlə")
                : t("Kaydet", "Saxla")}
          </button>
        )}
      </div>
    </form>
  );
}
