from .test_app import clean,user,client

def test_account_settings():
    a=user("settings")
    old=a.get("/api/session").json()
    data=dict(name="Yeni",size=150,language="Azərbaycanca",reader=True,focus=True)
    response=a.patch("/api/me/settings",json=dict(**data,rev=old["rev"]))
    assert response.status_code==200
    assert a.get("/api/session").json()["profile"]=={**old["profile"],**data}
    assert a.patch("/api/me/settings",json=dict(name="x",rev=old["rev"])).status_code==409
    assert a.patch("/api/me/settings",json=dict(name=" ",rev=1)).status_code==422
    new=dict(email="updated@example.invalid",password="example!987")
    assert a.post("/api/me/email",json={**new,"password":"wrong"}).status_code==422
    assert a.post("/api/me/email",json=new).json()["email"]==new["email"]
    assert client().post("/api/auth/login",json=new).status_code==200
    assert a.get("/api/session").json()["id"]==old["id"]
