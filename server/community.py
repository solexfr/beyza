from typing import Literal
from fastapi import APIRouter
from pydantic import Field
from .core import *

router=APIRouter(prefix="/api")

def actor(c,key):
    return c.one("SELECT u.*,p.value FROM users u JOIN profiles p ON p.owner=u.id WHERE u.id=?",key)
def teacher(c,key):
    t=actor(c,key)
    check(active(t,"teacher"),404,"Kanal şu anda kullanılamıyor.")
    return t
def public(u):
    p=profile(u)
    return dict(id=u["id"],institution=u["institution"],name=("Örnek · " if u["example"] else "")+p["name"],specialty=p["specialty"],lang=p["language"],available=p["available"])
def follow(c,k,me):
    return c.one("SELECT state,muted FROM follows WHERE channel=? AND owner=?",k,me) or {"state":"none","muted":0}
def joined(c,k,me):
    x=follow(c,k,me)
    check(x["state"]=="joined")
    return x
def clean(s):
    valid(not re.search(r"@|https?|www\.|whats?app|telegram|instagram|telefon|adresim|(?:\d\D*){7}|kendime zarar|intihar|şifrem",s,re.I),"Genel alanda kişisel bilgi, özel destek veya iletişim bilgisi paylaşma.")
def notify(c,me,title):
    c.execute("INSERT INTO notices(id,owner,title,unread,created) VALUES(?,?,?,1,unixepoch())",(uid(),me,title))

@router.get("/mentors")
def mentors(r:Request):
    with db() as c:
        me=member(c,r)["id"]
        rows=c.all("SELECT u.*,p.value FROM users u JOIN profiles p ON u.id=p.owner WHERE role='teacher' AND until>?",now())
        return [{**public(x),**follow(c,x['id'],me)} for x in sorted(rows,key=lambda u:digest(me+u["id"]+str(now()//86400)))]

@router.get("/channels/{k}")
def channel(k:str,r:Request):
    with db() as c:
        u=member(c,r)
        me=u["id"]
        t=teacher(c,k)
        state=follow(c,k,me)
        rows=[]
        if state['state']=="joined" or me==k:
            rows=c.all("""SELECT id,body,status,parent,owner=? mine,owner=channel teacher FROM posts
                WHERE channel=? AND (status='published' OR (owner=? AND status!='withdrawn'))
                AND (parent='' OR parent IN (SELECT id FROM posts WHERE status='published')) ORDER BY rowid""",me,k,me)
        members=c.all("SELECT owner FROM follows WHERE channel=? AND state='joined' AND muted=0",k) if k==me else []
        links=c.all("SELECT id,title FROM resources WHERE owner=? AND status='published' AND kind!='Soru'",k)
        return dict(**public(t),**state,posts=rows,members=members,links=links)

def offer(c,k,me,kind):
    t=teacher(c,k)
    f=joined(c,k,me)
    p=profile(actor(c,me))
    check(k!=me and p["invites"] and not f["muted"] and profile(t)["available"],403,"Davet tercihi veya uygunluk bu işleme izin vermiyor.")
    if kind=="auto" and c.one("SELECT id FROM offers WHERE channel=? AND owner=? AND kind='auto'",k,me):return
    if c.one("SELECT id FROM offers WHERE channel=? AND owner=? AND (state='rejected' OR (expires>? AND state IN ('asked','offered','accepted')))",k,me,now()):return
    c.execute("INSERT INTO offers(id,channel,owner,kind,state,expires,unread,teacher_unread,created) VALUES(?,?,?,?,?,?,?,?,unixepoch())",(uid(),k,me,kind,"asked" if kind=="request" else "offered",now()+7*86400,kind!="request",kind=="request"))

@router.post("/channels/{k}/{action}")
def membership(k:str,action:Literal["join","leave","block","mute","unmute","request","invite","unblock"],r:Request,target:str=""):
    with db(True) as c:
        u=member(c,r)
        me=u["id"]
        t=teacher(c,k)
        x=follow(c,k,me)
        if action=="invite":
            check(k==me)
            offer(c,k,target,"direct")
            return {}
        check(me!=k)
        if action=="request":offer(c,k,me,"request")
        elif action in ("mute","unmute"):
            joined(c,k,me)
            c.execute("UPDATE follows SET muted=? WHERE owner=? AND channel=?",(action=="mute",me,k))
        else:
            check((x["state"]=="blocked")==(action=="unblock"))
            state={"join":"joined","leave":"left","block":"blocked","unblock":"left"}[action]
            c.execute("INSERT INTO follows VALUES(?,?,?,?) ON CONFLICT(channel,owner) DO UPDATE SET state=excluded.state",(k,me,state,x["muted"]))
            if state!="joined":
                c.execute("UPDATE offers SET state='withdrawn',unread=0,teacher_unread=1 WHERE owner=? AND channel=? AND state IN ('asked','offered','accepted')",(me,k))
            elif profile(t)['welcome'] and profile(t)["available"] and profile(u)["invites"] and not x["muted"]:offer(c,k,me,"auto")
        return {}

class Text(Input):
    body:str=Field(min_length=3,max_length=800)
    parent:str=""

@router.post("/posts/{key}")
def post(key:str,a:Text,r:Request):
    with db(True) as c:
        me=member(c,r)["id"]
        teacher(c,key)
        if a.parent:
            check(me==key and c.one("SELECT id FROM posts WHERE channel=? AND id=? AND parent='' AND status='published'",key,a.parent))
        else:joined(c,key,me)
        clean(a.body)
        quota(c,"post"+me,8)
        if not c.one("SELECT id FROM posts WHERE channel=? AND owner=? AND parent=? AND body=? AND status!='withdrawn'",key,me,a.parent,a.body):
            c.execute("INSERT INTO posts VALUES(?,?,?,?,?,'pending')",(uid(),me,key,a.parent,a.body))
        return {}

class Application(Input):
    role:Literal["expert","teacher"]
    institution:str=Field(min_length=3,max_length=80)
    proof:str=Field(min_length=5,max_length=300)

@router.post("/apply")
def apply(r:Request,a:Application):
    clean(a.institution)
    with db(True) as c:
        u=member(c,r)
        check(view(u)["role"]=="student")
        current(not c.one("SELECT id FROM applications WHERE owner=? AND status='pending'",u['id']))
        c.execute("INSERT INTO applications VALUES(?,?,?,?,?,'pending','')",(uid(),u['id'],a.role,a.institution,a.proof))
        return {}

class Report(Input):
    kind:Literal["channel","resource","post","offer"]
    target:str=Field(max_length=64)
    reason:str=Field(min_length=3,max_length=300)

@router.post("/reports")
def report(a:Report,r:Request):
    with db(True) as c:
        me=member(c,r)["id"]
        quota(c,"report"+me,8)
        c.execute("INSERT INTO reports VALUES(?,?,?,?,?,'pending')",(uid(),me,a.kind,a.target,a.reason))
        return {}

@router.get("/review")
def queue(r:Request):
    with db() as c:
        u=member(c,r)
        reviewer=active(u,"reviewer")
        return dict(apps=c.all("SELECT * FROM applications WHERE owner=? OR (? AND status IN ('pending','approved'))",u["id"],reviewer),
            posts=c.all("SELECT * FROM posts WHERE status IN ('pending','published') AND owner!=?",u["id"]) if reviewer else [],
            reports=c.all("SELECT * FROM reports WHERE state='pending'") if reviewer else [])

@router.post("/review/{kind}/{key}/{action}")
def moderate(kind:Literal["posts","apps","reports"],key:str,action:Literal["approve","reject","withdraw","changes","suspend"],a:Text,r:Request):
    with db(True) as c:
        u=member(c,r)
        table="applications" if kind=="apps" else kind
        x=c.one(f"SELECT * FROM {table} WHERE id=?",key)
        check(x)
        if kind=="posts" and action=="withdraw":
            check(x["owner"]==u["id"])
            c.execute("UPDATE posts SET status='withdrawn' WHERE id=?",(key,))
            return {}
        check(active(u,'reviewer') and x["owner"]!=u["id"])
        if kind=="apps":
            current(x["status"]==("approved" if action=="suspend" else "pending"))
            valid(action in ('approve','reject','changes','suspend'))
            state={"approve":"approved","changes":"changes","reject":"rejected","suspend":"suspended"}[action]
            c.execute("UPDATE applications SET status=?,note=? WHERE id=?",(state,a.body,key))
            if action=='approve':
                c.execute("UPDATE users SET role=?,institution=?,until=? WHERE id=?",(x["role"],x["institution"],now()+90*86400,x["owner"]))
                p=profile(actor(c,x["owner"]))
                p.update(name=x["institution"],share=False,welcome=False)
                c.execute("UPDATE profiles SET value=?,rev=rev+1 WHERE owner=?",(dump(p),x["owner"]))
            if action=="suspend":
                c.execute("UPDATE users SET until=0 WHERE id=?",(x["owner"],))
                c.execute("UPDATE offers SET state='withdrawn' WHERE channel=?",(x["owner"],))
        elif kind=="posts":
            current(x["status"]==("published" if action=="suspend" else "pending"))
            if action=="approve":
                teacher(c,x["channel"])
                if not x['parent']:joined(c,x['channel'],x['owner'])
                clean(x["body"])
            c.execute("UPDATE posts SET status=? WHERE id=?",("published" if action=="approve" else "hidden",key))
        else:
            c.execute("UPDATE reports SET state='closed' WHERE id=?",(key,))
        notify(c,x['owner'],"İnceleme sonucu hazır.")
        return {}

def inbox(c,u):
    me=u["id"]
    offers=c.all("SELECT * FROM offers WHERE owner=? OR channel=? ORDER BY rowid DESC",me,me)
    for o in offers:
        o["sender"]=o["channel"]==me
        if o['state'] in ("asked","offered","accepted") and (o["expires"]<=now() or not active(actor(c,o['channel']),'teacher') or follow(c,o["channel"],o["owner"])["state"]!="joined"):o["state"]="expired"
        teacher_unread=o.pop("teacher_unread")
        if o["sender"]:o["unread"]=teacher_unread
        o.pop("owner")
    return dict(offers=offers,notices=c.all("SELECT id,title,unread,created,EXISTS(SELECT 1 FROM task_details WHERE notice=notices.id) result FROM notices WHERE owner=? ORDER BY rowid DESC",me))

@router.get("/inbox")
def listing(r:Request):
    with db() as c:return inbox(c,member(c,r))
@router.get("/inbox/count")
def count(r:Request):
    with db() as c:
        x=inbox(c,member(c,r))
        return {"count":sum(t["unread"] for t in x["offers"]+x["notices"])}
@router.post("/inbox/read")
def read_all(r:Request):
    with db(True) as c:
        me=member(c,r)["id"]
        c.execute("UPDATE offers SET unread=0 WHERE owner=?",(me,))
        c.execute("UPDATE offers SET teacher_unread=0 WHERE channel=?",(me,))
        c.execute("UPDATE notices SET unread=0 WHERE owner=?",(me,))
        return {}

@router.post("/offers/{key}/{action}")
def decide(key:str,action:Literal["accept","decline","cancel","open","read"],r:Request):
    with db(True) as c:
        u=member(c,r)
        o=c.one("SELECT * FROM offers WHERE id=? AND (owner=? OR channel=?)",key,u["id"],u["id"])
        check(o)
        student=o["owner"]==u["id"]
        if action=='read':
            field="unread" if student else "teacher_unread"
            c.execute(f"UPDATE offers SET {field}=0 WHERE id=?",(key,))
            return {}
        t=teacher(c,o["channel"])
        joined(c,o["channel"],o["owner"])
        check(o["expires"]>now() and profile(actor(c,o["owner"]))["invites"])
        if action=="open":
            check(student and o["state"]=="accepted")
            if u['age']=='adult' and profile(t)["share"] and t["contact"]:return {"contact":t["contact"]}
            return {"channel":o["channel"]}
        if action=="cancel":
            current(o["state"] in ("asked","offered","accepted"))
            state="withdrawn"
        else:
            current(o["state"]==("offered" if student else "asked"))
            state=("accepted" if student else "offered") if action=="accept" else "rejected"
        c.execute("UPDATE offers SET state=?,unread=?,teacher_unread=?,created=unixepoch() WHERE id=?",(state,not student,student,key))
        return {}

class Support(Input):
    expert:str
    question:str=Field(min_length=3,max_length=600)
    consent:bool
    id:str=Field(pattern=r"^[a-z0-9-]{8,64}$")

@router.get("/support")
def support(r:Request):
    with db() as c:
        u=member(c,r)
        people=[public(x) for x in c.all("SELECT u.*,p.value FROM users u JOIN profiles p ON p.owner=u.id WHERE u.role='expert' AND until>? AND u.id!=?",now(),u["id"]) if profile(x)["available"]]
        requests=c.all("SELECT id,question,answer,state,expert,owner=? mine FROM support WHERE owner=? OR (expert=? AND ? AND state!='cancelled')",u['id'],u['id'],u['id'],active(u,'expert'))
        return dict(people=people,requests=requests)

@router.post("/support")
def request(a:Support,r:Request):
    with db(True) as c:
        u=member(c,r)
        x=actor(c,a.expert)
        check(a.consent and a.expert!=u["id"] and active(x,"expert") and profile(x)["available"])
        valid(not re.search(r"@|https?://|(?:\d\D*){7}",a.question),"Kişisel iletişim bilgisi ekleme.")
        c.execute("INSERT OR IGNORE INTO support VALUES(?,?,?,?,'waiting','')",(a.id,u["id"],a.expert,a.question))
        return {}

@router.post("/support/{key}")
def resolve(key:str,a:Text,r:Request):
    with db(True) as c:
        u=member(c,r)
        x=c.one("SELECT * FROM support WHERE id=?",key)
        check(x and u["id"] in (x["owner"],x["expert"]))
        current(x["state"]=="waiting")
        if x["owner"]==u["id"]:c.execute("UPDATE support SET state='cancelled',question='' WHERE id=?",(key,))
        else:
            check(active(u,"expert"))
            valid(not re.search(r"@|https?://|(?:\d\D*){7}",a.body))
            c.execute("UPDATE support SET state='answered',answer=? WHERE id=?",(a.body,key))
        return {}
