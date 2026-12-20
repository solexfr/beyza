from server.core import now, db
from tests.test_app import clean, user, change  # noqa: F401


def test_slot_reservation_consent_and_confirmation():
    expert=user("guide","expert")
    change(expert,available=True)
    student,other=user("alice"),user("bob")
    url="/api/mentor-slots"
    body=dict(starts=now()+600)
    assert student.post(url,json=body).status_code==403
    assert expert.post(url,json=body).status_code==200
    assert expert.post(url,json=body).status_code==409
    person=student.get("/api/support").json()["people"][0]
    slot=person["slots"][0]["id"]
    data=dict(expert=person["id"],id="booking-001",question="Odaklanma konusunda yardım.",slot=slot,consent=True)
    assert student.post("/api/support",json=data).status_code==200
    assert student.post("/api/support",json=data).status_code==200
    assert other.post("/api/support",json={**data,"id":"booking-002"}).status_code==409
    assert not other.get("/api/support").json()["requests"]
    assert expert.delete(url+"/"+slot).status_code==409
    path="/api/support/booking-001"
    assert other.post(path+"/confirm").status_code==403
    assert expert.post(path+"/confirm").status_code==200
    assert student.get("/api/support").json()["requests"][0]["state"]=="confirmed"
    assert student.post(path,json={"body":"İptal"}).status_code==200
    assert not expert.get("/api/support").json()["requests"]
    assert expert.delete(url+"/"+slot).status_code==200


def test_mentor_preferences_and_appeal():
    teacher,student,reviewer=user("host","teacher"),user("member"),user("staff","reviewer")
    key=teacher.headers["x-account"]
    change(teacher,available=True)
    path="/api/channels/"+key
    student.post(path+"/join")
    student.post(path+"/request")
    rev=student.get("/api/session").json()["rev"]
    assert student.patch("/api/me/settings",json=dict(rev=rev,invites=False)).status_code==200
    assert not teacher.get(path).json()["members"]
    assert student.get("/api/inbox").json()["offers"][0]["state"]=="withdrawn"
    student.post("/api/posts/"+key,json=dict(body="Payda nedir?"))
    post=reviewer.get("/api/review").json()["posts"][0]
    assert reviewer.post("/api/review/posts/"+post["id"]+"/reject",json={"body":"Düzenle"}).status_code==200
    assert not teacher.get(path).json()["posts"]
    assert student.post("/api/reports",json=dict(kind="post",target=post["id"],reason="Tekrar inceleyin")).status_code==200
    report=reviewer.get("/api/review").json()["reports"][0]
    assert "Payda" in report["context"]
    assert reviewer.post("/api/review/reports/"+report["id"]+"/approve",json={"body":"Uygun"}).status_code==200
    assert teacher.get(path).json()["posts"][0]["status"]=="published"
    assert student.get("/api/review").json()["mine"][0]["state"]=="closed"
