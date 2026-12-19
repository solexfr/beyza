"""Sohbet akışı (/api/chat/stream): parça parça yanıt, son doğrulama ve kayıt. Yalnız sentetik hesaplar."""
import json
from server.provider import AnswerTap
from tests.test_app import clean, client, user  # noqa: F401  (fixture yeniden kullanılır)


def events(res):
    return [json.loads(x) for x in res.text.splitlines() if x.strip()]


def test_answer_tap_decodes_partial_json_string():
    tap, out = AnswerTap(), ""
    for part in ['{"ans', 'wer": "Merhaba', ' dünya\\', 'n\\"tırnak\\" \\u00e7', 'ok", "refs": []}']:
        out += tap.feed(part)
    assert out == 'Merhaba dünya\n"tırnak" çok'
    assert tap.closed and json.loads(tap.raw)["answer"] == out


def test_stream_sends_deltas_then_saved_turn(monkeypatch):
    import server.chat as chat
    parts = ['{"answer": "2 + 3', ' = 5. Örnek', ': elma.", "course": null, "refs": []}']
    monkeypatch.setattr(chat, "chunks", lambda s, p, m: iter(parts))
    s = user("s")
    res = s.post("/api/chat/stream", json=dict(id="akis-0001", mode="STUDY", text="2+3", depth="Kısa"))
    assert res.status_code == 200 and res.headers["content-type"].startswith("application/x-ndjson")
    ev = events(res)
    deltas = [e["v"] for e in ev if e["t"] == "d"]
    assert len(deltas) == 3 and "".join(deltas) == "2 + 3 = 5. Örnek: elma."
    assert ev[0]["t"] == "start" and ev[0]["thread"]
    end = ev[-1]
    assert end["turn"]["thread"] == ev[0]["thread"]
    assert end["t"] == "end" and end["turn"]["state"] == "done" and end["turn"]["answer"]["text"] == "2 + 3 = 5. Örnek: elma."
    thread = end["turn"]["thread"]
    assert s.get("/api/threads/" + thread).json()["rows"][0]["answer"]["text"] == "2 + 3 = 5. Örnek: elma."
    # aynı kimlikle tekrar: sağlayıcıya gitmeden kayıtlı yanıt döner
    again = events(s.post("/api/chat/stream", json=dict(id="akis-0001", mode="STUDY", text="2+3", thread=thread)))
    assert [e["t"] for e in again] == ["end"]


def test_stream_invalid_output_ends_as_error_and_can_retry(monkeypatch):
    import server.chat as chat
    monkeypatch.setattr(chat, "chunks", lambda s, p, m: iter(['{"answer": "bak www.ornek.com"}']))
    s = user("s")
    ev = events(s.post("/api/chat/stream", json=dict(id="akis-0002", mode="STUDY", text="link ver")))
    assert ev[-1]["t"] == "end" and ev[-1]["turn"]["state"] == "error"
    monkeypatch.setattr(chat, "chunks", lambda s, p, m: iter(['{"answer": "Tamam."}']))
    ok = events(s.post("/api/chat/stream", json=dict(id="akis-0002", mode="STUDY", text="link ver", thread=ev[-1]["turn"]["thread"], retry=True)))
    assert ok[-1]["turn"]["state"] == "done" and ok[-1]["turn"]["answer"]["text"] == "Tamam."


def test_stream_requires_session_and_rejects_long_text():
    assert client().post("/api/chat/stream", json=dict(id="akis-0003", mode="STUDY", text="x")).status_code == 401
    assert user("s").post("/api/chat/stream", json=dict(id="akis-0004", mode="STUDY", text="x" * 2001)).status_code == 413
