import json
from server import chat
from server.support_guidance import support_guidance, MATH, MOTIVATION, LEARNING, FOUNDATIONS
from tests.test_app import clean, user  # noqa: F401

def test_quiz_uses_private_deck_and_keeps_it_on_retry(monkeypatch):
    student=user("deck-owner")
    deck=dict(title="Meyveler",cards=[dict(front="apple",back="elma"),dict(front="pear",back="armut")])
    monkeypatch.setattr(chat,"generate",lambda *args:dict(scope="STUDY",answer="Hazır.",flashcards=deck))
    url="/api/chat/turns"
    saved=student.post(url,json=dict(id="first-deck",mode="STUDY",text="İngilizce flashcards")).json()
    ask=dict(id="quiz-again",mode="STUDY",text="Bu flashcardlardan quiz yap",thread=saved["thread"])
    assert student.post(url,json=ask).json()["answer"]["switchTo"]=="LEVEL"
    request=dict(id="quiz-words",mode="LEVEL",text="Bunu mənə quiz kimi ver",deck_turn="first-deck")
    assert user("outsider").post(url,json=request).status_code==404
    assert student.post(url,json={**request,"mode":"SUPPORT"}).status_code==422
    monkeypatch.setattr(chat,"generate",lambda *args:dict(scope="LEVEL",answer="Eksik."))
    failed=student.post(url,json=request).json()
    assert failed["state"]=="error"
    seen=[]
    def fake(prompt,payload,model):
        seen.append((prompt,payload))
        quiz=dict(title="Meyveler",questions=[dict(stem="apple?",options=["elma","armut"],correct=0,explanation="elma")])
        return iter([json.dumps(dict(scope="LEVEL",answer="Hazır",quiz=quiz))])
    monkeypatch.setattr(chat,"chunks",fake)
    request.pop("deck_turn")
    res=student.post("/api/chat/stream",json={**request,"retry":True,"thread":failed["thread"]})
    assert json.loads(res.text.splitlines()[-1])["turn"]["answer"]["quiz"]["title"]=="Meyveler"
    assert seen[0][1]["study_deck"]==deck and "study_deck" in seen[0][0]
    assert not seen[0][1]["history"]

def test_support_sources_and_consent(monkeypatch):
    monkeypatch.setenv("SUPPORT_AI","true")
    s=user("support-user")
    seen=[]
    def fake(prompt,payload,model):
        seen.append(prompt)
        return iter([json.dumps(dict(scope="SUPPORT",answer="Seni dinliyorum."))])
    monkeypatch.setattr(chat,"chunks",fake)
    for i in range(2):
        s.post("/api/chat/stream",json=dict(id="support-0"+str(i),mode="SUPPORT",text="Riyaziyyat dərsində narahatam",consent=bool(i)))
    assert len(seen)==1
    assert all(name in seen[0] for name,_,_ in MATH+FOUNDATIONS)
    assert all(name in support_guidance() for name,_,_ in MATH+MOTIVATION+LEARNING+FOUNDATIONS)
    assert "Barroso" in support_guidance("Evet",[["Matematik",""]])
    assert "Barroso" not in chat.system(chat.Turn(id="study-99",mode="STUDY",text="Matematik"))
