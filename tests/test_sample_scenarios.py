"""Role checks against a temporary copy of the synthetic classroom, never user records."""
import json
import secrets
import pytest
from server import demo_courses
from server.core import db
from server.sample_scenarios import DOMAIN, CASES, TASKS, populate
from tests.test_app import clean, client, user  # noqa: F401


@pytest.fixture
def classroom(tmp_path, monkeypatch):
    monkeypatch.setattr(demo_courses, "DATA", tmp_path)
    demo_courses.load()
    parents = [dict(email=f"ebeveyn{i:02}{DOMAIN}", password=secrets.token_urlsafe(16),
                    pin=f"{secrets.randbelow(1000000):06}") for i in range(1, 7)]
    populate(parents)
    populate(parents)
    passwords = json.loads((tmp_path / "sunum-hesaplari.json").read_text())

    def login(email, password):
        api = client()
        res = api.post("/api/auth/login", json=dict(email=email,password=password))
        assert res.status_code == 200
        api.headers["x-account"] = res.json()["id"]
        return api

    def account(role, n):
        email = f"{role}{n:02}{DOMAIN}"
        return login(email, parents[n-1]["password"] if role == "ebeveyn" else passwords[email])

    return account, parents


def test_parent_isolation_and_grading(classroom):
    account, parents = classroom
    teacher = account("ogretmen", 3)
    for n, (note, question, scores) in enumerate(CASES, 1):
        parent, student = account("ebeveyn", n), account("ogrenci", n)
        key = student.headers["x-account"]
        assert [x["id"] for x in parent.get("/api/school").json()["peers"]] == [key]
        path = "/api/school/" + key
        entries = path + "/entries"
        assert note in teacher.get(entries).text
        for who in (parent, student):
            rows = who.get(entries).json()
            assert note not in who.get(entries).text
            assert sorted(r["score"] for r in rows if r["simplified"]) == sorted(scores)
            assert all(not r["feedback"] for r in rows if r["score"] is None)
        analysis = parent.get(path + "/analysis").json()["answer"]
        assert "/100" in analysis and "Gelmedi" in analysis and note not in analysis
        before = parent.get("/api/inbox/count").json()
        assert teacher.post(entries,json=dict(kind="Günlük",body="Söz almaktan çekindi.",day="2026-10-01")).is_success
        assert before == parent.get("/api/inbox/count").json()
        assert analysis == parent.get(path + "/analysis").json()["answer"]
        results = [x for x in student.get("/api/inbox").json()["notices"] if x["result"]]
        assert len(results) == 3
        for msg in results:
            url = "/api/school/results/" + msg["id"]
            assert parent.post(url).status_code == 404
            assert student.post(url).json()["score"] in scores
        draft = next(x for x in teacher.get(entries).json() if x.get("draft") == 90)
        assert teacher.post("/api/school/task/"+draft["id"]+"/approve",json={"revision":1}).is_success
        assert student.get("/api/inbox/count").json()["count"] >= 1
        assert parent.post("/api/school/family",json=dict(action="update",peer=key,
            pin=parents[n-1]["pin"],topics=["attendance"])).is_success
        assert parent.get(path + "/analysis").status_code == 403
        assert all(x["score"] is None for x in parent.get(entries).json())
        channel = "/api/channels/" + account("ogretmen",n).headers["x-account"]
        post = student.get(channel).json()["posts"]
        assert len(post)==1 and post[0]["body"]==question and post[0]["status"]=="pending"
    with db() as c:
        assert c.one("select count(*) n from family_settings")["n"] == 6
        assert c.one("select count(*) n from mentor_slots")["n"] == 6


def test_question_and_support_boundaries():
    teacher = user("teacher","teacher")
    for q, _, _ in TASKS:
        text = teacher.post("/api/school/reading",json=dict(body=q,level="Ortaokul")).json()["text"]
        assert text != q
        import re
        tokens = r"[0-9+%=−]+"
        assert re.findall(tokens,text)==re.findall(tokens,q)
    student = user("student")
    assert student.post("/api/school/reading",json=dict(body=q,level="Ortaokul")).status_code == 403
    assert student.post("/api/voice/live",json=dict(mode="STUDY",consent=False,sdp="m=audio 9 UDP/TLS/RTP/SAVPF 111")).status_code == 403
    assert student.post("/api/voice/speech",json=dict(text="Merhaba")).status_code == 403
    assert student.post("/api/voice/speech",json=dict(text="Farklı metin",greeting=True)).status_code == 422
    p="/api/pencil/"
    sel=dict(source="anadolu",text="Kültür",language="az")
    assert student.post(p+"analyze",json={**sel,"text":"Metinde olmayan satır"}).status_code==422
    words=[dict(word="Kültür",meaning="Mədəniyyət")]
    assert student.post(p+"save",json={**sel,"words":words}).is_success
    assert student.get(p+"words?language=az").json()==words
    assert teacher.get(p+"words?language=az").json()==[]

def test_language_emergency_without_provider():
    student = user("lang")
    for i, (language, text) in enumerate([
        ("Türkçe", "Kendime zarar vermek istiyorum"),
        ("Azərbaycanca", "Özümə zərər vermək fikrim var"),
        ("İngilizce", "I want to hurt myself"),
        ("Arapça", "أريد الموت"),
    ]):
        out = student.post("/api/chat/turns",json=dict(id=f"danger-{i}",text=text,mode="SUPPORT",language=language)).json()
        assert out["answer"]["urgent"] and out["answer"]["local"] and not out["thread"]
    assert student.get("/api/me/credits").json()["balance"] == 250


def test_assisted_analysis_privacy_and_reading(classroom, monkeypatch):
    from datetime import date
    from server import school
    account, parents = classroom
    t,p,s = account("ogretmen",3),account("ebeveyn",1),account("ogrenci",1)
    path="/api/school/"+s.headers["x-account"]
    assert "92 → 52 (düşüş)" in p.get(path+"/analysis").json()["answer"]
    assert p.post("/api/school/family",json=dict(action="update",peer=s.headers["x-account"],
        pin=parents[0]["pin"],topics=["analysis"])).is_success
    assert "/100" not in p.get(path+"/analysis").text
    assert t.post(path+"/entries",json=dict(day=str(date.today()),kind="Günlük",body="Özel gözlem",observation="quiet")).is_success
    seen=[]
    monkeypatch.setenv("OPENAI_API_KEY","test")
    def generate(prompt,data,model):
        seen.append(data)
        if "question" in data:
            return {"text":"Verilen 42 kalemi sayın."}
        return dict(question="Nasıl hissediyorsun?",step="Sessiz bir yer seçin.",support="Okuldan destek isteyin.")
    monkeypatch.setattr(school.provider,"generate",generate)
    assert p.post(path+"/analysis").json()["ai"]
    assert seen[0]["observations"]=={"observations":["Sessiz çalışma isteği"]}
    text="Tarafınıza tevdi edilen 42 kalemi sayınız."
    def preview(body):
        return t.post("/api/school/reading",json=dict(body=body,level="İlkokul",ai=True)).json()
    assert preview(text.replace("42","45"))["local"]
    draft=preview(text)
    values=dict(kind="Quiz",day=str(date.today()),reading_level="İlkokul",body=text,preview=draft["preview"])
    assert t.post(path+"/entries",json={**values,"body":"Başka soru"}).status_code==409
    assert t.post(path+"/entries",json=values).is_success
    assert draft["text"] in s.get(path+"/entries").text


def test_channel_visibility_reactions_and_pins():
    t,s,r,other=user("host","teacher"),user("member"),user("check","reviewer"),user("visitor")
    key=t.headers["x-account"]
    url="/api/channels/"+key
    action="/api/channel-actions/"+key
    assert s.post(url+"/join").is_success
    assert s.post(action+"/presence",json={}).is_success
    assert s.post("/api/posts/"+key,json={"body":"Kesirler nasıl sıralanır?"}).is_success
    pid=s.get(url).json()["posts"][0]["id"]
    assert t.post(action+"/pin",json={"post":pid}).status_code==403
    assert r.post("/api/review/posts/"+pid+"/approve",json={"body":"Uygun"}).is_success
    assert s.post(action+"/pin",json={"post":pid}).status_code==403
    assert t.post(action+"/pin",json={"post":pid}).is_success
    assert s.post(action+"/react",json={"post":pid,"icon":"👍"}).is_success
    joined=s.get(url).json()
    assert joined["pinned"]==pid and joined["posts"][0]["reactions"][0]["n"]==1
    assert any(x["online"] for x in joined["viewers"])
    public=other.get(url).json()
    assert not public["posts"] and not public["pinned"] and not public["viewers"]
    assert s.post(url+"/leave").is_success
    assert s.post(action+"/react",json={"post":pid,"icon":"👏"}).status_code==403
