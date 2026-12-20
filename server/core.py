import os, json, time, secrets, sqlite3, re, hashlib
from pathlib import Path
from contextlib import contextmanager
from fastapi import HTTPException, Request
from dotenv import load_dotenv
from pydantic import BaseModel, ConfigDict

load_dotenv()
DATA = Path(os.getenv("DATA_DIR","data"))
ORIGINS = tuple(o.strip().rstrip("/") for o in os.getenv("BEYZA_ORIGIN","http://127.0.0.1:8000").split(",") if o.strip())
ORIGIN = ORIGINS[0]
VERSION = "0.1.0"
def uid(): return secrets.token_hex(16)
def now(): return int(time.time())
def digest(s): return hashlib.sha256(s.encode()).hexdigest()
def check(ok, status=403, message="Bu içeriğe erişilemiyor."):
    if not ok: raise HTTPException(status, message)
def valid(ok, message="Alanları kontrol edip tekrar dene."): check(ok,422,message)
def current(ok): check(ok,409,"Bu kayıt başka bir yerde değiştirildi. Güncel durumu kontrol et.")
def dump(x): return json.dumps(x,ensure_ascii=False)

class Input(BaseModel):
    model_config=ConfigDict(extra="forbid",str_strip_whitespace=True)

class DB(sqlite3.Connection):
    def one(self,sql,*args): return self.execute(sql,args).fetchone()
    def all(self,sql,*args): return self.execute(sql,args).fetchall()

@contextmanager
def db(write=False):
    c=sqlite3.connect(DATA/"beyza.sqlite",factory=DB,timeout=6)
    c.row_factory=lambda cursor,row: dict(zip((d[0] for d in cursor.description),row))
    try:
        c.execute("PRAGMA foreign_keys=ON")
        c.execute("BEGIN IMMEDIATE" if write else "BEGIN")
        yield c
        c.commit()
    finally: c.close()

def init():
    DATA.mkdir(exist_ok=True,parents=True)
    with db() as c:
        c.executescript(Path(__file__).with_name("schema.sql").read_text(encoding="utf8"))
        if 'subject' not in {x['name'] for x in c.all('PRAGMA table_info(school_entries)')}:
            c.execute("ALTER TABLE school_entries ADD COLUMN subject TEXT NOT NULL DEFAULT ''")
            c.execute("DROP INDEX IF EXISTS calendar_cell")
        c.execute("CREATE UNIQUE INDEX IF NOT EXISTS calendar_subject_cell ON school_entries(teacher,student,day,subject) WHERE kind='Ders içi'")
        from .resources import seed
        if 'expires' not in {x["name"] for x in c.all("PRAGMA table_info(jobs)")}:
            c.execute("ALTER TABLE jobs ADD COLUMN expires INTEGER DEFAULT 0")
        c.execute("DELETE FROM jobs WHERE expires<=?",(now(),))
        c.execute("DELETE FROM activities WHERE expires<=?",(now(),))
        if "teacher_unread" not in {x["name"] for x in c.all("PRAGMA table_info(offers)")}:
            c.execute("ALTER TABLE offers ADD COLUMN teacher_unread INTEGER DEFAULT 0")
            c.execute("UPDATE offers SET teacher_unread=1,unread=0 WHERE state='asked'")
        for table in ("notices","offers"):
            if "created" not in {x["name"] for x in c.all(f"PRAGMA table_info({table})")}:
                c.execute(f"ALTER TABLE {table} ADD COLUMN created INTEGER")
        seed(c)
        c.execute("DELETE FROM sessions WHERE expires<=?",(now(),))
        c.execute("UPDATE turns SET state='error' WHERE state='pending' and created<?",(now()-60,))

def session(c,r):
    return c.one("""SELECT users.*,s.id as sid,p.value,p.rev FROM sessions s JOIN users ON users.id=s.owner
        JOIN profiles p ON p.owner=users.id WHERE s.id=? AND s.expires>?""",digest(r.cookies.get("beyza","")),now())

def member(c,r,role=None):
    u=session(c,r)
    check(u,401,"Oturumun sona erdi. Yeniden giriş yap.")
    check(r.headers.get("x-account")==u["id"],401,"Hesap değişti. Yeniden giriş yap.")
    if role: check(active(u,role))
    return u

def active(u,role):
    return u and u["role"]==role and u["until"]>now()

def profile(u): return json.loads(u["value"])
def view(u):
    if not u: return None
    return dict(id=u["id"],email=u["email"],role=u["role"] if u["until"]>now() else "student",
                adult=u["age"]=="adult",profile=profile(u),rev=u["rev"])

def quota(c,key,limit,period=60):
    t=now()
    c.execute("DELETE FROM quota WHERE expires<=?",(t,))
    c.execute("INSERT INTO quota VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET n=n+1",(key,t+period))
    q=c.one("SELECT * FROM quota WHERE id=?",key)
    if q['n']>limit: raise HTTPException(429,"Biraz sonra tekrar dene.",headers={"Retry-After":str(q["expires"]-t)})


def sandbox_staff(u):
    return bool(u.get("example") and u["id"] in ("sunum-inceleme","sunum-rehber"))
