from contextlib import asynccontextmanager
from typing import Literal
from fastapi import FastAPI, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse, FileResponse
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from pydantic import BaseModel, Field
from .core import *

@asynccontextmanager
async def lifespan(app):
    init()
    yield

app=FastAPI(lifespan=lifespan,docs_url=None,redoc_url=None,openapi_url=None)
hasher=PasswordHasher()
dummy=hasher.hash(uid())

def failure(status,message,headers=None):
    return JSONResponse({"message":message,"code":{401:"SESSION_REQUIRED",403:"DENIED",404:"NOT_FOUND",409:"CONFLICT",422:"INVALID_INPUT",429:"RATE_LIMITED",503:"UNAVAILABLE"}.get(status,"ERROR")},status,headers=headers)

@app.middleware("http")
async def guard(r:Request,call_next):
    ref=uid()[:10]
    try:
        if r.method not in ("GET","HEAD") and (r.headers.get("origin") not in ORIGINS or r.headers.get("x-beyza")!="1"):
            res=failure(403,"Güvenli bağlantı doğrulanamadı.")
        elif int(r.headers.get("content-length",0))>21*1024*1024:
            res=failure(413,"Dosya başına sınır 20 MB.")
        else: res=await call_next(r)
    except Exception:
        res=failure(500,f"İşlem tamamlanamadı. Tekrar dene. ({ref})")
    if getattr(r.state,"credits",0):res.headers["X-Credits-Used"]=str(r.state.credits)
    res.headers.update({"Cache-Control":"no-store" if r.url.path.startswith("/api") else "no-cache",
        "X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY",
        "Content-Security-Policy":"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; frame-src 'self' https://www.youtube-nocookie.com",
        "X-Request-Id":ref})
    return res

@app.exception_handler(HTTPException)
async def error(r,e): return failure(e.status_code,e.detail,e.headers)
@app.exception_handler(RequestValidationError)
async def invalid(r,e): return failure(422,"Alanları ve uzunluk sınırlarını kontrol et.")

@app.get("/health")
def health(): return {"version":VERSION}
@app.get("/ready")
def ready():
    with db() as c: c.one("SELECT id FROM users LIMIT 1")
    return health()

class Profile(Input):
    name:str=Field(min_length=1,max_length=60)
    goal:Literal["","K01","K02","K03"]=""
    difficulty:Literal["","K01","K02","K03"]=""
    level:Literal["","İlkokul","LGS","YKS","Üniversite","Başlangıç"]=""
    minutes:Literal[0,5,8,10,15,30,60]=0
    help:Literal["","K01","K02","K03"]=""
    reduced:bool=False
    low:bool=False
    size:Literal[100,125,150]=100
    focus:bool=False
    reader:bool=False
    gpt_reader:bool=False
    language:Literal["Türkçe","Azərbaycanca","İngilizce","Arapça"]="Türkçe"
    target:Literal["Türkçe","İngilizce","Arapça"]="İngilizce"
    hidden:list[Literal["K01","K02","K03"]]=Field(default_factory=list,max_length=3)
    video:bool=True
    invites:bool=True
    announce:bool=True
    memory:bool=False
    welcome:bool=False
    available:bool=False
    specialty:str=Field(default="",max_length=70)
    share:bool=False
    timezone:Literal["Europe/Istanbul","Asia/Baku","UTC"]="Europe/Istanbul"

class Edit(Profile):
    rev:int

class Auth(BaseModel,extra="forbid"):
    school_role:Literal["student","teacher","parent"]="student"
    email:str=Field(max_length=200)
    password:str=Field(min_length=8,max_length=128)
    name:str=Field(default="",max_length=60)
class Password(BaseModel,extra="forbid"):
    old:str=Field(max_length=128)
    password:str=Field(min_length=8,max_length=128)

def verify(h,p):
    try: return hasher.verify(h,p)
    except VerifyMismatchError: return False

def issue(c,r,res,owner):
    token=secrets.token_urlsafe(36)
    c.execute("DELETE FROM sessions WHERE id=? OR expires<=?",(digest(r.cookies.get("beyza","")),now()))
    c.execute("INSERT INTO sessions VALUES(?,?,?)",(digest(token),owner,now()+86400))
    res.set_cookie("beyza",token,httponly=True,secure=ORIGIN.startswith("https:"),samesite="lax",max_age=86400)

@app.get("/api/session")
def who(r:Request):
    with db() as c: return view(session(c,r))

@app.post("/api/auth/logout")
def logout(r:Request,res:Response):
    with db(True) as c:
        u=member(c,r)
        c.execute("DELETE FROM sessions WHERE id=?",(u["sid"],))
    res.delete_cookie("beyza")
    return {}

@app.post("/api/auth/password")
def password(r:Request,res:Response,a:Password):
    with db(True) as c: quota(c,"pw"+member(c,r)["id"],6)
    with db(True) as c:
        u=member(c,r)
        valid(verify(u["password"],a.old),"Mevcut şifre doğru değil.")
        c.execute("UPDATE users SET password=? WHERE id=?",(hasher.hash(a.password),u["id"]))
        c.execute("DELETE FROM sessions WHERE owner=?",(u["id"],))
        issue(c,r,res,u["id"])
    return {}

class EmailChange(BaseModel,extra="forbid"):
    email:str=Field(max_length=200)
    password:str=Field(max_length=128)

@app.post("/api/me/email")
def change_email(a:EmailChange,r:Request,res:Response):
    email=a.email.strip().lower()
    valid(re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+",email),"Geçerli bir e-posta adresi gir.")
    with db(True) as c: quota(c,"pw"+member(c,r)["id"],6)
    with db(True) as c:
        u=member(c,r)
        valid(verify(u["password"],a.password),"Mevcut şifre doğru değil.")
        check(not c.one("SELECT 1 FROM users WHERE email=?",email),409,"Bu e-posta adresi kullanılamıyor.")
        c.execute("UPDATE users SET email=? WHERE id=?",(email,u["id"]))
        c.execute("DELETE FROM sessions WHERE owner=?",(u["id"],))
        issue(c,r,res,u["id"])
        return view({**u,"email":email})

class Preferences(Input):
    invites:bool|None=None
    rev:int
    name:str|None=Field(default=None,min_length=1,max_length=60)
    size:Literal[100,125,150]|None=None
    focus:bool|None=None
    reader:bool|None=None
    gpt_reader:bool|None=None
    language:Literal["Türkçe","Azərbaycanca"]|None=None

@app.patch("/api/me/settings")
def preferences(a:Preferences,r:Request):
    with db(True) as c:
        u=member(c,r)
        current(u["rev"]==a.rev)
        changes=a.model_dump(exclude_none=True,exclude={"rev"})
        valid(changes)
        if "name" in changes and (active(u,"teacher") or active(u,"expert")):
            community.clean(changes["name"])
        if changes.get("invites") is False:
            c.execute("UPDATE offers SET state='withdrawn',teacher_unread=1 WHERE owner=? AND state IN ('asked','offered','accepted')",(u["id"],))
        value={**profile(u),**changes}
        c.execute("UPDATE profiles SET value=?,rev=rev+1 WHERE owner=?",(dump(value),u["id"]))
        return view(member(c,r))

def recovery_code(c,owner):
    code=secrets.token_hex(16)
    c.execute("INSERT OR REPLACE INTO recovery VALUES(?,?,?)",(owner,digest(code),now()+365*86400))
    return code

class Recover(BaseModel,extra="forbid"):
    email:str=Field(max_length=200)
    code:str=Field(max_length=128)
    password:str=Field(min_length=8,max_length=128)

@app.post("/api/auth/recover")
def recover(a:Recover,r:Request):
    with db(True) as c:quota(c,"recover"+r.client.host,8,600)
    with db(True) as c:
        row=c.one("""SELECT owner FROM recovery JOIN users ON users.id=owner
        WHERE email=? AND code=? AND expires>?""",a.email.strip().lower(),digest(a.code.strip()),now())
        valid(row,"Kod geçersiz, kullanılmış veya süresi dolmuş. E-posta adresini ve kodu kontrol et.")
        c.execute("UPDATE users SET password=? WHERE id=?",(hasher.hash(a.password),row["owner"]))
        c.execute("DELETE FROM sessions WHERE owner=?",(row["owner"],))
        return {"recovery":recovery_code(c,row["owner"])}

@app.post("/api/auth/{action}")
def auth(action:Literal["login","register"],a:Auth,r:Request,res:Response):
    email=a.email.strip().lower()
    valid(re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+",email),"Geçerli bir e-posta adresi gir.")
    with db(True) as c: quota(c,"login"+r.client.host,30)
    with db(True) as c:
        u=c.one("SELECT * FROM users WHERE email=?",email)
        if action=="register":
            valid(a.name.strip(),"Görünen adını yaz.")
            check(not u,409,"Kayıt oluşturulamadı. Giriş yapmayı deneyebilirsin.")
            owner=uid()
            c.execute("INSERT INTO users(id,email,password) VALUES(?,?,?)",(owner,email,hasher.hash(a.password)))
            c.execute("INSERT INTO school_roles VALUES(?,?)",(owner,a.school_role))
            c.execute("INSERT INTO profiles(owner,value) VALUES(?,?)",(owner,Profile(name=a.name).model_dump_json()))
        else:
            check(verify(u["password"] if u else dummy,a.password) and u,401,"E-posta veya şifre hatalı.")
            owner=u["id"]
        issue(c,r,res,owner)
        return dict(id=owner,recovery=recovery_code(c,owner) if action=="register" else None)

@app.get("/api/me/profile")
def get_profile(r:Request):
    with db() as c: return view(member(c,r))
@app.patch("/api/me/profile")
def patch(a:Edit,r:Request):
    with db(True) as c:
        u=member(c,r)
        check(u["rev"]==a.rev,409,"Bu ayarlar başka bir yerde değiştirildi.")
        value=a.model_dump(exclude={"rev"})
        if active(u,"teacher") or active(u,"expert"):
            community.clean(a.name)
            community.clean(a.specialty)
        if not a.invites:
            c.execute("UPDATE offers SET state='withdrawn' WHERE owner=? AND state IN ('asked','offered','accepted')",(u["id"],))
        if profile(u).get("share") and not a.share:
            c.execute("UPDATE offers SET state='withdrawn' WHERE channel=? AND state='accepted'",(u["id"],))
        c.execute("UPDATE profiles SET value=?,rev=rev+1 WHERE owner=?",(dump(value),u["id"]))
        return view(member(c,r))

from . import courses
app.include_router(courses.router)
from . import workspace
app.include_router(workspace.router)
from . import community
app.include_router(community.router)
from . import learn
app.include_router(learn.router)
from . import chat, credits
app.include_router(credits.router)
app.include_router(chat.router)
from . import resources
app.include_router(resources.router)
from . import sources
app.include_router(sources.router)
from . import school
app.include_router(school.router)
from . import voice
app.include_router(voice.router)
from . import pencil
app.include_router(pencil.router)

@app.get("/{path:path}")
def spa(path:str):
    base=Path("dist").resolve()
    f=(base/path).resolve()
    check(path.split("/")[0] not in ("api","health","ready") and f.is_relative_to(base),404,"Bulunamadı.")
    if f.is_file(): return FileResponse(f)
    check("." not in path and not path.startswith(("assets/","stickers/")) and (base/"index.html").exists(),404,"Bulunamadı.")
    return FileResponse(base/"index.html")







