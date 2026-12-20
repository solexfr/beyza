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
    parts = ['{"scope":"STUDY","answer": "2 + 3', ' = 5. Örnek', ': elma.", "course": null, "refs": []}']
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
    monkeypatch.setattr(chat, "chunks", lambda s, p, m: iter(['{"scope": "STUDY", "answer": "bak www.ornek.com"}']))
    s = user("s")
    ev = events(s.post("/api/chat/stream", json=dict(id="akis-0002", mode="STUDY", text="link ver")))
    assert ev[-1]["t"] == "end" and ev[-1]["turn"]["state"] == "error"
    assert not any(x["t"] == "d" for x in ev)
    monkeypatch.setattr(chat, "chunks", lambda s, p, m: iter(['{"scope": "STUDY", "answer": "Tamam."}']))
    ok = events(s.post("/api/chat/stream", json=dict(id="akis-0002", mode="STUDY", text="link ver", thread=ev[-1]["turn"]["thread"], retry=True)))
    assert ok[-1]["turn"]["state"] == "done" and ok[-1]["turn"]["answer"]["text"] == "Tamam."


def test_stream_requires_session_and_rejects_long_text():
    assert client().post("/api/chat/stream", json=dict(id="akis-0003", mode="STUDY", text="x")).status_code == 401
    assert user("s").post("/api/chat/stream", json=dict(id="akis-0004", mode="STUDY", text="x" * 2001)).status_code == 413


def test_quiz_stream_persists_complete_card_and_rejects_invalid_key(monkeypatch):
    import server.chat as chat
    quiz = {"title":"TYT Matematik","questions":[
        {"stem":"2 + 3?", "options":["4","5"], "correct":1, "explanation":"Toplam 5."},
        {"stem":"4 - 1?", "options":["3","2"], "correct":0, "explanation":"Fark 3."}]}
    monkeypatch.setattr(chat,"chunks",lambda *args: iter([json.dumps({"scope":"LEVEL","answer":"Başlayalım.","quiz":quiz})]))
    s=user("quiz")
    def ask(turn):
        return events(s.post("/api/chat/stream",json=dict(id=turn,mode="LEVEL",text="Matematik quiz hazırla")))
    result=ask("quiz-test-1")
    assert any(e["t"]=="quiz" for e in result)
    turn=result[-1]["turn"]
    assert turn["answer"]["quiz"]==quiz
    assert s.get("/api/threads/"+turn["thread"]).json()["rows"][0]["answer"]["quiz"]==quiz
    quiz["questions"][1]["correct"]=2
    assert ask("quiz-test-2")[-1]["turn"]["state"]=="error"

def test_quiz_review_is_private_and_repeatable(monkeypatch):
    import server.chat as chat
    q=dict(stem="2 + 3?",skill="Toplama",options=["4","5"],correct=1,explanation="5",feedback=["Bir eksik saymış olabilirsin.","Doğru."])
    quiz=dict(title="Matematik",questions=[q,q,q])
    monkeypatch.setattr(chat,"chunks",lambda *args: iter([json.dumps(dict(scope="LEVEL",answer="Başla",quiz=quiz))]))
    s=user("review")
    turn=events(s.post("/api/chat/stream",json=dict(id="review-1",mode="LEVEL",text="quiz")))[-1]["turn"]
    request=dict(turn=turn["id"],thread=turn["thread"],picks=[0,1,None])
    url="/api/chat/quiz-review"
    assert user("other").post(url,json=request).status_code==403
    assert s.post(url,json={**request,"picks":[2,1,None]}).status_code==422
    result=s.post(url,json=request).json()
    assert "Bir eksik" in result["text"] and "sorular: 3" in result["text"]
    assert s.post(url,json=request).json()==result
    assert s.get("/api/threads/"+turn["thread"]).json()["rows"][0]["answer"]["review"]==result
    assert "eksik görünmüyor" in chat.review_text(quiz,[1,1,1])
    assert "yanıt yok" in chat.review_text(quiz,[None]*3)


def test_homework_uses_guidance_and_hides_raw_answer(monkeypatch):
    import server.chat as chat
    s=user("tutor")
    def fake(prompt,payload,model):
        assert chat.TUTOR_RULE in prompt
        return iter([json.dumps(dict(scope="STUDY",answer="42",method="Çarpma",hint="Grupları say.",attempt="Kaç grup var?"))])
    monkeypatch.setattr(chat,"chunks",fake)
    reply=events(s.post("/api/chat/stream",json=dict(id="tutor-100",mode="STUDY",text="Ödevimi yap")))
    assert not any(e["t"]=="d" for e in reply)
    assert reply[-1]["turn"]["answer"]["text"]=="Çarpma\n\nGrupları say.\n\nKaç grup var?"


def test_study_flashcards_stream_history_and_retry(monkeypatch):
    import server.chat as chat
    deck=dict(title="Hücre",cards=[dict(front="Çekirdek",back="DNA içerir."),dict(front="Ribozom",back="Protein üretir.")])
    def fake(prompt,payload,model):
        assert chat.FLASHCARD_FORMAT in prompt
        data=json.dumps(dict(scope="STUDY",answer="Kartlar hazır.",flashcards=deck))
        return iter(data[i:i+7] for i in range(0,len(data),7))
    monkeypatch.setattr(chat,"chunks",fake)
    s=user("deck")
    def ask(key,**kwargs):
        return events(s.post("/api/chat/stream",json=dict(id=key,mode="STUDY",text="Hücre için flashcards hazırla",**kwargs)))
    result=ask("cards-101")
    assert [e["t"] for e in result].count("flashcards")==1
    turn=result[-1]["turn"]
    assert turn["answer"]["flashcards"]==deck
    assert s.get("/api/threads/"+turn["thread"]).json()["rows"][0]["answer"]["flashcards"]==deck
    deck["cards"][0]["back"]=" "
    failed=ask("cards-102")[-1]["turn"]
    assert failed["state"]=="error"
    deck["cards"][0]["back"]="DNA içerir."
    assert ask("cards-102",thread=failed["thread"],retry=True)[-1]["turn"]["answer"]["flashcards"]==deck

def test_flashcard_scope_and_homework():
    import server.chat as chat
    for text in ["Yaddaş kartları hazırla","flash cards","Çalışma kartları","flashcard hazırla"]:
        assert chat.suggested_mode(text)=="STUDY"
    raw=dict(scope="STUDY",answer="hazır",flashcards=dict(title="Konu",cards=[dict(front="A",back="B")]))
    for mode in ("LEVEL","SUPPORT"):
        assert chat.finalize(chat.Turn(id="deck-001",mode=mode,text="kart"),{},raw)["switchTo"]=="STUDY"
    homework=chat.Turn(id="deck-002",mode="STUDY",text="Ödevimi flashcard yap")
    assert "flashcards" not in chat.finalize(homework,{},raw)
