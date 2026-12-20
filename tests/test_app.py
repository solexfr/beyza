import pytest
from fastapi.testclient import TestClient
from server import core
from server.main import app
from server.core import db

@pytest.fixture(autouse=True)
def clean(tmp_path,monkeypatch):
    monkeypatch.setattr(core,"DATA",tmp_path)
    monkeypatch.setenv("OPENAI_API_KEY","")
    monkeypatch.setenv("ANTHROPIC_API_KEY","")
    core.init()

def client():
    return TestClient(app,base_url=core.ORIGIN,headers={"origin":core.ORIGIN,"x-beyza":"1"})

def user(name="a",role="student"):
    c=client()
    res=c.post("/api/auth/register",json={"name":name,"email":name+"@example.invalid","password":"example!987"})
    assert res.status_code==200,res.text
    c.headers["x-account"]=res.json()["id"]
    if role!="student":
        with db(True) as d:
            d.execute("UPDATE users SET role=?,until=? WHERE id=?",(role,core.now()+900,c.headers["x-account"]))
    return c

def change(a,**patch):
    u=a.get("/api/session").json()
    return a.patch("/api/me/profile",json={**u["profile"],"rev":u["rev"],**patch})

def test_auth():
    g=client()
    assert g.get("/api/session").json() is None
    assert g.get("/api/courses/K01").status_code==401
    assert "task" not in g.get("/api/public/featured").text
    a=user()
    assert change(a,name="  ").status_code==422
    assert change(a,role="teacher").status_code==422
    assert change(a,goal="K03").status_code==200
    assert change(a,rev=1).status_code==409
    assert a.get("/api/me/dashboard").json()["picks"][0]["id"]=="K03"
    assert a.post("/api/auth/logout",headers={"origin":"https://example.invalid"}).status_code==403
    assert a.post("/api/auth/logout").status_code==200
    assert a.get("/api/me/profile").status_code==401

def test_progress_and_help():
    a,b=user(),user("b")
    course="/api/courses/K01"
    for action in ["start","complete","complete","start","request","request"]:
        assert a.post(course+"/"+action).status_code==200
    assert a.get(course).json()["state"]==2
    assert b.get(course).json()["state"]==0
    rows=b.get(course).json()["requests"]
    assert len(rows)==1 and "owner" not in rows[0]
    url="/api/requests/"+rows[0]["id"]+"/"
    assert a.post(url+"0").status_code==403
    for _ in range(2): assert b.post(url+"0").status_code==200
    hints=a.get(course).json()["requests"][0]["hints"]
    assert len(hints)==1
    assert a.post(url+hints[0]["id"]).status_code==200
    assert b.get(course).json()["requests"][0]["hints"][0]["helpful"]
    assert a.post(url+"close").status_code==200
    assert b.post(url+"1").status_code==404

def test_resources():
    import pypdfium2 as pdf
    teacher,reviewer,student=user("t","teacher"),user("r","reviewer"),user("s")
    key="example-1"
    draft=dict(id=key,kind="Makale",title="Deneme",topic="Okuma",level="LGS",lang="Türkçe",content="Sayfa bir\n---\nSayfa iki",source="Özgün",exercise="Oku",glossary="ders",rights=["view","export"],submit=True)
    assert teacher.post("/api/studio",json=draft).status_code==200
    assert student.post("/api/studio",json=draft).status_code==403
    url="/api/resources/"+key
    assert student.get(url).status_code==404
    decision=dict(action="published",note="Kontrol edildi")
    assert teacher.post("/api/studio/"+key,json=decision).status_code==403
    assert reviewer.post("/api/studio/"+key,json=decision).status_code==200
    assert student.get(url+"/package").status_code==403
    file=student.get(url+"/export")
    assert file.status_code==200
    with pdf.PdfDocument(file.content) as doc:
        assert len(doc)==2
        for page in doc:
            assert page.get_textpage().get_text_bounded().count("Beyza")>=2
    assert teacher.post("/api/studio/"+key,json=dict(action="withdrawn",note="Geri al")).status_code==200
    assert student.get(url+"/export").status_code==404

def test_scan():
    from PIL import Image,ImageDraw,ImageFont
    from server.resources import scan
    import os
    font="C:/Windows/Fonts/arial.ttf" if os.name=="nt" else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    image=Image.new("RGB",(760,120),"white")
    ImageDraw.Draw(image).text((20,24),"Beyza matematik",font=ImageFont.truetype(font,48),fill="black")
    assert "matematik" in scan(image).lower()

def test_chat(monkeypatch):
    import server.chat as chat
    calls=[]
    def model(system,payload,provider):
        calls.append(payload)
        if len(calls)==1: raise TimeoutError
        return dict(scope="STUDY",answer="Örnek",course="K01",refs=[999])
    monkeypatch.setattr(chat,"generate",model)
    monkeypatch.setenv("SUPPORT_AI","false")
    a,b=user(),user("b")
    t=dict(id="message-1",mode="STUDY",text="Örnek?")
    post=lambda x:a.post("/api/chat/turns",json=x)
    first=post(t).json()
    assert first["state"]=="error"
    t["retry"]=True
    assert post(t).json()["state"]=="done"
    assert post(t).json()["answer"]["course"]=="K01" and len(calls)==2
    path="/api/threads/"+first["thread"]
    assert len(a.get(path).json()["rows"])==1
    assert b.get(path).status_code==404
    assert post(dict(t,id="message-2",source="RK01")).json()["answer"]["text"]==chat.unverified
    assert post(dict(t,id="message-3",mode="SUPPORT")).json()["thread"]==""
    assert post(dict(t,id="message-4",mode="SUPPORT",text="Acil tehlike")).json()["answer"]["urgent"]
    assert len(calls)==3
    assert a.delete(path).status_code==200
    assert post(t).status_code==409

def test_exam():
    a,b=user(),user("b","reviewer")
    kind=next(iter(a.get("/api/exams").json()["choices"]))
    spec=dict(kind=kind,id="exam-123",mode="Deneme",count=2,minutes=1)
    attempt=a.post("/api/exams",json=spec).json()
    assert attempt==a.post("/api/exams",json=spec).json() or attempt["id"]==spec["id"]
    item=attempt["questions"][0]["id"]
    assert "correct" not in attempt["questions"][0]
    path="/api/attempts/"+spec["id"]
    assert b.get(path).status_code==404
    body=dict(rev=1,item=item,choice=0)
    assert a.post(path,json=body).status_code==200
    assert a.post(path,json=body).status_code==409
    assert a.get(path).json()["answers"][item]==0
    with db(True) as c:c.execute("UPDATE attempts SET deadline=0")
    for _ in range(2):res=a.post(path,json=dict(rev=2,submit=True)).json()
    assert len(res["scores"])==1
    url="/api/appeals/exam-123"
    data=dict(item=item,reason="Kontrol isteği")
    assert a.post(url,json=data).status_code==200
    fix=dict(**data,answer=(res["questions"][0]["correct"]+1)%3)
    assert a.post(url,json=fix).status_code==403
    assert b.post(url,json=fix).status_code==200
    assert b.post(url,json=fix).status_code==409
    assert len(a.get(path).json()["scores"])==2

def test_plan_languages():
    a=user()
    data=dict(rev=0,steps=[dict(task="Öğren",resource="RK01")])
    assert a.post("/api/plans",json=data).status_code==200
    assert a.post("/api/plans",json=data).status_code==409
    for pair in ("Arapça-Türkçe","İngilizce-Türkçe"):
        for _ in range(2):assert a.post("/api/unit",params=dict(pair=pair,index=0,correct=True)).status_code==200
        assert len(a.get("/api/words",params=dict(pair=pair)).json())==1
    assert a.delete("/api/words",params=dict(pair="Arapça-Türkçe")).status_code==200
    assert len(a.get("/api/words",params=dict(pair="İngilizce-Türkçe")).json())==1

@pytest.mark.parametrize("age",["unknown","child","adult"])
@pytest.mark.parametrize("kind",["request","direct","auto"])
def test_offers(age,kind):
    t,s=user("t","teacher"),user("s")
    k=t.headers["x-account"]
    me=s.headers["x-account"]
    path="/api/channels/"+k+"/"
    with db(True) as c:
        c.execute("UPDATE users SET age=? WHERE id=?",(age,me))
        c.execute("UPDATE users SET contact='test@example.invalid' WHERE id=?",(k,))
    assert change(t,welcome=kind=="auto",available=True,share=True).status_code==200
    for _ in range(2):assert s.post(path+"join").status_code==200
    if kind=="request":assert s.post(path+"request").status_code==200
    if kind=="direct":assert t.post(path+"invite?target="+me).status_code==200
    inbox=s.get("/api/inbox").json()["offers"]
    assert len(inbox)==1 and "contact" not in inbox[0]
    url="/api/offers/"+inbox[0]["id"]+"/"
    if kind=="request":assert t.post(url+"accept").status_code==200
    assert s.post(url+"open").status_code==403
    assert s.post(url+"accept").status_code==200
    assert ("contact" in s.post(url+"open").json())==(age=="adult")
    if kind=="direct":assert t.post(url+"cancel").status_code==200
    elif kind=="auto":assert s.post(path+"leave").status_code==200
    else:
        with db(True) as c:c.execute("UPDATE users SET until=0 WHERE id=?",(k,))
    assert s.post(url+"open").status_code in (403,404)

def test_support_moderation():
    t,s,e,r=user("t","teacher"),user("s"),user("e","expert"),user("r","reviewer")
    assert change(e,available=True).status_code==200
    q=dict(expert=e.headers["x-account"],question="Motivasyon sorusu",consent=True,id="abcdefgh")
    assert s.post("/api/support",json=q).status_code==200
    assert not t.get("/api/support").json()["requests"]
    assert not r.get("/api/support").json()["requests"]
    assert len(e.get("/api/support").json()["requests"])==1
    assert s.post("/api/support/abcdefgh",json={"body":"İptal"}).status_code==200
    assert not e.get("/api/support").json()["requests"]
    k=t.headers["x-account"]
    path="/api/channels/"+k
    s.post(path+"/join")
    assert s.post("/api/posts/"+k,json=dict(body="a@example.invalid")).status_code==422
    assert s.post("/api/posts/"+k,json=dict(body="Kesir nedir?")).status_code==200
    assert not t.get(path).json()["posts"]
    key=r.get("/api/review").json()["posts"][0]["id"]
    assert r.post("/api/review/posts/"+key+"/approve",json=dict(body="uygun")).status_code==200
    assert t.get(path).json()["posts"][0]["body"]=="Kesir nedir?"

def test_recovery():
    c=client()
    data=dict(email="test@example.invalid",password="Testing123!",name="test")
    code=c.post("/api/auth/register",json=data).json()["recovery"]
    payload=dict(email=data["email"],password="Updated123!",code=code)
    b=client()
    assert b.post("/api/auth/recover",json=payload).status_code==200
    assert b.post("/api/auth/recover",json=payload).status_code==422
    assert c.get("/api/session").json() is None
    assert b.post("/api/auth/login",json=data).status_code==401
    assert b.post("/api/auth/login",json={**data,"password":payload["password"]}).status_code==200

def test_separate_inbox_read_state():
    teacher,student=user("teacher","teacher"),user("student")
    channel=teacher.headers["x-account"]
    assert change(teacher,available=True).status_code==200
    path="/api/channels/"+channel
    assert student.post(path+"/join").status_code==200
    assert student.post(path+"/request").status_code==200
    count=lambda c:c.get("/api/inbox/count").json()["count"]
    assert (count(teacher),count(student))==(1,0)
    assert student.post("/api/inbox/read").status_code==200
    assert count(teacher)==1
    offer=teacher.get("/api/inbox").json()["offers"][0]["id"]
    assert teacher.post("/api/offers/"+offer+"/read").status_code==200
    assert count(teacher)==0
    assert teacher.post("/api/offers/"+offer+"/accept").status_code==200
    assert (count(teacher),count(student))==(0,1)
    assert teacher.post("/api/inbox/read").status_code==200
    assert count(student)==1

def test_acceptance_examples(tmp_path):
    from server.demo import prepare
    password="Local-Test-Only-123"
    prepare(tmp_path/"examples",password)
    c=client()
    owner=c.post("/api/auth/login",json={"email":"ogretmen1@example.invalid","password":password}).json()["id"]
    c.headers["x-account"]=owner
    mentors=c.get("/api/mentors").json()
    assert len(mentors)==2 and all(x["name"].startswith("Örnek") for x in mentors)
    assert len(c.get("/api/support").json()["people"])==1
    assert c.get("/api/resources/demo-source-1/package").status_code==200
    assert c.get("/api/resources/demo-source-2/package").status_code==403
    assert c.get("/api/resources/demo-source-2/export").status_code==403

def test_profile_persists_for_only_its_owner():
    owner, other = user("profile-owner"), user("profile-other")
    original = owner.get("/api/me/profile").json()
    for invalid in ({"name": " "}, {"name": "x"*61}, {"minutes": 9}):
        assert change(owner, **invalid).status_code == 422
    assert owner.get("/api/me/profile").json()["rev"] == original["rev"]
    updates = dict(name="Yeni ad", goal="K02", level="LGS", minutes=15, reduced=True)
    assert change(owner, **updates).status_code == 200
    assert owner.post("/api/auth/logout").status_code == 200
    assert owner.post("/api/auth/login", json={"email":original["email"], "password":"example!987"}).status_code == 200
    stored = owner.get("/api/me/profile").json()
    assert stored["rev"] == original["rev"]+1
    assert all(stored["profile"][key] == value for key,value in updates.items())
    assert owner.get("/api/me/dashboard").json()["picks"][0]["id"] == "K02"
    profile = other.get("/api/me/profile").json()["profile"]
    assert (profile["name"],profile["goal"],profile["minutes"],profile["reduced"]) == ("profile-other","",0,False)

def test_password_change_preserves_only_current_session():
    owner = user("change-password")
    other = client()
    credentials = {"email":"change-password@example.invalid", "password":"example!987"}
    assert other.post("/api/auth/login", json=credentials).status_code == 200
    new_password = "changed!987"
    assert owner.post("/api/auth/password", json={"old":"wrong", "password":new_password}).status_code == 422
    assert other.get("/api/session").json() is not None
    assert owner.post("/api/auth/password", json={"old":credentials["password"], "password":new_password}).status_code == 200
    assert owner.get("/api/session").json() is not None
    assert other.get("/api/session").json() is None
    assert other.post("/api/auth/login",json=credentials).status_code == 401
    assert other.post("/api/auth/login",json={**credentials,"password":new_password}).status_code == 200
