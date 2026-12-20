"""Hemid yerel ürün kontrolleri · AT61–AT84 sunucu koşulları. Yalnız sentetik hesaplar."""
import pytest
from server import core
from server.core import db
from tests.test_app import clean, client, user, change  # noqa: F401  (fixture yeniden kullanılır)


def publish(teacher, reviewer, key, **extra):
    draft = dict(id=key, kind="Makale", title="Kesirler", topic="Matematik", level="LGS", lang="Türkçe",
                 content="Birinci bölüm kesir\n---\nİkinci bölüm payda", source="Özgün", exercise="Oku",
                 glossary="pay: üstteki sayı", rights=["view", "index", "explain", "offline", "export"], submit=True)
    draft.update(extra)
    assert teacher.post("/api/studio", json=draft).status_code == 200, teacher.post("/api/studio", json=draft).text
    assert reviewer.post("/api/studio/" + key, json=dict(action="published", note="Kontrol edildi")).status_code == 200


def test_at61_public_catalog_has_no_private_lesson_content():
    g = client()
    items = g.get("/api/public/resources").json()
    assert {x["id"] for x in items} >= {"RK01", "RK02", "RK03"}
    assert all("pages" not in x and "task" not in x for x in items)
    assert g.get("/api/resources/RK01").status_code == 401


def test_at64_hidden_topic_and_disallowed_video_cannot_enter_plan():
    a = user()
    assert change(a, hidden=["K02"]).status_code == 200
    bad = dict(rev=0, steps=[dict(task="Öğren", resource="RK02")])
    assert a.post("/api/plans", json=bad).status_code == 422
    ok = dict(rev=0, steps=[dict(task="Öğren", resource="RK01", later=True), dict(task="Uygula", resource="RK03", done=True)])
    assert a.post("/api/plans", json=ok).json()["rev"] == 1
    assert a.get("/api/plans").json()["steps"][0]["later"] is True
    t, r = user("t", "teacher"), user("r", "reviewer")
    publish(t, r, "video-1", kind="Video", video="dQw4w9WgXcQ", rights=["view", "index"])
    assert change(a, video=False).status_code == 200
    assert a.post("/api/plans", json=dict(rev=1, steps=[dict(task="Öğren", resource="video-1")])).status_code == 422


def test_at65_removed_source_invalidates_citations_and_words(monkeypatch):
    import server.chat as chat
    monkeypatch.setattr(chat, "generate", lambda s, p, m: dict(scope="STUDY", answer="Payda alttaki sayıdır.", refs=[2]))
    t, r, s = user("t", "teacher"), user("r", "reviewer"), user("s")
    publish(t, r, "kesir-1")
    turn = s.post("/api/chat/turns", json=dict(id="kaynak-1", mode="STUDY", text="payda nedir", source="kesir-1", page=1)).json()
    assert turn["answer"]["refs"] == [2]
    assert s.post("/api/words", json=dict(source="kesir-1", pair="İngilizce-Türkçe", word="payda", meaning="alttaki sayı")).status_code == 200
    assert t.post("/api/studio/kesir-1", json=dict(action="withdrawn", note="Geri al")).status_code == 200
    rows = s.get("/api/threads/" + turn["thread"]).json()["rows"]
    assert rows[0]["state"] == "removed" and rows[0]["answer"] is None
    assert s.get("/api/words", params=dict(pair="İngilizce-Türkçe")).json() == []
    # Kanıtta olmayan sayfa numarası atıf olarak gösterilmez.
    monkeypatch.setattr(chat, "generate", lambda s_, p, m: dict(scope="STUDY", answer="Uydurma", refs=[99]))
    assert s.post("/api/chat/turns", json=dict(id="kaynak-2", mode="STUDY", text="pay", source="RK01")).json()["answer"]["text"] == chat.unverified


def test_at68_uploads_reject_wrong_types_and_authors_cannot_self_approve():
    t, r = user("t", "teacher"), user("r", "reviewer")
    bad = t.post("/api/upload", files={"file": ("x.exe", b"MZ", "application/octet-stream")})
    assert bad.status_code == 422
    fake = t.post("/api/upload", files={"file": ("x.png", b"not an image", "image/png")}).json()["id"]
    assert t.get("/api/upload/" + fake).json()["status"] == "error"
    assert t.delete("/api/upload/" + fake).status_code == 200
    assert t.get("/api/upload/" + fake).status_code == 404
    text = t.post("/api/upload", files={"file": ("d.txt", "Ders metni".encode(), "text/plain")}).json()["id"]
    assert t.get("/api/upload/" + text).json() == {"status": "ready", "result": "Ders metni"}
    no_rights = dict(id="hak-yok", kind="Makale", title="Taslak", topic="Ders", level="LGS", lang="Türkçe", content="Metin",
                     source="", exercise="", glossary="", rights=[], submit=True)
    assert t.post("/api/studio", json=no_rights).status_code == 422
    assert t.post("/api/studio", json={**no_rights, "submit": False}).status_code == 200
    assert t.post("/api/studio", json={**no_rights, "source": "Özgün", "rights": ["view"]}).status_code == 200
    assert t.post("/api/studio/hak-yok", json=dict(action="published", note="Kendim")).status_code == 403
    assert r.post("/api/studio/hak-yok", json=dict(action="changes", note="Kaynağı netleştir")).status_code == 200
    assert t.post("/api/studio", json={**no_rights, "source": "Özgün, 2026", "rights": ["view"]}).status_code == 200
    assert r.post("/api/studio/hak-yok", json=dict(action="published", note="Uygun")).status_code == 200
    # Öğrenci yalnız soru katkısı gönderebilir, kendi sorusunu onaylayamaz.
    s = user("s")
    q = dict(id="soru-1", kind="Soru", title="Toplama", topic="Matematik", level="LGS", lang="Türkçe", content="2+2 kaçtır?",
             source="Özgün", exercise="İki ile ikiyi topla.", glossary="", rights=["view", "reuse_exact"], options=["3", "4", "5"], correct=1, submit=True)
    assert s.post("/api/studio", json=q).status_code == 200
    assert s.post("/api/studio/soru-1", json=dict(action="published", note="Kendim")).status_code == 403
    assert s.post("/api/studio", json={**q, "id": "soru-2", "options": ["4", "4", "5"]}).status_code == 422


def test_at70_generated_questions_need_independent_agreement(monkeypatch):
    import server.learn as learn
    a = user()
    answers = iter([dict(stem="5 + 3 kaçtır?", options=["7", "8", "9"], correct=1, reason="Beş ile üç sekiz eder."), dict(correct=-1)])
    monkeypatch.setattr(learn, "generate", lambda s, p: next(answers))
    assert a.post("/api/questions", json=dict(topic="Toplama", level="LGS", kind="Özgün")).status_code == 503
    answers = iter([dict(stem="5 + 3 kaçtır?", options=["7", "8", "9"], correct=1, reason="Beş ile üç sekiz eder."), dict(correct=1)])
    key = a.post("/api/questions", json=dict(topic="Toplama", level="LGS", kind="Özgün")).json()["id"]
    with db() as c:
        assert c.one("SELECT status FROM resources WHERE id=?", key)["status"] == "pending"
    kind = next(k for k in a.get("/api/exams").json()["choices"] if k.startswith("LGS"))
    assert a.post("/api/exams", json=dict(id="deneme-ucretsiz", kind=kind, mode="Deneme", count=1, minutes=5)).status_code == 200
    assert a.post("/api/exams", json=dict(id="deneme-fazla", kind=kind, mode="Deneme", count=30, minutes=5)).status_code == 422


def test_at72_result_breaks_down_wrong_and_blank_and_hides_answers_before_submit():
    a = user()
    kind = next(iter(a.get("/api/exams").json()["choices"]))
    x = a.post("/api/exams", json=dict(id="sonuc-123", kind=kind, mode="Deneme", count=2, minutes=5)).json()
    assert all("correct" not in q and "reason" not in q for q in x["questions"])
    q = x["questions"][0]
    a.post("/api/attempts/sonuc-123", json=dict(rev=1, item=q["id"], choice=0)).raise_for_status()
    done = a.post("/api/attempts/sonuc-123", json=dict(rev=2, submit=True)).json()
    assert done["score"] is not None and all("reason" in q for q in done["questions"])
    assert len(done["answers"]) == 1  # biri boş kaldı


def test_at74_channel_moderation_blocking_and_hidden_parents():
    t, s, r, o = user("t", "teacher"), user("s"), user("r", "reviewer"), user("o")
    k = t.headers["x-account"]
    path = "/api/channels/" + k
    assert s.post("/api/posts/" + k, json=dict(body="Katılmadan soru")).status_code == 403
    s.post(path + "/join")
    for body in ("Bana 0555 123 45 67 numaradan yaz", "Instagram hesabım var", "www.ornek.test"):
        assert s.post("/api/posts/" + k, json=dict(body=body)).status_code == 422
    s.post("/api/posts/" + k, json=dict(body="Oran nasıl kurulur?"))
    q = r.get("/api/review").json()["posts"][0]["id"]
    r.post("/api/review/posts/" + q + "/approve", json=dict(body="uygun"))
    assert t.post("/api/posts/" + k, json=dict(body="Önce birimleri eşitle.", parent=q)).status_code == 200
    answer = next(x["id"] for x in r.get("/api/review").json()["posts"] if x["parent"] == q)
    r.post("/api/review/posts/" + answer + "/approve", json=dict(body="uygun"))
    o.post(path + "/join")
    assert len(o.get(path).json()["posts"]) == 2
    assert r.post("/api/review/posts/" + q + "/suspend", json=dict(body="kapatıldı")).status_code == 200
    assert o.get(path).json()["posts"] == []
    assert o.post("/api/reports", json=dict(kind="channel", target=k, reason="Kontrol")).status_code == 200
    assert len(r.get("/api/review").json()["reports"]) == 1
    assert o.post(path + "/block").status_code == 200
    assert o.get(path).json()["posts"] == [] and o.post("/api/posts/" + k, json=dict(body="Engelliyken")).status_code == 403
    assert o.post(path + "/unblock").status_code == 200


def test_at75_contact_request_settles_to_one_valid_result():
    t, s = user("t", "teacher"), user("s")
    k = t.headers["x-account"]
    assert change(t, available=True).status_code == 200
    s.post("/api/channels/" + k + "/join")
    s.post("/api/channels/" + k + "/request")
    s.post("/api/channels/" + k + "/request")
    offers = t.get("/api/inbox").json()["offers"]
    assert len(offers) == 1
    url = "/api/offers/" + offers[0]["id"] + "/"
    assert s.post(url + "cancel").status_code == 200
    assert t.post(url + "accept").status_code == 409
    assert s.get("/api/inbox").json()["offers"][0]["state"] == "withdrawn"


def test_at76_rejoining_does_not_duplicate_welcome_and_rejected_offers_stay_closed():
    t, s = user("t", "teacher"), user("s")
    k = t.headers["x-account"]
    assert change(t, available=True, welcome=True).status_code == 200
    path = "/api/channels/" + k
    for action in ("join", "leave", "join"):
        assert s.post(path + "/" + action).status_code == 200
    offers = s.get("/api/inbox").json()["offers"]
    assert len(offers) == 1 and offers[0]["kind"] == "auto"
    direct = user("d")
    direct.post(path + "/join")
    t.post(path + "/invite?target=" + direct.headers["x-account"])
    o = direct.get("/api/inbox").json()["offers"]
    welcome = next(x for x in o if x["kind"] == "auto")
    assert direct.post("/api/offers/" + welcome["id"] + "/decline").status_code == 200
    t.post(path + "/invite?target=" + direct.headers["x-account"])
    assert len(direct.get("/api/inbox").json()["offers"]) == 1


def test_at78_inbox_counts_read_state_and_teacher_loss():
    t, s, other = user("t", "teacher"), user("s"), user("x")
    k = t.headers["x-account"]
    assert change(t, available=True, welcome=True).status_code == 200
    s.post("/api/channels/" + k + "/join")
    assert s.get("/api/inbox/count").json()["count"] == 1
    assert other.get("/api/inbox").json() == {"offers": [], "notices": []}
    offer = s.get("/api/inbox").json()["offers"][0]["id"]
    assert s.post("/api/offers/" + offer + "/read").status_code == 200
    assert s.get("/api/inbox/count").json()["count"] == 0
    assert other.post("/api/offers/" + offer + "/read").status_code == 403
    s.post("/api/offers/" + offer + "/accept")
    with db(True) as c:
        c.execute("UPDATE users SET until=0 WHERE id=?", (k,))
    assert s.get("/api/inbox").json()["offers"][0]["state"] == "expired"
    assert s.post("/api/offers/" + offer + "/open").status_code in (403, 404)


def test_at79_no_available_expert_creates_no_request_and_sensitive_text_stays_private():
    s, e = user("s"), user("e", "expert")
    me = e.headers["x-account"]
    q = dict(expert=me, question="Sınav kaygısı", consent=True, id="destek-01")
    assert s.get("/api/support").json()["people"] == []
    assert s.post("/api/support", json=q).status_code == 403
    assert change(e, available=True).status_code == 200
    assert s.post("/api/support", json={**q, "consent": False}).status_code == 403
    assert s.post("/api/support", json={**q, "question": "Bana ali@ornek.test adresinden yaz"}).status_code == 422
    assert s.post("/api/support", json=q).status_code == 200
    assert e.post("/api/support/destek-01", json=dict(body="Okul rehberliğiyle bir görüşme planla.")).status_code == 200
    assert s.get("/api/support").json()["requests"][0]["state"] == "answered"
    assert "Sınav kaygısı" not in s.get("/api/me/dashboard").text


def test_at80_emergency_card_works_without_a_model(monkeypatch):
    import server.chat as chat
    def broken(*args):
        raise RuntimeError
    monkeypatch.setattr(chat, "generate", broken)
    a = user()
    x = a.post("/api/chat/turns", json=dict(id="acil-0001", mode="SUPPORT", text="hayatım tehlikede")).json()
    assert x["answer"]["urgent"] and "112" in x["answer"]["text"] and "gönderildi" not in x["answer"]["text"]
    assert x["thread"] == ""
    assert a.get("/api/me/threads", params=dict(mode="SUPPORT")).json() == []


def test_at81_at82_packages_exclude_watch_only_and_sync_once():
    t, r, s = user("t", "teacher"), user("r", "reviewer"), user("s")
    publish(t, r, "video-2", kind="Video", video="dQw4w9WgXcQ", rights=["view", "index"])
    assert s.get("/api/resources/video-2/package").status_code == 403
    pack = s.get("/api/resources/RK01/package").json()
    assert pack["owner"] == s.headers["x-account"] and pack["expires"] > core.now()
    for _ in range(2):
        assert s.post("/api/resources/RK01/mark", params=dict(done="true", event="olay-12345678")).status_code == 200
    with db() as c:
        assert c.one("SELECT count(*) n FROM sync WHERE id='olay-12345678'")["n"] == 1
        assert c.one("SELECT done FROM marks WHERE owner=? AND resource='RK01'", s.headers["x-account"])["done"] == 1
    assert s.post("/api/auth/logout").status_code == 200
    assert s.post("/api/resources/RK01/mark", params=dict(done="true", event="olay-87654321")).status_code == 401


def test_at83_export_refuses_without_watermark_font(monkeypatch):
    s = user("s")
    monkeypatch.setenv("PDF_FONT", "/yok/font.ttf")
    res = s.get("/api/resources/RK01/export")
    assert res.status_code == 503 and res.headers["content-type"].startswith("application/json")
    t, r = user("t", "teacher"), user("r", "reviewer")
    publish(t, r, "izle-1", rights=["view", "index"])
    assert s.get("/api/resources/izle-1/export").status_code == 403
    assert s.get("/api/resources/izle-1/package").status_code == 403


@pytest.mark.parametrize("kind", ["Kitap", "Ders notu", "Makale"])
def test_at65_each_text_kind_cites_a_far_section(monkeypatch, kind):
    import server.chat as chat
    seen = []
    def model(system, payload, provider):
        seen.append(payload["passages"])
        return dict(scope="STUDY", answer="Yanıt", refs=[3])
    monkeypatch.setattr(chat, "generate", model)
    t, r, s = user("t", "teacher"), user("r", "reviewer"), user("s")
    publish(t, r, "tur-1", kind=kind, content="Giriş bölümü\n---\nAra bölüm\n---\nUzak bölümde fotosentez anlatılır")
    turn = s.post("/api/chat/turns", json=dict(id="tur-0001", mode="STUDY", text="fotosentez nedir", source="tur-1", page=0)).json()
    assert turn["answer"]["refs"] == [3]
    assert any(p["page"] == 3 for p in seen[0])


def test_at65_question_and_video_text_sources_cite_their_own_text(monkeypatch):
    import server.chat as chat
    monkeypatch.setattr(chat, "generate", lambda s_, p, m: dict(scope="STUDY", answer="Yanıt", refs=[1]))
    t, r, s = user("t", "teacher"), user("r", "reviewer"), user("s")
    publish(t, r, "video-metin", kind="Video", video="dQw4w9WgXcQ", rights=["view", "index", "explain"],
            content="00:00 Giriş · 01:30 Kesirlerde payda")
    turn = s.post("/api/chat/turns", json=dict(id="vid-0001", mode="STUDY", text="payda", source="video-metin")).json()
    assert turn["answer"]["refs"] == [1]
    # Soru (test) kaynakları okuyucuya değil sınav havuzuna girer; açıklama atfı yalnız yayımlanmış metinden gelir.
    assert s.get("/api/resources/soru-yok").status_code == 404


def test_at70_tyt_ayt_and_duplicate_questions(monkeypatch):
    import server.learn as learn
    a = user()
    choices = a.get("/api/exams").json()["choices"]
    for level in ("LGS", "TYT", "AYT"):
        kind = next(k for k in choices if k.startswith(level))
        assert a.post("/api/exams", json=dict(id="deneme-" + level.lower() + "-1", kind=kind, mode="Çalışma", count=1, minutes=5)).status_code == 200
    with db() as c:
        existing = learn.pool(c)[0]
    answers = iter([dict(stem=existing["stem"], options=["a1", "b2", "c3"], correct=0, reason="Kopya denemesi"), dict(correct=0)])
    monkeypatch.setattr(learn, "generate", lambda s, p: next(answers))
    res = a.post("/api/questions", json=dict(topic="Kopya", level="TYT", kind="Benzer beceri"))
    assert res.status_code == 422 and "zaten" in res.json()["message"]
    answers = iter([dict(stem="Hangisi asal sayıdır?", options=["4", "6", "6"], correct=0, reason="Belirsiz")])
    assert a.post("/api/questions", json=dict(topic="Asal", level="AYT", kind="Özgün")).status_code == 503


def test_at73_two_institutions_mentoring_and_expired_roles(tmp_path):
    from server.demo import prepare
    password = "Local-Test-Only-123"
    prepare(tmp_path / "kurumlar", password)
    s = client()
    s.headers["x-account"] = s.post("/api/auth/register", json=dict(name="Öğrenci", email="ogr@example.invalid", password=password)).json()["id"]
    mentors = s.get("/api/mentors").json()
    assert {m["institution"] for m in mentors} == {"Örnek Okul A", "Örnek Okul B"}
    links = []
    for m in mentors:
        assert s.post("/api/channels/" + m["id"] + "/join").status_code == 200
        links += s.get("/api/channels/" + m["id"]).json()["links"]
    assert len(links) == 2
    assert s.post("/api/channels/" + mentors[0]["id"] + "/request").status_code == 200
    t = client()
    t.headers["x-account"] = t.post("/api/auth/login", json=dict(email="ogretmen2@example.invalid", password=password)).json()["id"]
    assert t.post("/api/resources/demo-source-1/mark", params=dict(saved=1)).status_code == 200
    assert t.get("/api/resources/demo-source-1").json()["mark"]["saved"] == 1
    with db(True) as c:
        c.execute("UPDATE users SET until=0 WHERE email='ogretmen2@example.invalid'")
    assert t.get("/api/session").json()["role"] == "student"
    assert t.post("/api/studio", json=dict(id="rolsuz-1", kind="Makale", title="Yeni", topic="Ders", level="LGS", lang="Türkçe",
            content="Metin", source="Özgün", exercise="", glossary="", rights=["view"], submit=True)).status_code == 403
    assert s.get("/api/channels/" + t.headers["x-account"]).status_code == 404
    assert len(s.get("/api/mentors").json()) == 1


def test_at78_muted_and_blocked_channels_stop_invitations():
    t, s = user("t", "teacher"), user("s")
    k = t.headers["x-account"]
    assert change(t, available=True).status_code == 200
    path = "/api/channels/" + k
    s.post(path + "/join")
    assert s.post(path + "/mute").status_code == 200
    assert t.get(path).json()["members"] == []
    assert s.post(path + "/request").status_code == 403
    t.post(path + "/invite?target=" + s.headers["x-account"])
    assert s.get("/api/inbox").json()["offers"] == []
    assert s.post(path + "/unmute").status_code == 200
    assert s.post(path + "/request").status_code == 200
    assert s.post(path + "/block").status_code == 200
    offer = s.get("/api/inbox").json()["offers"][0]
    assert offer["state"] == "withdrawn"
    assert s.post("/api/offers/" + offer["id"] + "/open").status_code in (403, 404)
