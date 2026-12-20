from concurrent.futures import ThreadPoolExecutor
import json
from server import chat, credits, core
from tests.test_app import clean, user, client  # noqa: F401

url="/api/me/credits"

def test_gift_per_owner_per_day(monkeypatch):
    assert client().get(url).status_code==401
    s=user("gift")
    assert s.get(url).json()==dict(balance=250,claimed=False,bonus=0)
    with ThreadPoolExecutor(2) as pool:
        results=list(pool.map(lambda _:s.post(url+"/gift",json={}).json(),range(2)))
    assert sorted(r["bonus"] for r in results)==[0,20]
    assert s.get(url).json()["balance"]==270
    assert user("separate").get(url).json()["balance"]==250
    day=credits.today()
    monkeypatch.setattr(credits,"today",lambda:day+1)
    assert s.post(url+"/gift",json={}).json()["balance"]==290

def test_chat_cost_stream_retry_and_exhaustion(monkeypatch):
    s=user("price")
    def send(key,size=10):
        return s.post("/api/chat/stream",json=dict(id=key,mode="STUDY",text="a"*size))
    monkeypatch.setattr(chat,"chunks",lambda *args:iter(["bad"]))
    assert json.loads(send("broken-1").text.splitlines()[-1])["turn"]["state"]=="error"
    assert s.get(url).json()["balance"]==250
    monkeypatch.setattr(chat,"chunks",lambda *args:iter(['{"scope":"STUDY","answer":"Tamam."}']))
    for size,cost in [(10,5),(400,10),(1600,15)]:
        turn=json.loads(send("valid-"+str(size),size).text.splitlines()[-1])["turn"]
        assert turn["answer"]["credits"]==cost
        assert s.get("/api/threads/"+turn["thread"]).json()["rows"][0]["answer"]["credits"]==cost
    assert send("valid-10").status_code==200
    assert s.get(url).json()["balance"]==220
    monkeypatch.setattr(chat,"generate",lambda *args:dict(scope="STUDY",answer="Tamam."))
    response=s.post("/api/chat/turns",json=dict(id="deep-002",mode="STUDY",text="a"*1600,depth="Ayrıntılı"))
    assert response.json()["answer"]["credits"]==20
    assert s.get(url).json()["balance"]==200
    with core.db(True) as c:
        c.execute("UPDATE credits SET balance=5")
        key=credits.reserve(c,c.one("SELECT owner FROM credits")["owner"],5)
    assert send("no-credit").status_code==402
    with core.db(True) as c:
        credits.finish(c,key,False)
    assert send("no-credit").status_code==200
    assert s.get(url).json()["balance"]==0

def test_research_refund_and_header(monkeypatch):
    from server import sources
    s=user("web")
    def run():
        return s.post("/api/me/research",json=dict(query="Fizik",depth="deep"))
    monkeypatch.setattr(sources,"research_call",lambda a:1/0)
    assert run().status_code==503
    assert s.get(url).json()["balance"]==250
    monkeypatch.setattr(sources,"research_call",lambda a:[])
    assert run().headers["X-Credits-Used"]=="20"
    assert s.get(url).json()["balance"]==230
