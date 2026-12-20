from typing import Literal
from fastapi import APIRouter
from pydantic import Field
from .core import *
from .urgent import urgent

router=APIRouter(prefix="/api")

def actor(c,key):
    return c.one("SELECT u.*,p.value FROM users u JOIN profiles p ON p.owner=u.id WHERE u.id=?",key)
def teacher(c,key):
    t=actor(c,key)
    check(active(t,"teacher"),404,"Kanal şu anda kullanılamıyor.")
    return t
def public(u):
    p=profile(u)
    return dict(example=bool(u["example"]),id=u["id"],institution=u["institution"],name=("Örnek · " if u["example"] else "")+p["name"],specialty=p["specialty"],lang=p["language"],available=p["available"])
def follow(c,k,me):
    return c.one("SELECT state,muted FROM follows WHERE channel=? AND owner=?",k,me) or {"state":"none","muted":0}
def joined(c,k,me):
    x=follow(c,k,me)
    check(x["state"]=="joined")
    return x
def clean(s):
    valid(not urgent(s),"Özel destek için Rehberlik bölümünü kullan.")
    valid(not re.search(r"@|https?|www\.|whats?app|telegram|instagram|telefon|adresim|(?:\d\D*){7}|kendime zarar|intihar|şifrem",s,re.I),"Genel alanda kişisel bilgi, özel destek veya iletişim bilgisi paylaşma.")
def notify(c,me,title):
    c.execute("INSERT INTO notices(id,owner,title,unread,created) VALUES(?,?,?,1,unixepoch())",(uid(),me,title))

def catalog(c,k):
    return c.all("""SELECT id,title,topic,kind,level,lang FROM resources
        WHERE owner=? AND status='published' AND kind!='Soru'
        AND EXISTS (SELECT 1 FROM json_each(rights) WHERE value='view')""",k)

def slots(c,k):
    return c.all("""SELECT s.id,s.starts,s.resource FROM mentor_slots s
        WHERE host=? AND starts>? AND NOT EXISTS (SELECT 1 FROM bookings WHERE slot=s.id)
        AND (resource IS NULL OR EXISTS(SELECT 1 FROM resources WHERE id=s.resource AND status='published'))
        ORDER BY starts""",k,now())

class Slot(Input):
    starts:int
    resource:str=""

@router.post("/mentor-slots")
def add_slot(a:Slot,r:Request):
    with db(True) as c:
        u=member(c,r)
        me=u["id"]
        if active(u,"teacher"):
            check(any(x["id"]==a.resource for x in catalog(c,me)))
        else:
            check(active(u,"expert") and not a.resource)
        valid(now()<a.starts<min(now()+366*86400,u["until"]),"Geçerli bir gelecek tarih seç.")
        current(not c.one("SELECT id FROM mentor_slots WHERE host=? AND starts=?",me,a.starts))
        c.execute("INSERT INTO mentor_slots VALUES(?,?,?,?)",(uid(),me,a.starts,a.resource or None))
        return {}

@router.delete("/mentor-slots/{key}")
def remove_slot(key:str,r:Request):
    with db(True) as c:
        me=member(c,r)["id"]
        check(not c.one("SELECT slot FROM bookings WHERE slot=?",key),409,"Bu saat için bekleyen bir talep var.")
        current(c.execute("DELETE FROM mentor_slots WHERE id=? AND host=?",(key,me)).rowcount)
        return {}

@router.get("/mentors")
def mentors(r:Request):
    with db() as c:
        me=member(c,r)["id"]
        rows=c.all("SELECT u.*,p.value FROM users u JOIN profiles p ON u.id=p.owner WHERE role='teacher' AND until>?",now())
        return [{**public(x),**follow(c,x["id"],me),"links":catalog(c,x["id"]),"slots":slots(c,x["id"])} for x in sorted(rows,key=lambda u:digest(me+u["id"]+str(now()//86400)))]

@router.get("/channels/{k}")
def channel(k:str,r:Request):
    with db() as c:
        u=member(c,r)
        me=u["id"]
        t=teacher(c,k)
        state=follow(c,k,me)
        rows=[]
        if state['state']=="joined" or me==k:
            rows=c.all("""SELECT id,body,status,parent,owner,owner=? mine,owner=channel teacher FROM posts
                WHERE channel=? AND (status='published' OR (owner=? AND status!='withdrawn'))
                AND (parent='' OR parent IN (SELECT id FROM posts WHERE status='published')) ORDER BY rowid""",me,k,me)
        members=c.all("""SELECT f.owner FROM follows f JOIN profiles p ON p.owner=f.owner
             WHERE f.channel=? AND f.state='joined' AND f.muted=0 AND json_extract(p.value,'$.invites')=1
             AND NOT EXISTS (SELECT 1 FROM offers o WHERE o.owner=f.owner AND o.channel=f.channel
                AND (o.state='rejected' OR (o.state IN ('asked','offered','accepted') AND o.expires>?)))""",k,now()) if k==me else []
        for person in members:
            person["alias"]="Üye "+digest(k+person["owner"])[:6].upper()
        viewers=[]
        pin=None
        count=c.one("SELECT count(*) n FROM follows WHERE channel=? AND state='joined'",k)["n"]+1
        if state["state"]=="joined" or me==k:
            viewers=c.all("""SELECT a.id, coalesce(p.seen,0)>? online FROM
                (SELECT owner id FROM follows WHERE channel=? AND state='joined' UNION SELECT ?) a
                LEFT JOIN channel_presence p ON a.id=p.owner AND p.channel=?""",now()-45,k,k,k)
            for v in viewers:
                ident=v.pop("id")
                v["alias"]=public(t)["name"] if ident==k else "Üye "+digest(k+ident)[:6].upper()
                v["mine"]=ident==me
            pin=c.one("SELECT post FROM channel_pins WHERE channel=?",k)
        elif state["state"]!="blocked":
            # Only reviewed public announcements from the mentor can be previewed.
            rows=c.all("""SELECT id,body,status,parent,owner,0 mine,1 teacher FROM posts
                WHERE channel=? AND owner=channel AND parent='' AND status='published' ORDER BY rowid""",k)
            pin=c.one("SELECT post FROM channel_pins WHERE channel=?",k)
        meta={x["post"]:x for x in c.all("SELECT m.* FROM post_meta m JOIN posts q ON q.id=m.post WHERE q.channel=?",k)}
        reactions={}
        for row in c.all("""SELECT post,icon,count(*) n,max(r.owner=?) mine FROM reactions r JOIN posts p ON p.id=r.post
                         WHERE p.channel=? GROUP BY post,icon""",me,k):
            reactions.setdefault(row.pop("post"),[]).append(row)
        for post in rows:
            info=meta.get(post["id"],{})
            post.update(created=info.get("created"),resource=info.get("resource"),reactions=reactions.get(post["id"],[]))
            author=post.pop("owner")
            post["alias"]="Üye "+digest(k+author)[:6].upper()
        latest=c.one("SELECT id,state,expires FROM offers WHERE channel=? AND owner=? ORDER BY rowid DESC LIMIT 1",k,me)
        if latest and latest["state"]!="rejected" and latest["expires"]<=now():latest=None
        pinned=next((x["id"] for x in rows if pin and x["id"]==pin["post"] and x["status"]=="published"),None)
        return dict(**public(t),**state,viewers=viewers,total=count,pinned=pinned,posts=rows,members=members,links=catalog(c,k),slots=slots(c,k),offer=latest)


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

class Interaction(Input):
    post:str=""
    icon:Literal["❤️","👏","👍",""]=""

@router.post("/channel-actions/{k}/{action}")
def interact(k:str,action:Literal["react","pin","presence"],a:Interaction,r:Request):
    with db(True) as c:
        me=member(c,r)["id"]
        teacher(c,k)
        if me!=k:joined(c,k,me)
        if action=="presence":
            c.execute("DELETE FROM channel_presence WHERE seen<?",(now()-45,))
            c.execute("INSERT OR REPLACE INTO channel_presence VALUES(?,?,?)",(k,me,now()))
            return {}
        if a.post:
            check(c.one("""SELECT id FROM posts WHERE id=? AND channel=? AND status='published'
                AND (parent='' OR parent IN (SELECT id FROM posts WHERE channel=? AND status='published'))""",a.post,k,k))
        if action=="pin":
            check(me==k)
            c.execute("DELETE FROM channel_pins WHERE channel=?",(k,))
            if a.post:c.execute("INSERT INTO channel_pins VALUES(?,?)",(k,a.post))
        else:
            valid(a.post)
            c.execute("DELETE FROM reactions WHERE post=? AND owner=?",(a.post,me))
            if a.icon:c.execute("INSERT INTO reactions VALUES(?,?,?)",(a.post,me,a.icon))
        return {}

class Text(Input):
    body:str=Field(min_length=3,max_length=800)
    parent:str=""

class ChannelMessage(Text):
    resource:str=""

@router.post("/posts/{key}")
def post(key:str,a:ChannelMessage,r:Request):
    with db(True) as c:
        me=member(c,r)["id"]
        teacher(c,key)
        if a.parent:
            check(me==key and c.one("SELECT id FROM posts WHERE channel=? AND id=? AND parent='' AND status='published'",key,a.parent))
        elif me!=key:joined(c,key,me)
        if a.resource:check(any(x["id"]==a.resource for x in catalog(c,key)))
        clean(a.body)
        quota(c,"post"+me,8)
        if not c.one("SELECT id FROM posts WHERE channel=? AND owner=? AND parent=? AND body=? AND status!='withdrawn'",key,me,a.parent,a.body):
            pid=uid()
            c.execute("INSERT INTO posts VALUES(?,?,?,?,?,'pending')",(pid,me,key,a.parent,a.body))
            c.execute("INSERT INTO post_meta VALUES(?,?,?)",(pid,now(),a.resource))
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
        if a.kind=="post":
            item=c.one("SELECT * FROM posts WHERE id=?",a.target)
            check(item and (item["owner"]==me or (item["status"]=="published" and
                  (item["channel"]==me or follow(c,item["channel"],me)["state"]=="joined"))))
        elif a.kind=="offer":
            check(c.one("SELECT id FROM offers WHERE id=? AND owner=?",a.target,me))
        elif a.kind=="channel":
            teacher(c,a.target)
        else:
            check(c.one("SELECT id FROM resources WHERE id=? AND status='published'",a.target))
        if c.one("SELECT id FROM reports WHERE owner=? AND kind=? AND target=? AND state='pending'",me,a.kind,a.target):
            return {}
        quota(c,"report"+me,8)
        c.execute("INSERT INTO reports VALUES(?,?,?,?,?,'pending')",(uid(),me,a.kind,a.target,a.reason))
        return {}

@router.get("/review")
def queue(r:Request):
    with db() as c:
        u=member(c,r)
        reviewer=active(u,"reviewer") and not sandbox_staff(u)
        demo_review=active(u,"reviewer") and sandbox_staff(u)
        reports=c.all("""SELECT r.id,r.kind,r.target,r.reason,
            CASE WHEN r.kind='post' THEN (SELECT status || ' · ' || body FROM posts WHERE id=r.target)
                 WHEN r.kind='resource' THEN (SELECT title FROM resources WHERE id=r.target)
                 WHEN r.kind='channel' THEN (SELECT institution FROM users WHERE id=r.target)
                 ELSE (SELECT kind || ' · ' || state FROM offers WHERE id=r.target) END context
            FROM reports r WHERE state='pending' AND owner!=?""",u["id"]) if reviewer else []
        return dict(mine=c.all("SELECT kind,state,reason FROM reports WHERE owner=? ORDER BY rowid DESC",u["id"]),apps=c.all("SELECT * FROM applications WHERE owner=? OR (? AND status IN ('pending','approved'))",u["id"],reviewer),
            posts=c.all("""SELECT * FROM posts WHERE status IN ('pending','published') AND owner!=?
              AND (? OR (owner IN (SELECT id FROM users WHERE example=1) AND channel IN (SELECT id FROM users WHERE example=1)))""",u["id"],reviewer) if reviewer or demo_review else [],
            reports=reports)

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
        if sandbox_staff(u):
            check(kind=="posts" and actor(c,x["owner"])["example"] and actor(c,x["channel"])["example"])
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
                c.execute("DELETE FROM mentor_slots WHERE host=?",(x["owner"],))
                c.execute("UPDATE users SET until=0 WHERE id=?",(x["owner"],))
                c.execute("UPDATE offers SET state='withdrawn' WHERE channel=?",(x["owner"],))
        elif kind=="posts":
            valid(action in ("approve","reject","suspend"))
            current(x["status"]==("published" if action=="suspend" else "pending"))
            if action=="approve":
                teacher(c,x["channel"])
                if not x["parent"] and x["owner"]!=x["channel"]:joined(c,x["channel"],x["owner"])
                clean(x["body"])
                if x["parent"]:
                    parent=c.one("SELECT owner FROM posts WHERE id=? AND status='published' AND channel=?",x["parent"],x["channel"])
                    check(parent)
                    f=follow(c,x["channel"],parent["owner"])
                    if not f["muted"] and f["state"]=="joined":notify(c,parent["owner"],"Kanal soruna yanıt geldi.")
                else:notify(c,x["channel"],"Kanalında yeni soru var.")
            c.execute("UPDATE posts SET status=? WHERE id=?",("published" if action=="approve" else "hidden",key))
        else:
            current(x["state"]=="pending")
            valid(action in ("approve","reject"))
            if action=="approve" and x["kind"]=="post":
                post=c.one("SELECT * FROM posts WHERE id=?",x["target"])
                check(post and post["owner"]!=u["id"])
                if post["status"]=="hidden":
                    teacher(c,post["channel"])
                    clean(post["body"])
                    if not post["parent"] and post["owner"]!=post["channel"]:joined(c,post["channel"],post["owner"])
                    elif post["parent"]:check(c.one("SELECT id FROM posts WHERE id=? AND channel=? AND status='published'",post["parent"],post["channel"]))
                current(post["status"] in ("hidden","published"))
                c.execute("UPDATE posts SET status=? WHERE id=?",("hidden" if post["status"]=="published" else "published",post["id"]))
                notify(c,post["owner"],"Gönderinin durumu değişti.")
            if action=="approve" and x["kind"]=="offer":
                c.execute("UPDATE offers SET state='withdrawn',unread=1,teacher_unread=1 WHERE id=?",(x["target"],))
            c.execute("UPDATE reports SET state=? WHERE id=?",("closed" if action=="approve" else "rejected",key))
        notify(c,x['owner'],"Kanal gönderinin durumu değişti." if kind=="posts" else "İnceleme sonucu hazır.")
        return {}

def inbox(c,u):
    me=u["id"]
    offers=c.all("SELECT * FROM offers WHERE owner=? OR channel=? ORDER BY rowid DESC",me,me)
    for o in offers:
        host=actor(c,o["channel"])
        o["mentor"]=public(host)["name"] if active(host,"teacher") else "Kanal kapalı"
        o["alias"]="Üye "+digest(o["channel"]+o["owner"])[:6].upper()
        o["sender"]=o["channel"]==me
        if o['state'] in ("asked","offered","accepted") and (o["expires"]<=now() or not active(host,'teacher') or follow(c,o["channel"],o["owner"])["state"]!="joined"):o["state"]="expired"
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
@router.post("/inbox/read/{key}")
def mark_notice(key:str,r:Request):
    with db(True) as c:
        check(c.execute("UPDATE notices SET unread=0 WHERE owner=? AND id=?",(member(c,r)["id"],key)).rowcount)
        return {}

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
        if action in ("accept","open"):
            check(profile(t)["available"] and not follow(c,o["channel"],o["owner"])["muted"],403,"Kanal sessizde veya mentor uygun değil.")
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
    slot:str=""
    expert:str
    question:str=Field(min_length=3,max_length=600)
    consent:bool
    id:str=Field(pattern=r"^[a-z0-9-]{8,64}$")

@router.get("/support")
def support(r:Request):
    with db() as c:
        u=member(c,r)
        people=[public(x) for x in c.all("SELECT u.*,p.value FROM users u JOIN profiles p ON p.owner=u.id WHERE u.role='expert' AND until>? AND u.id!=?",now(),u["id"]) if profile(x)["available"] and (not sandbox_staff(x) or u["example"])]
        requests=c.all("SELECT id,question,answer,state,expert,owner=? mine FROM support WHERE owner=? OR (expert=? AND ? AND state!='cancelled')",u['id'],u['id'],u['id'],active(u,'expert'))
        for person in people:person["slots"]=slots(c,person["id"])
        for req in requests:
            req["slot"]=c.one("SELECT starts FROM bookings JOIN mentor_slots ON slot=mentor_slots.id WHERE request=?",req["id"])
            if req["mine"] and not active(actor(c,req["expert"]),"expert"):req["unavailable"]=True
        return dict(people=people,requests=requests,slots=slots(c,u["id"]) if active(u,"expert") else [])

@router.post("/support")
def request(a:Support,r:Request):
    with db(True) as c:
        u=member(c,r)
        x=actor(c,a.expert)
        check(not x or not sandbox_staff(x) or u["example"])
        check(a.consent and a.expert!=u["id"] and active(x,"expert") and profile(x)["available"])
        valid(not re.search(r"@|https?://|(?:\d\D*){7}",a.question),"Kişisel iletişim bilgisi ekleme.")
        old=c.one("SELECT owner,expert,question FROM support WHERE id=?",a.id)
        if old:
            current(old==dict(owner=u["id"],expert=a.expert,question=a.question))
            return {}
        quota(c,"support"+u["id"],6)
        if a.slot:current(any(s["id"]==a.slot for s in slots(c,a.expert)))
        c.execute("INSERT OR IGNORE INTO support VALUES(?,?,?,?,'waiting','')",(a.id,u["id"],a.expert,a.question))
        if a.slot:c.execute("INSERT INTO bookings VALUES(?,?)",(a.slot,a.id))
        notify(c,a.expert,"Yeni rehberlik talebi.")
        return {}

@router.post("/support/{key}")
def resolve(key:str,a:Text,r:Request):
    with db(True) as c:
        u=member(c,r)
        x=c.one("SELECT * FROM support WHERE id=?",key)
        check(x and u["id"] in (x["owner"],x["expert"]))
        current(x["state"] in ("waiting","confirmed"))
        if x["owner"]==u["id"]:
            c.execute("UPDATE support SET state='cancelled',question='' WHERE id=?",(key,))
            c.execute("DELETE FROM bookings WHERE request=?",(key,))
            notify(c,x["expert"],"Rehberlik talebi iptal edildi.")
        else:
            check(active(u,"expert"))
            if c.one("SELECT slot FROM bookings WHERE request=?",key):
                current(x["state"]=="confirmed")
            valid(not re.search(r"@|https?://|(?:\d\D*){7}",a.body))
            c.execute("UPDATE support SET state='answered',answer=? WHERE id=?",(a.body,key))
            notify(c,x["owner"],"Rehberlik yanıtı hazır.")
        return {}

@router.post("/support/{key}/{action}")
def appointment(key:str,action:Literal["confirm","decline"],r:Request):
    with db(True) as c:
        u=member(c,r,"expert")
        item=c.one("SELECT * FROM support WHERE id=? AND expert=?",key,u["id"])
        check(item)
        current(item["state"]=="waiting")
        if action=="confirm":
            current(c.one("SELECT starts FROM mentor_slots JOIN bookings ON slot=mentor_slots.id WHERE request=? AND starts>?",key,now()))
        else:
            c.execute("DELETE FROM bookings WHERE request=?",(key,))
        c.execute("UPDATE support SET state=? WHERE id=?",("confirmed" if action=="confirm" else "declined",key))
        notify(c,item["owner"],"Rehberlik talebin güncellendi.")
        return {}
