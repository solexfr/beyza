"""Kişisel kaynaklar ve panel sohbet geçmişi. Yalnız sentetik hesaplar, dış ağ kullanılmaz."""
import pytest
from server.core import db, now
from tests.test_app import clean, client, user  # noqa: F401  (fixture yeniden kullanılır)


def test_note_crud_and_owner_isolation():
    a, b = user("a"), user("b")
    n = a.post("/api/me/sources", json=dict(kind="note", title="Kesirler", body="Pay üstte, payda altta.")).json()
    assert n["kind"] == "note" and n["size"] == len("Pay üstte, payda altta.")
    assert [x["id"] for x in a.get("/api/me/sources").json()] == [n["id"]]
    assert b.get("/api/me/sources").json() == []
    assert b.get("/api/me/sources/" + n["id"]).status_code == 404
    assert b.delete("/api/me/sources/" + n["id"]).status_code == 404
    assert a.put("/api/me/sources/" + n["id"], json=dict(title="Kesir notu", body="Güncel")).json()["title"] == "Kesir notu"
    assert a.get("/api/me/sources/" + n["id"]).json()["body"] == "Güncel"
    assert a.delete("/api/me/sources/" + n["id"]).status_code == 200
    assert a.get("/api/me/sources").json() == []
    assert client().get("/api/me/sources").status_code == 401


def test_file_source_comes_from_ready_upload_job():
    a = user("a")
    me = a.get("/api/session").json()["id"]
    with db(True) as c:
        c.execute("INSERT INTO jobs VALUES('job-1',?,'working','',?)", (me, now() + 600))
        c.execute("INSERT INTO jobs VALUES('job-2',?,'ready','Hücre zarı seçici geçirgendir.',?)", (me, now() + 600))
    assert a.post("/api/me/sources", json=dict(kind="file", title="biyoloji.pdf", job="job-1")).status_code == 409
    assert a.post("/api/me/sources", json=dict(kind="file", title="x", job="yok")).status_code == 404
    f = a.post("/api/me/sources", json=dict(kind="file", title="biyoloji.pdf", job="job-2", body="istemci metni yok sayılır")).json()
    assert a.get("/api/me/sources/" + f["id"]).json()["body"] == "Hücre zarı seçici geçirgendir."
    assert a.put("/api/me/sources/" + f["id"], json=dict(title="x", body="y")).status_code == 422


@pytest.mark.parametrize("url", ["http://127.0.0.1:8000/api/session", "http://localhost/", "http://10.0.0.5/", "http://169.254.169.254/latest", "ftp://example.com/x", "dosya"])
def test_website_source_rejects_private_and_invalid_addresses(url):
    assert user("a").post("/api/me/sources/url", json=dict(url=url)).status_code == 422


def test_chat_uses_only_selected_own_sources(monkeypatch):
    import server.chat as chat
    seen = {}
    def fake(system, payload, model):
        seen.update(system=system, payload=payload)
        return dict(scope="STUDY", answer="Notuna göre payda alttadır.")
    monkeypatch.setattr(chat, "generate", fake)
    a, b = user("a"), user("b")
    n = a.post("/api/me/sources", json=dict(kind="note", title="Kesir", body="Payda kesir çizgisinin altındaki sayıdır.")).json()
    t = a.post("/api/chat/turns", json=dict(id="kaynakli-01", mode="STUDY", text="payda nedir", notes=[n["id"]])).json()
    assert t["state"] == "done"
    assert seen["payload"]["sources"][0]["source"] == "Kesir" and "altındaki" in seen["payload"]["sources"][0]["passage"]
    assert "kaynak parçaları" in seen["system"]
    assert b.post("/api/chat/turns", json=dict(id="kaynakli-02", mode="STUDY", text="payda", notes=[n["id"]])).status_code == 404


def test_thread_history_lists_all_modes_with_time():
    import server.chat as chat
    a = user("a")
    chat_gen = chat.generate
    try:
        modes = iter(["STUDY", "LEVEL"])
        chat.generate = lambda s, p, m: dict(scope=next(modes), answer="Tamam.")
        a.post("/api/chat/turns", json=dict(id="gecmis-0001", mode="STUDY", text="Kesirler"))
        a.post("/api/chat/turns", json=dict(id="gecmis-0002", mode="LEVEL", text="Seviyem"))
    finally:
        chat.generate = chat_gen
    rows = a.get("/api/me/threads").json()
    assert {r["mode"] for r in rows} == {"STUDY", "LEVEL"} and all(r["updated"] for r in rows)
    assert [r["title"] for r in a.get("/api/me/threads?mode=LEVEL").json()] == ["Seviyem"]


def test_research_validates_and_returns_results(monkeypatch):
    import server.sources as sources
    monkeypatch.setattr(sources, "research_call", lambda a: [dict(title="Fotosentez", url="https://ornek.edu.tr/f", summary="Özet", site="ornek.edu.tr")])
    a = user("a")
    assert a.post("/api/me/research", json=dict(query="x")).status_code == 422
    r = a.post("/api/me/research", json=dict(query="fotosentez", scope="academic", depth="deep")).json()
    assert r["results"][0]["site"] == "ornek.edu.tr"


def test_result_text_removes_nested_tracking_links():
    from server.sources import result_text
    url="https://www.osym.gov.tr/yks?utm_source=openai"
    assert result_text(f"[ÖSYM – YKS]({url})")=="ÖSYM – YKS"
    assert result_text(rf"Kitapçıklar. ([osym.gov.tr]\([{url}]({url})))&#x20;")=="Kitapçıklar."
    assert result_text(f"Metin ([{url}]({url}))")=="Metin"
