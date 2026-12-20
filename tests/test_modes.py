"""Yanıt modları: her modun kendi sistem talimatı var, mod sohbetle saklanır, yanıt dili sağlayıcıya gider."""
import json
from server.chat import MODES
from tests.test_app import clean, client, user  # noqa: F401  (fixture yeniden kullanılır)


def test_each_mode_has_own_distinct_prompt():
    assert set(MODES) == {"LEVEL", "SUPPORT", "STUDY"}
    prompts = [p for _, p in MODES.values()]
    assert len(set(prompts)) == 3
    assert "seviye" in MODES["LEVEL"][1].casefold() and "tek kısa soru" in MODES["LEVEL"][1].casefold()
    assert "terapist" in MODES["SUPPORT"][1] and "112" in MODES["SUPPORT"][1] and "kariyer" in MODES["SUPPORT"][1].casefold()
    assert "ders" in MODES["STUDY"][1].casefold()


def test_mode_prompt_and_language_reach_provider_and_mode_is_saved(monkeypatch):
    import server.chat as chat
    seen = []

    def fake(system, payload, model):
        seen.append((system, payload))
        return iter([json.dumps(dict(scope=mode, answer="Tamam.", course=None, refs=[]))])

    monkeypatch.setattr(chat, "chunks", fake)
    s = user("s")
    for i, mode in enumerate(("LEVEL", "STUDY")):
        res = s.post("/api/chat/stream", json=dict(id=f"mod-000{i}", mode=mode, text="Merhaba", language="İngilizce"))
        assert res.status_code == 200
        end = [json.loads(x) for x in res.text.splitlines() if x.strip()][-1]
        assert end["t"] == "end" and end["turn"]["state"] == "done"
        assert s.get("/api/threads/" + end["turn"]["thread"]).json()["mode"] == mode
    assert MODES["LEVEL"][1] in seen[0][0] and MODES["STUDY"][1] not in seen[0][0]
    assert MODES["STUDY"][1] in seen[1][0]
    assert seen[0][1]["language"] == "İngilizce"
    listed = {t["mode"] for t in s.get("/api/me/threads").json()}
    assert listed == {"LEVEL", "STUDY"}


def test_mode_boundaries_before_provider_and_on_generated_response(monkeypatch):
    import server.chat as chat
    s = user("modecheck")
    cases = [
        ("LEVEL","Kesirleri bana anlat","STUDY"),
        ("STUDY","YKS matematik quiz hazırla","LEVEL"),
        ("SUPPORT","Bana bir test hazırla","LEVEL"),
        ("LEVEL","Sınav kaygısı yaşıyorum","SUPPORT"),
        ("SUPPORT","Bu soruyu çöz","STUDY"),
        ("STUDY","Kariyer planımı konuşalım","SUPPORT"),
    ]
    for i,(mode,text,target) in enumerate(cases):
        data=dict(id=f"boundary-{i}",mode=mode,text=text)
        answer=s.post("/api/chat/turns",json=data).json()["answer"]
        assert answer["switchTo"]==target and answer["local"]
    assert not s.get("/api/me/threads").json()
    monkeypatch.setattr(chat,"chunks",lambda *args:iter(['{"scope":"STUDY","answer":"Ders içeriği"}']))
    response=s.post("/api/chat/stream",json=dict(id="boundary-stream",mode="LEVEL",text="Bir örnek lütfen"))
    events=[json.loads(line) for line in response.text.splitlines()]
    assert not any(e["t"]=="d" for e in events)
    assert events[-1]["turn"]["answer"]["switchTo"]=="STUDY"
    assert chat.suggested_mode("42") is None
