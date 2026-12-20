from .test_app import clean, client


def test_school_lifecycle():
    accounts = {}
    for role in ("teacher","parent","student"):
        c = client()
        res = c.post("/api/auth/register",json=dict(name=role,email=role+"@example.invalid",password="school-demo123",school_role=role))
        assert res.status_code == 200
        c.headers["x-account"] = res.json()["id"]
        accounts[role] = c
        assert c.get("/api/school").json()["role"] == role
    teacher,parent,student = (accounts[k] for k in ("teacher","parent","student"))
    path = "/api/school/"+student.headers["x-account"]
    entries = path+"/entries"
    assert parent.get(entries).status_code == 403
    for role in ("teacher","parent"):
        assert student.post("/api/school/links",json={"email":role+"@example.invalid"}).status_code == 200
    family="/api/school/family"
    assert parent.get(entries).status_code==403
    approval=dict(action="accept",peer=student.headers["x-account"],pin="246810",topics=["grades","attendance","tasks","analysis"])
    assert parent.post(family,json=approval).status_code==200
    assert student.post("/api/inbox/read").status_code==200
    original='“Hesaplayınız” ifadesini değiştirmeden 3,5 kg ile en az %20 artışı hesaplayınız.'
    preview=teacher.post("/api/school/reading",json=dict(body=original,level="İlkokul")).json()
    assert preview["text"]=='“Hesaplayınız” ifadesini değiştirmeden 3,5 kg ile en az %20 artışı hesaplayın.'
    for kind,body in (("Quiz","Soru"),("Günlük","Özel gözlem"),("Devam","Katıldı")):
        assert teacher.post(entries,json=dict(kind=kind,body=body,day="2026-12-10")).status_code == 200
    rows = parent.get(entries).json()
    assert len(rows)==2 and "Özel gözlem" not in parent.get(entries).text
    task = "/api/school/task/"+next(x["id"] for x in rows if x["kind"]=="Quiz")
    assert student.post(task+"/answer",json={"answer":"Yanıt"}).status_code == 200
    assert teacher.post(task+"/grade",json={"score":80,"feedback":"Kontrol et."}).status_code == 200
    assert next(x for x in student.get(entries).json() if x["kind"]=="Quiz")["score"] is None
    assert "Kontrol et." not in student.get(entries).text
    assert "Kontrol et." not in parent.get(entries).text
    assert student.get("/api/inbox/count").json()["count"]==0
    assert student.post(task+"/answer",json={"answer":"Yeni"}).status_code==409
    assert student.post(task+"/approve",json={"revision":1}).status_code==403
    for _ in range(2):
        assert teacher.post(task+"/approve",json={"revision":1}).status_code==200
    assert student.get("/api/inbox/count").json()["count"]==1
    notice=student.get("/api/inbox").json()["notices"][0]["id"]
    recap="/api/school/results/"+notice
    assert parent.post(recap).status_code==404
    assert student.post(recap).json()["score"]==80
    assert student.get("/api/inbox/count").json()["count"]==0
    for day,score in (("2026-12-11",85),("2026-12-12",90)):
        assert teacher.post(entries,json=dict(kind="Not",body="Ders",day=day,score=score)).status_code == 200
    summary = parent.get(path+"/analysis").json()["answer"]
    assert "Quiz · 80.0/100" in summary and "Not · 87.5/100 · 85 → 90 (artış)" in summary
    assert "+5.00" in summary
    assert student.delete("/api/school/links/"+parent.headers["x-account"]).status_code == 403
    assert student.post(family,json={**approval,"peer":parent.headers["x-account"],"action":"update"}).status_code==403
    assert parent.post(family,json={**approval,"pin":"000000","action":"update"}).status_code==422
    assert parent.post(family,json={**approval,"action":"update","topics":["attendance"]}).status_code==200
    assert parent.get(path+"/analysis").status_code==403
    assert [r["kind"] for r in parent.get(entries).json()]==["Devam"]
    remove=dict(peer=parent.headers["x-account"],action="remove")
    assert student.post(family,json=remove).status_code==422
    assert student.post(family,json={**remove,"pin":"246810"}).status_code==200
    assert parent.get(path+"/analysis").status_code == 403

    month="/api/school/calendar/month/2026-12"
    assert teacher.get(month).json()["people"][0]["name"]=="student"
    change=dict(student=student.headers["x-account"],day="2026-12-12",previous=None,value="9")
    endpoint="/api/school/calendar/save"
    def save(actor, **updates):
        return actor.post(endpoint,json={"changes":[{**change,**updates}]})
    assert save(teacher).status_code==200
    assert student.get(month).json()["cells"][0]["value"]=="9"
    assert student.get(month).json()["people"][0]["name"]=="teacher"
    assert save(student,value="10").status_code==403
    assert save(teacher,value="11").status_code==422
    assert save(teacher,value="Gelmedi").status_code==409
    assert save(teacher,previous="9",value="Derste").status_code==200
    assert save(teacher,previous="Derste",value="Gelmedi").status_code==200
    assert save(teacher,previous="Gelmedi",value=None).status_code==200
    assert student.get(month).json()["cells"]==[]

    assert save(teacher,subject="Matematik").status_code==200
    assert save(teacher,subject="Fizik",value="Derste").status_code==200
    calendar=student.get(month).json()
    assert set(calendar["subjects"])=={"Matematik","Fizik"}
    assert {c["subject"]:c["value"] for c in calendar["cells"]}=={"Matematik":"9","Fizik":"Derste"}
