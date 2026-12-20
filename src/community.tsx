import { useEffect, useState, useRef } from "react";
import {
  Link,
  NavLink,
  Navigate,
  useLocation,
  useParams,
} from "react-router-dom";
import { api } from "./api";
import { AppShell } from "./dashboard";
import { useSession } from "./session";
import {
  Close,
  Check,
  Mentors,
  Doc,
  Search,
  Clock,
  Globe,
  Arrow,
  Plus,
  Bell,
  Sliders,
} from "./icons";
import "./community.css";

type Material = {
  id: string;
  title: string;
  topic: string;
  lang: string;
  level: string;
  kind: string;
};
type Slot = { id: string; starts: number; resource: string };
type Mentor = {
  id: string;
  name: string;
  institution: string;
  specialty: string;
  lang: string;
  state: string;
  available: boolean;
  example: boolean;
  links: Material[];
  slots: Slot[];
};
type Post = {
  created?: number;
  resource?: string;
  reactions: { icon: string; n: number; mine: boolean }[];
  id: string;
  mine: boolean;
  teacher: boolean;
  alias?: string;
  parent: string;
  status: string;
  body: string;
};
type Channel = Mentor & {
  total: number;
  pinned?: string;
  viewers: { alias: string; mine: boolean; online: boolean }[];
  muted: boolean;
  posts: Post[];
  members: { owner: string; alias: string }[];
  offer?: { state: string };
};
type Offer = {
  id: string;
  channel: string;
  state: string;
  alias: string;
  sender: boolean;
  unread: number;
  expires: number;
  mentor: string;
};
type Run = (
  path: string,
  body?: object,
  success?: string,
  method?: string,
) => Promise<boolean>;
const statuses: Record<string, string> = {
  asked: "Talep bekliyor",
  offered: "Davet gönderildi",
  accepted: "Kabul edildi",
  withdrawn: "Geri çekildi",
  expired: "Süresi doldu",
  rejected: "Reddedildi",
  pending: "İncelemede",
  approved: "Onaylandı",
  published: "Yayında",
  hidden: "Gizlendi",
  changes: "Düzeltme istendi",
  suspended: "Askıya alındı",
  waiting: "Yanıt bekleniyor",
  confirmed: "Randevu onaylandı",
  cancelled: "İptal edildi",
  answered: "Yanıtlandı",
  declined: "Uygun değil",
  closed: "İncelendi",
  draft: "Taslak",
};
const date = (ts: number) =>
  new Date(ts * 1000).toLocaleString("tr-TR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
const format = (k: string) =>
  k === "Ses" ? "Sesli" : k === "Video" ? "Video" : "Yazılı";
const encode = encodeURIComponent;
const values = (f: HTMLFormElement) =>
  Object.fromEntries(new FormData(f)) as Record<string, string>;

export function Community() {
  const { user } = useSession(),
    loc = useLocation();
  if (!user)
    return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  return (
    <AppShell>
      <Hub key={user.id + loc.pathname} />
    </AppShell>
  );
}
function Hub() {
  const { user } = useSession(),
    { channel } = useParams();
  const loc = useLocation();
  const me = user!,
    role = me.role;
  const page = channel
    ? "channel"
    : loc.pathname.split("/").filter(Boolean).at(-1) || "community";
  const inbox = page === "inbox";
  const tab = inbox ? "offers" : page === "mentors" ? "community" : page;
  const [data, set] = useState<any>(),
    [failed, error] = useState(""),
    [busy, lock] = useState(false),
    [message, say] = useState("");
  const [refresh, reload] = useState(0);
  const paths: Record<string, string> = {
    channel: "channels/" + encode(channel || ""),
    community: "mentors",
    joined: "mentors",
    offers: "inbox",
    support: "support",
    review: "review",
    studio: "studio",
  };
  const url = paths[tab];
  useEffect(() => {
    if (!channel) return;
    const t = setInterval(() => {
      if (!document.hidden && !busy) reload((i) => i + 1);
    }, 5000);
    return () => clearInterval(t);
  }, [channel, busy]);
  useEffect(() => {
    if (message && channel) {
      const t = setTimeout(() => say(""), 3000);
      return () => clearTimeout(t);
    }
  }, [message, channel]);
  useEffect(() => {
    let active = true;
    if (!url) return;
    api(url).then(
      (x) => {
        if (active) set(x);
      },
      (e) => {
        if (active) {
          error(e.message);
          set(undefined);
        }
      },
    );
    return () => {
      active = false;
    };
  }, [url, refresh]);
  useEffect(() => {
    function update() {
      say("");
      reload((i) => i + 1);
    }
    window.addEventListener("community-refresh", update);
    window.addEventListener("focus", update);
    return () => {
      window.removeEventListener("community-refresh", update);
      window.removeEventListener("focus", update);
    };
  }, []);
  const run: Run = async (
    path,
    body = {},
    success = "İşlem tamamlandı.",
    method = "POST",
  ) => {
    if (busy) return false;
    error("");
    say("");
    lock(true);
    try {
      const res = await api(path, body, method);
      say(res?.contact ? "Onaylı iletişim · " + res.contact : success);
      reload((i) => i + 1);
      window.dispatchEvent(new Event("inbox-refresh"));
      return true;
    } catch (e) {
      error((e as Error).message);
      return false;
    } finally {
      lock(false);
    }
  };
  const menu = [
    ["community", "Mentorları keşfet", Mentors],
    ["joined", "Kanallarım", Check],
    ["offers", "Talepler ve davetler", Bell],
    ["support", "Rehberlik", Globe],
    ["review", role === "reviewer" ? "İnceleme" : "Başvurularım", Doc],
    ...(["teacher", "reviewer"].includes(role)
      ? [
          [
            "studio",
            role === "teacher" ? "Ders yayınla" : "Kaynak inceleme",
            Doc,
          ] as const,
        ]
      : []),
  ] as const;
  if (!url) return <Navigate to="/community" replace />;
  return (
    <div className={channel ? "cm cm-room" : "cm"}>
      <nav aria-label="Topluluk">
        <h2>Topluluk</h2>
        {menu.map(([id, name, Icon]) => (
          <NavLink
            key={id}
            end
            to={id === "community" ? "/community" : "/community/" + id}
            className={id === tab ? "selected" : ""}
          >
            <Icon size={18} />
            {name}
          </NavLink>
        ))}
        {role === "teacher" && (
          <Link to={"/community/channel/" + me.id}>
            <Sliders size={18} />
            Kanalımı yönet
          </Link>
        )}
        <Link to="/settings/community">
          <Sliders size={18} />
          Davet ayarları
        </Link>
      </nav>
      <div className="cm-scroll">
        <header>
          <h1>{channel ? "Kanal" : menu.find((x) => x[0] === tab)?.[1]}</h1>
          <button
            onClick={() => {
              error("");
              say("");
              reload((i) => i + 1);
            }}
            disabled={busy}
          >
            Yenile
          </button>
        </header>
        {failed && (
          <div role="alert">
            {failed}{" "}
            <button
              onClick={() => {
                error("");
                reload((i) => i + 1);
              }}
            >
              Tekrar dene
            </button>{" "}
            <Link to="/community">Mentorları keşfet</Link>
          </div>
        )}
        {(message || busy) && (
          <div role="status">
            {busy ? "İşleniyor…" : message}{" "}
            {!busy && <button onClick={() => say("")}>Kapat</button>}
          </div>
        )}
        {!data && !failed && <p>Yükleniyor…</p>}
        {data && (
          <fieldset disabled={busy}>
            {(tab === "community" || tab === "joined") && (
              <Directory rows={data} joined={tab === "joined"} run={run} />
            )}
            {tab === "channel" && <ChannelPage data={data} run={run} />}
            {tab === "offers" && <Offers data={data} run={run} all={inbox} />}
            {tab === "support" && <Support data={data} run={run} />}
            {tab === "review" && <Review data={data} run={run} />}
            {tab === "studio" && <Studio resources={data} run={run} />}
          </fieldset>
        )}
      </div>
    </div>
  );
}

function Directory({
  rows,
  joined,
  run,
}: {
  rows: Mentor[];
  joined: boolean;
  run: Run;
}) {
  const { user } = useSession();
  const [q, search] = useState(""),
    [filters, change] = useState<Record<string, string>>({});
  const list = rows.filter((m) =>
    joined
      ? m.state === "joined" || m.state === "blocked" || m.id === user!.id
      : m.state !== "blocked",
  );
  const choices: Record<string, string[]> = {
    Konu: list.flatMap((m) => [m.specialty, ...m.links.map((x) => x.topic)]),
    Seviye: list.flatMap((m) => m.links.map((x) => x.level)),
    Dil: list.flatMap((m) => [m.lang, ...m.links.map((x) => x.lang)]),
    Format: list.flatMap((m) => m.links.map((x) => format(x.kind))),
    Uygunluk: ["Uygun", "Müsait değil"],
  };
  const visible = list.filter((m) => {
    const f = filters;
    return (
      [
        m.name,
        m.specialty,
        m.institution,
        ...m.links.flatMap((x) => [x.title, x.topic]),
      ]
        .join(" ")
        .toLocaleLowerCase("tr")
        .includes(q.trim().toLocaleLowerCase("tr")) &&
      (!f.Uygunluk || m.available === (f.Uygunluk === "Uygun")) &&
      (m.links.length ? m.links : [null]).some(
        (x) =>
          (!f.Konu || f.Konu === m.specialty || x?.topic === f.Konu) &&
          (!f.Seviye || f.Seviye === x?.level) &&
          (!f.Dil || f.Dil === m.lang || f.Dil === x?.lang) &&
          (!f.Format || (!!x && f.Format === format(x.kind))),
      )
    );
  });
  const [compare, pick] = useState<string[]>([]);
  return (
    <>
      <div className="cm-filters">
        <label className="cm-search">
          <Search />
          <input
            placeholder="Mentor, kurum veya konu ara"
            aria-label="Mentor ara"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        {Object.entries(choices).map(([name, options]) => (
          <select
            key={name}
            aria-label={name}
            value={filters[name] || ""}
            onChange={(e) => change({ ...filters, [name]: e.target.value })}
          >
            <option value="">{name}</option>
            {[...new Set(options.filter(Boolean))].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        ))}
        <button
          onClick={() => {
            search("");
            change({});
            pick([]);
          }}
        >
          Temizle
        </button>
      </div>
      {compare.length > 0 && (
        <section className="cm-compare">
          <h2>Mentor karşılaştırması</h2>
          {list
            .filter((m) => compare.includes(m.id))
            .map((m) => (
              <div key={m.id} className="cm-row">
                <Link to={"/community/channel/" + m.id}>{m.name}</Link>
                {m.institution} · {m.specialty} · {m.lang} ·{" "}
                {m.links
                  .map((x) => x.level + " / " + format(x.kind))
                  .join(", ") || "Ders yok"}{" "}
                · {m.available ? "Uygun" : "Müsait değil"}
                <button
                  onClick={() => pick(compare.filter((id) => id !== m.id))}
                >
                  Çıkar
                </button>
              </div>
            ))}
        </section>
      )}
      <p className="cm-muted">
        {visible.length} kanal{" "}
        {joined ? "" : "· En fazla üç mentoru karşılaştırabilirsin."}
      </p>
      {!visible.length && (
        <section>
          <h2>
            {joined
              ? "Burada henüz kanal yok."
              : "Bu filtrelere uygun mentor bulunamadı."}
          </h2>
          {joined ? (
            <Link to="/community">Mentorları keşfet</Link>
          ) : (
            <p>Aramanı değiştir veya filtreleri temizle.</p>
          )}
        </section>
      )}
      <div className="cm-grid">
        {visible.map((m) => (
          <article key={m.id}>
            <Identity m={m} />
            <div className="cm-tags">
              <span>{m.lang}</span>
              {[
                ...new Set(m.links.flatMap((x) => [x.level, format(x.kind)])),
              ].map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
            <div className="cm-lines">
              <Doc size={16} />
              {m.links.length
                ? m.links[0].title +
                  (m.links.length > 1 ? " +" + (m.links.length - 1) : "")
                : "Henüz kaynak yok"}
            </div>
            <div className="cm-lines">
              <Clock />
              {m.slots.length
                ? "Ücretsiz · " + date(m.slots[0].starts)
                : "Planlanmış ders yok"}
            </div>
            <footer>
              {m.state === "blocked" ? (
                <button onClick={() => run("channels/" + m.id + "/unblock")}>
                  Engeli kaldır
                </button>
              ) : (
                <>
                  <label>
                    <input
                      type="checkbox"
                      checked={compare.includes(m.id)}
                      disabled={!compare.includes(m.id) && compare.length >= 3}
                      onChange={(e) =>
                        pick(
                          e.target.checked
                            ? [...compare, m.id]
                            : compare.filter((v) => v !== m.id),
                        )
                      }
                    />{" "}
                    Karşılaştır
                  </label>
                  <Link
                    className="cm-primary"
                    to={"/community/channel/" + m.id}
                  >
                    {m.id === user!.id
                      ? "Yönet"
                      : m.state === "joined"
                        ? "Kanala git"
                        : "Kanalı aç"}
                    <Arrow direction="right" />
                  </Link>
                </>
              )}
            </footer>
          </article>
        ))}
      </div>
    </>
  );
}
function Identity({ m }: { m: Mentor }) {
  return (
    <>
      <div className="cm-row">
        <span className="cm-avatar">{m.specialty?.[0] || m.name[0]}</span>
        <div>
          <h2>
            <Link to={"/community/channel/" + m.id}>{m.name}</Link>
          </h2>
          <small>{m.institution}</small>
        </div>
      </div>
      <div className="cm-row">
        <span>{m.specialty || "Genel eğitim"}</span>
        <small className={m.available ? "cm-green" : ""}>
          {m.available ? "● Uygun" : "Müsait değil"}
        </small>
      </div>
      <small>{m.example ? "Örnek eğitmen" : "Doğrulanmış eğitmen"}</small>
    </>
  );
}
function Form({
  label,
  send,
  limit = 800,
}: {
  label: string;
  send: (body: string) => Promise<boolean>;
  limit?: number;
}) {
  const [text, edit] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (await send(text.trim())) edit("");
      }}
    >
      <textarea
        required
        minLength={3}
        maxLength={limit}
        aria-label={label}
        value={text}
        onChange={(e) => edit(e.target.value)}
        placeholder={label}
      />
      <button className="cm-primary" disabled={text.trim().length < 3}>
        {label}
      </button>
    </form>
  );
}
function Report({
  kind,
  id,
  run,
  label = "Bildir",
}: {
  kind: string;
  id: string;
  run: Run;
  label?: string;
}) {
  return (
    <details>
      <summary>{label}</summary>
      <Form
        limit={300}
        label="Gerekçeyi gönder"
        send={(reason) =>
          run(
            "reports",
            { kind, target: id, reason },
            "İnceleme talebi alındı.",
          )
        }
      />
    </details>
  );
}
function Slots({
  list,
  run,
  edit,
  links = [],
}: {
  list: Slot[];
  run: Run;
  edit: boolean;
  links?: Material[];
}) {
  return (
    <>
      <h3>{links.length ? "Ücretsiz ders takvimi" : "Uygun saatler"}</h3>
      {!list.length && <p>Planlanmış saat yok.</p>}
      {list.map((s) => (
        <div className="cm-row" key={s.id}>
          <Clock />
          {date(s.starts)} {links.find((x) => x.id === s.resource)?.title}
          {edit && (
            <button
              onClick={() =>
                run("mentor-slots/" + s.id, {}, "Saat kaldırıldı.", "DELETE")
              }
            >
              Kaldır
            </button>
          )}
        </div>
      ))}
      {edit && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const f = e.currentTarget,
              v = values(f);
            if (
              await run(
                "mentor-slots",
                {
                  resource: v.resource || "",
                  starts: Math.floor(new Date(v.time).getTime() / 1000),
                },
                "Takvime eklendi.",
              )
            )
              f.reset();
          }}
        >
          {links.length > 0 && (
            <select required name="resource" aria-label="Ders">
              {links.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
          )}
          <input
            type="datetime-local"
            required
            name="time"
            aria-label="Yerel tarih ve saat"
          />
          <button>
            <Plus />
            Saat ekle
          </button>
        </form>
      )}
    </>
  );
}
function PinIcon() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 3l6 6-3 1-4 4-.5 5L5 10.5l5-.5 4-4zM9 15l-6 6" />
    </svg>
  );
}
function ChannelPage({ data: d, run }: { data: Channel; run: Run }) {
  const { user } = useSession(),
    loc = useLocation();
  const own = d.id === user!.id,
    joined = d.state === "joined",
    blocked = d.state === "blocked",
    can = own || joined;
  const path = "channels/" + d.id + "/",
    action = "channel-actions/" + d.id + "/";
  const [info, toggle] = useState(() => window.innerWidth > 850),
    [menu, open] = useState(false);
  const [text, edit] = useState(""),
    [file, attach] = useState(""),
    [reply, setReply] = useState(""),
    [find, search] = useState(false),
    [filter, setFilter] = useState("");
  const [dismiss, hide] = useState(""),
    [extras, expand] = useState(false),
    [emoji, pick] = useState(false);
  const [resource, show] = useState<{
      title: string;
      pages: string[];
      video: string;
    }>(),
    [err, fail] = useState("");
  const feed = useRef<HTMLDivElement>(null),
    near = useRef(true),
    [more, jump] = useState(false);
  const pin = d.posts.find((x) => x.id === d.pinned),
    target = d.posts.find((x) => x.id === reply);
  const query = (find ? filter : new URLSearchParams(loc.search).get("q") || "")
    .trim()
    .toLocaleLowerCase("tr");
  const posts = d.posts.filter((x) =>
    (x.body + " " + (x.teacher ? d.name : x.alias))
      .toLocaleLowerCase("tr")
      .includes(query),
  );
  const attachments = d.links.filter((l) =>
    d.posts.some((p) => p.resource === l.id),
  );
  function end() {
    const f = feed.current;
    if (f) {
      f.scrollTop = f.scrollHeight;
      near.current = true;
      jump(false);
    }
  }
  useEffect(() => {
    if (near.current) end();
    else jump(true);
  }, [d.posts.at(-1)?.id]);
  useEffect(() => {
    if (!can) return;
    const ping = () => {
      if (!document.hidden) void api(action + "presence", {}).catch(() => {});
    };
    ping();
    const timer = setInterval(ping, 20000);
    return () => clearInterval(timer);
  }, [can, action]);
  function material(l: Material) {
    return (
      <div className="room-file" key={l.id}>
        <Doc size={17} />
        {l.id.startsWith("sunum-ders-") ? (
          <Link to={"/courses/" + l.id}>{l.title}</Link>
        ) : (
          <button
            onClick={async () => {
              try {
                fail("");
                show(await api("resources/" + l.id));
                toggle(true);
              } catch (e) {
                fail((e as Error).message);
              }
            }}
          >
            {l.title}
          </button>
        )}
      </div>
    );
  }
  async function submit() {
    const msg = text.trim();
    if (msg.length < 3) return;
    if (
      await run(
        "posts/" + d.id,
        { body: msg, parent: target?.id || "", resource: file },
        target
          ? "Yanıtın incelemeye gönderildi."
          : "Sorun incelemeye gönderildi.",
      )
    ) {
      edit("");
      attach("");
      setReply("");
      expand(false);
      pick(false);
      near.current = true;
    }
  }
  const summary = (
    <small>
      {d.total} Üye
      {can && (
        <>
          {" "}
          · {d.viewers.filter((x) => x.online).length} Çevrim içi <i />
        </>
      )}
    </small>
  );
  const actions = (
    <>
      {own ? (
        <Link to="/settings/community">Kanal ayarları</Link>
      ) : blocked ? (
        <button onClick={() => run(path + "unblock")}>Engeli kaldır</button>
      ) : (
        <>
          {joined && (
            <>
              {d.offer &&
              ["asked", "offered", "accepted", "rejected"].includes(
                d.offer.state,
              ) ? (
                <Link to="/community/offers">
                  {statuses[d.offer.state]} · Taleplerim
                </Link>
              ) : !user!.profile.invites ? (
                <Link to="/settings/community">Mentor davetlerini aç</Link>
              ) : (
                d.available &&
                !d.muted && (
                  <button
                    className="cm-primary"
                    onClick={() =>
                      run(path + "request", {}, "Talebin mentora iletildi.")
                    }
                  >
                    İletişim talep et
                  </button>
                )
              )}
              <button onClick={() => run(path + (d.muted ? "unmute" : "mute"))}>
                {d.muted ? "Sesi aç" : "Sessize al"}
              </button>
              <button
                onClick={() => run(path + "leave", {}, "Kanaldan ayrıldın.")}
              >
                Kanaldan ayrıl
              </button>
            </>
          )}
          <button onClick={() => run(path + "block", {}, "Kanal engellendi.")}>
            Engelle
          </button>
          <Report kind="channel" id={d.id} run={run} />
        </>
      )}
    </>
  );
  return (
    <div className={"room" + (info ? " has-info" : "")}>
      <div className="room-main">
        <header className="room-top">
          <Link to="/community" aria-label="Tüm mentorlar">
            <Arrow direction="left" />
          </Link>
          <button className="room-name" onClick={() => toggle(!info)}>
            <span>#</span>
            <div>
              {d.name}
              {summary}
            </div>
          </button>
          <button
            aria-label="Mesaj ara"
            onClick={() => {
              search(!find);
              setFilter("");
            }}
          >
            <Search />
          </button>
          <button
            aria-label="Kanal bilgisi"
            aria-expanded={info}
            onClick={() => toggle(!info)}
          >
            <Mentors />
          </button>
          {joined && (
            <button
              aria-label={d.muted ? "Sesi aç" : "Sessize al"}
              aria-pressed={!!d.muted}
              onClick={() => run(path + (d.muted ? "unmute" : "mute"))}
            >
              <Bell size={19} />
            </button>
          )}
          {pin && (
            <button
              aria-label="Sabitlenen mesaja git"
              onClick={() => {
                hide("");
                document
                  .getElementById("msg-" + pin.id)
                  ?.scrollIntoView({ block: "center" });
              }}
            >
              <PinIcon />
            </button>
          )}
          <button
            aria-label="Kanal seçenekleri"
            aria-expanded={menu}
            onClick={() => open(!menu)}
          >
            •••
          </button>
          {menu && (
            <div className="room-pop">
              <button aria-label="Kapat" onClick={() => open(false)}>
                <Close />
              </button>
              {actions}
            </div>
          )}
        </header>
        {find && (
          <input
            autoFocus
            className="room-filter"
            aria-label="Mesajlarda ara"
            placeholder="Mesajlarda ara…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        )}
        {pin && dismiss !== pin.id && (
          <div className="room-pin">
            <PinIcon />
            <button
              onClick={() =>
                document
                  .getElementById("msg-" + pin.id)
                  ?.scrollIntoView({ block: "center" })
              }
            >
              Sabitlenen Mesaj<small>{pin.body}</small>
            </button>
            <button aria-label="Sabiti gizle" onClick={() => hide(pin.id)}>
              <Close />
            </button>
          </div>
        )}
        <div
          className="room-feed"
          ref={feed}
          onScroll={(e) => {
            const f = e.currentTarget;
            near.current = f.scrollHeight - f.scrollTop - f.clientHeight < 60;
            if (near.current) jump(false);
          }}
        >
          {!can && !d.posts.length ? (
            <div className="room-preview">
              <span className="cm-avatar">{d.specialty[0] || d.name[0]}</span>
              <h2>{d.name}</h2>
              <p>
                {d.specialty} · {d.institution}
              </p>
              {summary}
              <p>
                {blocked
                  ? "Kanalı engelledin."
                  : "Mesajları görmek ve soru sormak için kanala katıl."}
              </p>
              {!blocked && d.links.map(material)}
            </div>
          ) : !posts.length ? (
            <p className="room-empty">
              {query
                ? "Mesaj bulunamadı."
                : "Henüz mesaj yok. İlk paylaşımı sen yap."}
            </p>
          ) : (
            posts.map((p) => {
              const name = p.teacher
                ? d.name
                : p.mine
                  ? "Sen"
                  : p.alias || "Üye";
              const parent = d.posts.find((x) => x.id === p.parent);
              return (
                <article id={"msg-" + p.id} key={p.id}>
                  <span className="cm-avatar">
                    {p.teacher ? d.name[0] : p.alias?.slice(-2)}
                  </span>
                  <div>
                    <div className="room-author">
                      {name}{" "}
                      <small>
                        {p.created
                          ? new Date(p.created * 1000).toLocaleTimeString(
                              "tr",
                              { hour: "2-digit", minute: "2-digit" },
                            )
                          : ""}
                        {p.status !== "published" && " · " + statuses[p.status]}
                      </small>
                    </div>
                    {parent && <blockquote>{parent.body}</blockquote>}
                    <p>{p.body}</p>
                    {d.links.filter((l) => l.id === p.resource).map(material)}
                    <div className="room-tools" hidden={!can}>
                      {can && p.status === "published" && (
                        <>
                          {["❤️", "👏", "👍"].map((icon) => {
                            const hit = p.reactions.find(
                              (r) => r.icon === icon,
                            );
                            return (
                              <button
                                key={icon}
                                aria-label={icon}
                                aria-pressed={!!hit?.mine}
                                onClick={() =>
                                  run(
                                    action + "react",
                                    { post: p.id, icon: hit?.mine ? "" : icon },
                                    "",
                                  )
                                }
                              >
                                {icon} {hit?.n}
                              </button>
                            );
                          })}
                          {own && !p.parent && !p.mine && (
                            <button
                              onClick={() => {
                                setReply(p.id);
                                document
                                  .querySelector<HTMLTextAreaElement>(
                                    ".room-write textarea",
                                  )
                                  ?.focus();
                              }}
                            >
                              Yanıtla
                            </button>
                          )}
                          {own && (
                            <button
                              onClick={() =>
                                run(action + "pin", {
                                  post: d.pinned === p.id ? "" : p.id,
                                })
                              }
                            >
                              {d.pinned === p.id
                                ? "Sabitlemeyi kaldır"
                                : "Sabitle"}
                            </button>
                          )}
                        </>
                      )}
                      {p.mine ? (
                        <>
                          <button
                            onClick={() =>
                              run("review/posts/" + p.id + "/withdraw", {
                                body: "Geri çekildi",
                              })
                            }
                          >
                            Geri çek
                          </button>
                          {p.status === "hidden" && (
                            <Report
                              kind="post"
                              id={p.id}
                              run={run}
                              label="İtiraz et"
                            />
                          )}
                        </>
                      ) : (
                        <Report kind="post" id={p.id} run={run} />
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
        <footer className="room-bottom">
          {more && (
            <button className="room-down" onClick={end}>
              Yeni mesajlar <Arrow direction="right" />
            </button>
          )}
          {!can ? (
            <button
              className="room-join"
              onClick={() =>
                run(
                  path + (blocked ? "unblock" : "join"),
                  {},
                  blocked ? "Engel kaldırıldı." : "Kanala katıldın.",
                )
              }
            >
              <Plus />
              {blocked ? "Engeli kaldır" : "Kanala Katıl"}
            </button>
          ) : (
            <>
              {target && (
                <button onClick={() => setReply("")}>
                  Yanıt · {target.body.slice(0, 75)} <Close />
                </button>
              )}
              {extras && (
                <select
                  aria-label="Kaynak ekle"
                  value={file}
                  onChange={(e) => attach(e.target.value)}
                >
                  <option value="">Kaynak seç</option>
                  {d.links.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.title}
                    </option>
                  ))}
                </select>
              )}
              {emoji && (
                <div>
                  {["🙂", "👍", "👏", "❤️", "💡", "❓"].map((x) => (
                    <button
                      key={x}
                      onClick={() => edit((v) => (v + x).slice(0, 800))}
                    >
                      {x}
                    </button>
                  ))}
                </div>
              )}
              <div className="room-write">
                <div>
                  {!!d.links.length && (
                    <button
                      aria-label="Kaynak ekle"
                      onClick={() => {
                        expand(!extras);
                        attach("");
                      }}
                    >
                      <Plus />
                    </button>
                  )}
                  <textarea
                    rows={1}
                    maxLength={800}
                    value={text}
                    onChange={(e) => edit(e.target.value)}
                    onKeyDown={(e) => {
                      if (
                        e.key === "Enter" &&
                        !e.shiftKey &&
                        !e.nativeEvent.isComposing
                      ) {
                        e.preventDefault();
                        void submit();
                      }
                    }}
                    aria-label={target ? "Yanıt gönder" : "Soru gönder"}
                    placeholder="Mesajınızı buraya yazın…"
                  />
                  <button aria-label="Emoji" onClick={() => pick(!emoji)}>
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path d="M8 14q4 5 8 0M9 9v2m6-2v2" />
                    </svg>
                  </button>
                </div>
                <button
                  className="room-send"
                  disabled={text.trim().length < 3}
                  aria-label={target ? "Yanıt gönder" : "Soru gönder"}
                  onClick={submit}
                >
                  <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinejoin="round"><path d="M21 3 3 11l8 2 2 8zM11 13 21 3"/></svg>
                </button>
              </div>
              <small>
                Yalnızca dersle ilgili yazın. Mesajlar incelemeden sonra
                yayınlanır.
              </small>
            </>
          )}
        </footer>
      </div>
      {info && (
        <aside className="room-info">
          <header>
            <h2>Kanal Bilgisi</h2>
            <button aria-label="Bilgileri kapat" onClick={() => toggle(false)}>
              <Close />
            </button>
          </header>
          <section>
            <div className="room-details">
              # {d.name}
              {summary}
              <p>
                {d.specialty} · {d.institution}
              </p>
              {d.example && <small>Örnek eğitmen</small>}
            </div>
            <div className="room-actions">{actions}</div>
          </section>
          {can && (
            <>
              <section>
                <h3>Sabitlenenler ({pin ? 1 : 0})</h3>
                {pin ? (
                  <button
                    onClick={() => {
                      hide("");
                      document
                        .getElementById("msg-" + pin.id)
                        ?.scrollIntoView({ block: "center" });
                    }}
                  >
                    {pin.body}
                  </button>
                ) : (
                  <small>Sabitlenen mesaj yok.</small>
                )}
              </section>
              <section>
                <h3>Üyeler ({d.total})</h3>
                {d.viewers.map((v) => (
                  <div className="room-member" key={v.alias}>
                    <span className="cm-avatar">
                      {v.alias.startsWith("Üye ")
                        ? v.alias.slice(-2)
                        : v.alias[0]}
                      {v.online && <i />}
                    </span>
                    {v.alias}
                    {v.mine && " (Sen)"}
                  </div>
                ))}
              </section>
              <section>
                <h3>Paylaşılan Dosyalar ({attachments.length})</h3>
                {attachments.map(material)}
              </section>
            </>
          )}
          {own && (
            <section>
              <h2>Mentorluk daveti</h2>
              <p>
                İsim ve iletişim bilgileri gizlidir. Yalnız uygun üyeler
                gösterilir.
              </p>
              {!d.available ? (
                <Link to="/settings/community">Uygunluğu aç</Link>
              ) : !d.members.length ? (
                <p>Davet edilebilir üye yok.</p>
              ) : (
                d.members.map((m) => (
                  <div className="cm-row" key={m.owner}>
                    {m.alias}
                    <button
                      onClick={() =>
                        run(
                          path + "invite?target=" + encode(m.owner),
                          {},
                          "Davet gönderildi.",
                        )
                      }
                    >
                      Davet et
                    </button>
                  </div>
                ))
              )}
            </section>
          )}

          {!blocked && (
            <section>
              <h3>Dersler ve kaynaklar</h3>
              {d.links.map((l) => (
                <div key={l.id}>
                  {material(l)}
                  <Report kind="resource" id={l.id} run={run} />
                </div>
              ))}
              {own && <Link to="/community/studio">Yeni ders yayınla</Link>}
              {err && <p role="alert">{err}</p>}
              {resource && (
                <div>
                  <button onClick={() => show(undefined)}>Kapat</button>
                  <h3>{resource.title}</h3>
                  {resource.video && /^[\w-]{11}$/.test(resource.video) && (
                    <iframe
                      title={resource.title}
                      src={
                        "https://www.youtube-nocookie.com/embed/" +
                        resource.video
                      }
                    />
                  )}
                  {resource.pages.map((x, i) => (
                    <p key={i}>{x}</p>
                  ))}
                </div>
              )}
              {!!d.links.length && (
                <Slots list={d.slots} run={run} edit={own} links={d.links} />
              )}
            </section>
          )}
        </aside>
      )}
    </div>
  );
}
function Offers({
  data,
  run,
  all,
}: {
  data: {
    offers: Offer[];
    notices: { id: string; title: string; result: boolean; unread: boolean }[];
  };
  run: Run;
  all: boolean;
}) {
  return (
    <>
      <div className="cm-row">
        <Link to="/inbox">Tüm bildirimler</Link>
        <button onClick={() => run("inbox/read")}>
          Tümünü okundu işaretle
        </button>
      </div>
      {!data.offers.length && (
        <section>
          Henüz mentorluk talebin veya davetin yok.{" "}
          <Link to="/community">Mentorları keşfet</Link>
        </section>
      )}
      {data.offers.map((o) => {
        const act = (a: string) =>
          run(
            "offers/" + o.id + "/" + a,
            {},
            a === "open"
              ? "Görüşme için denetimli kanalı kullanabilirsin."
              : "Durum güncellendi.",
          );
        const active = ["asked", "offered", "accepted"].includes(o.state);
        return (
          <section key={o.id}>
            <h2>
              {o.sender ? o.alias : o.mentor} · {statuses[o.state]}
            </h2>
            {active && <p>Son geçerlilik · {date(o.expires)}</p>}
            <div className="cm-row">
              {o.state === (o.sender ? "asked" : "offered") && (
                <>
                  <button className="cm-primary" onClick={() => act("accept")}>
                    Kabul et
                  </button>
                  <button onClick={() => act("decline")}>Reddet</button>
                </>
              )}
              {o.state === "accepted" && !o.sender && (
                <button onClick={() => act("open")}>İletişim kartını aç</button>
              )}
              {active && (
                <button onClick={() => act("cancel")}>Geri çek</button>
              )}
              {!!o.unread && (
                <button onClick={() => act("read")}>Okundu işaretle</button>
              )}
              {o.state !== "expired" && (
                <Link to={"/community/channel/" + o.channel}>Kanala git</Link>
              )}
              {!o.sender && (
                <>
                  <Report kind="offer" id={o.id} run={run} />
                  {active && (
                    <button
                      onClick={() => run("channels/" + o.channel + "/block")}
                    >
                      Engelle
                    </button>
                  )}
                </>
              )}
            </div>
          </section>
        );
      })}
      {all &&
        data.notices.map((n) => (
          <section key={n.id}>
            {n.title}{" "}
            <Link
              to={
                n.result || n.title.includes("Okul takibinde")
                  ? "/school"
                  : n.title.includes("ehberlik")
                    ? "/community/support"
                    : n.title.startsWith("Kanal")
                      ? "/community/joined"
                      : n.title.includes("Ebeveyn")
                        ? "/settings/family"
                        : "/community/review"
              }
            >
              İncele
            </Link>
            {!!n.unread && (
              <button onClick={() => run("inbox/read/" + n.id)}>
                Okundu işaretle
              </button>
            )}
          </section>
        ))}
    </>
  );
}
type Ticket = {
  id: string;
  question: string;
  answer: string;
  state: string;
  mine: boolean;
  unavailable?: boolean;
  slot?: Slot;
};
function Support({
  data,
  run,
}: {
  data: { people: Mentor[]; requests: Ticket[]; slots: Slot[] };
  run: Run;
}) {
  const { user } = useSession();
  const [selected, choose] = useState(""),
    [draft, edit] = useState(""),
    [slot, time] = useState(""),
    [preview, show] = useState(false);
  const [ticket, identify] = useState("");
  const person = data.people.find((x) => x.id === selected);
  return (
    <>
      <p>
        Bu alan acil yardım hattı değildir. Yakın tehlikede Türkiye’de 112’yi
        ara ve güvendiğin bir yetişkine ulaş.
      </p>
      {user!.role === "expert" && (
        <section>
          <Link to="/settings/community">Uygunluk ayarları</Link>
          <Slots list={data.slots} run={run} edit />
        </section>
      )}
      <section>
        <h2>Bir uzmana ulaş</h2>
        {!data.people.length ? (
          <p>
            Şu anda uygun uzman yok. Okulunun rehberlik birimine başvurabilir
            veya daha sonra tekrar deneyebilirsin.
          </p>
        ) : preview && person ? (
          <>
            <p>
              {person.name} · {person.institution} · {person.specialty}
            </p>
            <p>{slot ? date(Number(slot.split(":")[1])) : "Yazılı soru"}</p>
            <p>{draft}</p>
            <p>
              Yalnız bu metin seçtiğin uzmana iletilir. Sohbet geçmişin
              paylaşılmaz. Saat seçtiysen uzman onayı gerekir.
            </p>
            <div className="cm-row">
              <button onClick={() => show(false)}>Düzenle</button>
              <button
                className="cm-primary"
                onClick={async () => {
                  if (
                    await run(
                      "support",
                      {
                        question: draft,
                        expert: selected,
                        consent: true,
                        id: ticket,
                        slot: slot.split(":")[0],
                      },
                      "Talebin gönderildi.",
                    )
                  ) {
                    edit("");
                    time("");
                    show(false);
                    choose("");
                  }
                }}
              >
                Onayla ve gönder
              </button>
            </div>
          </>
        ) : (
          <>
            <select
              aria-label="Uzman"
              value={selected}
              onChange={(e) => {
                choose(e.target.value);
                time("");
              }}
            >
              <option value="">Uzman seç</option>
              {data.people.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} · {m.specialty} · {m.institution} · {m.lang}
                </option>
              ))}
            </select>
            {person && (
              <select
                aria-label="Görüşme saati"
                value={slot}
                onChange={(e) => time(e.target.value)}
              >
                <option value="">Yazılı soru</option>
                {person.slots.map((s) => (
                  <option key={s.id} value={s.id + ":" + s.starts}>
                    {date(s.starts)}
                  </option>
                ))}
              </select>
            )}
            <textarea
              aria-label="Rehberlik sorusu"
              placeholder="Kişisel iletişim bilgisi vermeden sorunu yaz."
              maxLength={600}
              value={draft}
              onChange={(e) => edit(e.target.value)}
            />
            <button
              disabled={!person || draft.trim().length < 3}
              onClick={() => {
                identify(crypto.randomUUID());
                show(true);
              }}
            >
              Önizle
            </button>
          </>
        )}
      </section>
      {data.requests.map((t) => (
        <section key={t.id}>
          <h2>
            {t.mine ? "Talebim" : "Gelen talep"} · {statuses[t.state]}
          </h2>
          {t.slot && (
            <p>
              {date(t.slot.starts)}{" "}
              {t.state === "waiting" &&
                t.slot.starts < Date.now() / 1000 &&
                " · Saat geçti. Talebi iptal edip yeni saat seçebilirsin."}
            </p>
          )}
          <p>{t.question}</p>
          {t.answer && <p>{t.answer}</p>}
          {t.unavailable && (
            <p>Uzman artık uygun değil. Yeni bir uzman seçebilirsin.</p>
          )}
          {["waiting", "confirmed"].includes(t.state) &&
            (t.mine ? (
              <button onClick={() => run("support/" + t.id, { body: "İptal" })}>
                Talebi iptal et
              </button>
            ) : (
              <>
                {t.state === "waiting" && (
                  <div className="cm-row">
                    {t.slot && t.slot.starts > Date.now() / 1000 && (
                      <button
                        onClick={() => run("support/" + t.id + "/confirm")}
                      >
                        Randevuyu onayla
                      </button>
                    )}
                    <button onClick={() => run("support/" + t.id + "/decline")}>
                      Uygun değilim
                    </button>
                  </div>
                )}
                {(!t.slot || t.state === "confirmed") && (
                  <Form
                    label="Yanıtı ilet"
                    send={(body) => run("support/" + t.id, { body })}
                  />
                )}
              </>
            ))}
        </section>
      ))}
    </>
  );
}
type Submission = {
  id: string;
  role: string;
  owner: string;
  institution: string;
  proof: string;
  note: string;
  status: string;
};
type Flag = {
  id: string;
  reason: string;
  state: string;
  kind: string;
  target: string;
  context?: string;
};
function Review({
  data,
  run,
}: {
  data: { apps: Submission[]; posts: Post[]; reports: Flag[]; mine: Flag[] };
  run: Run;
}) {
  const { user } = useSession();
  const reviewer = user!.role === "reviewer";
  function decide(kind: string, id: string, options: string[]) {
    const labels: Record<string, string> = {
      approve: "Onayla",
      reject: "Reddet",
      changes: "Ek bilgi iste",
      suspend: "Askıya al",
    };
    return (
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const f = e.currentTarget;
          const choice = (e.nativeEvent as SubmitEvent)
            .submitter as HTMLButtonElement;
          if (
            await run("review/" + kind + "/" + id + "/" + choice.value, {
              body: values(f).note,
            })
          )
            f.reset();
        }}
      >
        <input
          required
          minLength={3}
          maxLength={300}
          name="note"
          placeholder="Karar gerekçesi"
          aria-label="Karar gerekçesi"
        />
        {options.map((v) => (
          <button value={v} key={v}>
            {labels[v]}
          </button>
        ))}
      </form>
    );
  }
  return (
    <>
      {user!.role === "student" &&
        !data.apps.some((x) => x.status === "pending") && (
          <section>
            <h2>Eğitmen veya uzman başvurusu</h2>
            <p>
              Kurumsal doğrulama tamamlanana kadar yeni yetki verilmez. Şifre,
              kimlik numarası veya öğrenci bilgisi ekleme.
            </p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const f = e.currentTarget;
                if (
                  await run("apply", values(f), "Başvurun incelemeye alındı.")
                )
                  f.reset();
              }}
            >
              <select name="role" aria-label="Başvuru türü">
                <option value="teacher">Öğretmen</option>
                <option value="expert">Rehberlik uzmanı</option>
              </select>
              <input
                name="institution"
                required
                minLength={3}
                maxLength={80}
                placeholder="Kurum adı"
                aria-label="Kurum adı"
              />
              <textarea
                name="proof"
                required
                minLength={5}
                maxLength={300}
                placeholder="Yetki ve kurum doğrulama referansı"
                aria-label="Doğrulama referansı"
              />
              <button className="cm-primary">Başvuru gönder</button>
            </form>
          </section>
        )}
      {data.apps.map((x) => (
        <section key={x.id}>
          <h2>
            {x.institution} · {x.role === "teacher" ? "Eğitmen" : "Uzman"} ·{" "}
            {statuses[x.status]}
          </h2>
          <p>{x.proof}</p>
          <p>{x.note}</p>
          {reviewer &&
            x.owner !== user!.id &&
            decide(
              "apps",
              x.id,
              x.status === "approved"
                ? ["suspend"]
                : ["approve", "changes", "reject"],
            )}
        </section>
      ))}
      {reviewer && (
        <>
          <h2>Kanal gönderileri</h2>
          {!data.posts.length && <p>İncelenecek gönderi yok.</p>}
          {data.posts.map((p) => (
            <section key={p.id}>
              {p.parent ? "Yanıt" : "Soru"} · {statuses[p.status]}
              <p>{p.body}</p>
              {decide(
                "posts",
                p.id,
                p.status === "pending" ? ["approve", "reject"] : ["suspend"],
              )}
            </section>
          ))}
          <h2>Bildirimler ve itirazlar</h2>
          {!data.reports.length && <p>Bekleyen bildirim yok.</p>}
          {data.reports.map((r) => (
            <section key={r.id}>
              <p>{r.context}</p>
              {r.kind === "post" && (
                <small>
                  {r.context?.startsWith("hidden")
                    ? "Onaylarsan gönderi yeniden yayınlanır."
                    : "Onaylarsan gönderi gizlenir."}
                </small>
              )}
              <p>{r.reason}</p>
              {decide("reports", r.id, ["approve", "reject"])}
            </section>
          ))}
        </>
      )}
      {!reviewer && !data.apps.length && !data.mine.length && (
        <p>Kayıtlı başvuru veya bildirim yok.</p>
      )}
      {data.mine.map((r, i) => (
        <section key={i}>
          {r.reason} · {statuses[r.state]}
        </section>
      ))}
    </>
  );
}
type Publication = Material & {
  mine: boolean;
  pages: string[];
  status: string;
  review: string;
  source: string;
  video: string;
  rights: string[];
  exercise: string;
  glossary: string;
};
function Studio({ resources, run }: { resources: Publication[]; run: Run }) {
  const { user } = useSession();
  const [current, edit] = useState<Publication>();
  const teacher = user!.role === "teacher";
  if (!teacher && user!.role !== "reviewer")
    return <Navigate replace to="/community" />;
  const visible = resources.filter(
    (x) => x.kind !== "Soru" && (teacher ? x.mine : !x.mine),
  );
  return (
    <>
      {teacher && (
        <section>
          <h2>{current ? "Dersi düzenle" : "Yeni ders"}</h2>
          <form
            key={current?.id || "new"}
            onSubmit={async (e) => {
              e.preventDefault();
              const f = e.currentTarget,
                v = values(f);
              const submit =
                (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
                  "value",
                ) === "publish";
              if (
                await run(
                  "studio",
                  {
                    ...v,
                    glossary: current?.glossary || "",
                    exercise: current?.exercise || "",
                    id: current?.id || crypto.randomUUID(),
                    rights: current?.rights || ["view"],
                    submit,
                  },
                  submit ? "Ders incelemeye gönderildi." : "Taslak kaydedildi.",
                )
              ) {
                f.reset();
                edit(undefined);
              }
            }}
          >
            <input
              required
              name="title"
              minLength={2}
              maxLength={120}
              defaultValue={current?.title}
              placeholder="Ders adı"
              aria-label="Ders adı"
            />
            <input
              required
              name="topic"
              minLength={2}
              maxLength={80}
              defaultValue={current?.topic}
              placeholder="Konu"
              aria-label="Konu"
            />
            <input
              required
              name="level"
              minLength={2}
              maxLength={60}
              defaultValue={current?.level}
              placeholder="Seviye"
              aria-label="Seviye"
            />
            <select name="kind" aria-label="Tür" defaultValue={current?.kind}>
              {["Ders notu", "Makale", "Kitap", "Video"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select name="lang" aria-label="Dil" defaultValue={current?.lang}>
              {["Türkçe", "İngilizce", "Arapça"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <input
              name="video"
              placeholder="Video için YouTube kimliği"
              aria-label="Video kimliği"
              maxLength={11}
              defaultValue={current?.video}
            />
            <textarea
              required
              name="content"
              aria-label="Ders metni"
              placeholder="Ders metni"
              defaultValue={current?.pages.join("\n---\n")}
            />
            <input
              name="source"
              aria-label="Kaynak ve yayın izni"
              placeholder="Kaynak ve yayın izni"
              maxLength={250}
              defaultValue={current?.source}
            />
            <button value="draft">Taslak kaydet</button>
            <button className="cm-primary" value="publish">
              İncelemeye gönder
            </button>
            {current && (
              <button type="button" onClick={() => edit(undefined)}>
                Vazgeç
              </button>
            )}
          </form>
        </section>
      )}
      {!visible.length && <p>Henüz içerik yok.</p>}
      {visible.map((x) => (
        <section key={x.id}>
          <h2>
            {x.title} · {statuses[x.status]}
          </h2>
          <small>
            {x.topic} · {x.level} · {x.kind} · {x.lang}
          </small>
          <details>
            <summary>İçerik ve izinler</summary>
            <p>{x.pages.join("\n")}</p>
            {x.source} · {x.rights.join(", ")} {x.video}
          </details>
          <p>{x.review}</p>
          {teacher ? (
            <div className="cm-row">
              {["draft", "changes"].includes(x.status) && (
                <button
                  onClick={() => {
                    edit(x);
                    document.querySelector(".cm-scroll")?.scrollTo(0, 0);
                  }}
                >
                  Düzenle
                </button>
              )}
              {["pending", "published"].includes(x.status) && (
                <button
                  onClick={() =>
                    run("studio/" + x.id, {
                      action: "withdrawn",
                      note: "Yazar geri çekti.",
                    })
                  }
                >
                  Geri çek
                </button>
              )}
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void run("studio/" + x.id, {
                  note: values(e.currentTarget).note,
                  action: (
                    (e.nativeEvent as SubmitEvent)
                      .submitter as HTMLButtonElement
                  ).value,
                });
              }}
            >
              <input
                required
                name="note"
                minLength={3}
                maxLength={500}
                placeholder="İnceleme notu"
                aria-label="İnceleme notu"
              />
              {x.status === "published" ? (
                <button value="suspended">Yayından kaldır</button>
              ) : (
                <>
                  <button value="published">Yayınla</button>
                  <button value="changes">Düzeltme iste</button>
                  <button value="rejected">Reddet</button>
                </>
              )}
            </form>
          )}
        </section>
      ))}
    </>
  );
}
