import logging
from typing import Literal
from fastapi import APIRouter
from pydantic import Field
from .core import *
from .courses import rank
from .resources import resource
from .provider import generate

router=APIRouter(prefix="/api")
Mode=Literal["LEVEL","SUPPORT","STUDY"]
titles={"LEVEL":"Seviyemi ölç","SUPPORT":"Destek ve kariyer","STUDY":"Ders ve kaynak desteği"}
instructions={
"LEVEL":"Tek kısa soru sor. İki bağımsız örnek olmadan düzey belirleme. Çelişkide başka örnek sor. Kullanıcıya zorunlu ölçüm dayatma.",
"STUDY":"Soruyu anlaşılır biçimde açıkla. Küçük bir örnek ve kontrol sorusu ver. Kaynak parçaları varsa yalnız bu kanıtlara dayan. Doğrulanamayan yanıtta refs boş kalsın. Atıflara yalnız ilgili sayfa numaralarını ekle.",
"SUPPORT":"Sosyal destek, motivasyon veya kariyer konusunda empatik ve kısa yanıt ver. Tanı, tedavi veya puan verme. Mesleğe karar verme. Kariyer için iki farklı alan ve küçük bir proje öner. Konuşmayı akademik profile bağlama."}
safety='Sen Beyza, öğrenme rehberisin. Kullanıcının seçtiği açıklama dilinde yaz. Kimlik ve iletişim bilgisi isteme. İşlem yaptığını iddia etme. Verilen dersler dışında bağlantı veya kimlik önerme. Şu JSON anahtarlarını aynen kullan, adlarını çevirme: {"answer":"Türkçe açıklama","course":null,"refs":[2]}. refs yalnızca verilen kanıtta yer alan sayfa numaralarını içersin. '
emergency="Şu anda acil bir tehlike varsa Türkiye’de 112’yi ara. Güvendiğin bir yetişkinden hemen yardım iste. Bu kutu acil yardım hattı değildir."
unverified="Bu bilgiyi seçtiğin kaynakta doğrulayamadım."

class Turn(Input):
    id:str=Field(pattern=r"^[a-zA-Z0-9-]{6,64}$")
    thread:str=""
    mode:Mode
    text:str=Field(min_length=1)
    source:str=""
    page:int=0
    model:Literal["openai","anthropic"]="openai"
    language:Literal["Türkçe","İngilizce","Arapça"]|None=None
    retry:bool=False
    consent:bool=False

def evidence(c,a,u):
    x=resource(c,a.source,"explain")
    check("index" in x["rights"])
    if (a.language or profile(u)["language"])!=x["lang"]:check("translate" in x["rights"])
    valid(0<=a.page<len(x["pages"]))
    keywords=set(re.findall(r"\w{3,}",a.text.casefold()))
    docs=[]
    for i,page in enumerate(x["pages"]):
        for start in range(0,len(page),850):
            part=page[start:start+1000]
            docs.append((sum(w in part.casefold() for w in keywords),i==a.page,i+1,part))
    return [{"page":p,"passage":t} for score,here,p,t in sorted(docs,reverse=True)[:4] if score or here]

def present(c,t):
    v={k:t[k] for k in ("id","thread","text","state","source")}
    if t["source"]:
        try:resource(c,t["source"],"explain")
        except HTTPException:return {**v,"text":"Erişim kaldırıldı.","state":"removed","answer":None}
    return dict(**v,answer=json.loads(t["answer"]) if t["answer"] else None)

@router.get("/me/threads")
def history(r:Request,mode:Mode):
    with db() as c:
        u=member(c,r)
        return c.all("SELECT id,title FROM threads WHERE owner=? AND mode=? ORDER BY updated DESC,rowid DESC",u["id"],mode)

@router.get("/threads/{key}")
def detail(key:str,r:Request):
    with db() as c:
        u=member(c,r)
        x=c.one("SELECT mode FROM threads WHERE owner=? AND id=?",u["id"],key)
        check(x,404,"Görüşme kullanılamıyor.")
        return dict(**x,rows=[present(c,t) for t in c.all("SELECT * FROM turns WHERE thread=? ORDER BY rowid",key)])

@router.delete("/threads/{key}")
def remove(key:str,r:Request):
    with db(True) as c:
        u=member(c,r)
        c.execute("INSERT OR IGNORE INTO deleted SELECT owner,id FROM turns WHERE owner=? AND thread=?",(u["id"],key))
        c.execute("DELETE FROM threads WHERE owner=? AND id=?",(u["id"],key))
        return {}

def completion(a,payload):
    value=generate(safety+instructions[a.mode],payload,a.model)
    answer=value["answer"]
    valid(isinstance(answer,str) and 0<len(answer.strip())<=5000)
    result={"text":answer}
    if a.source:
        allowed={x["page"] for x in payload["passages"]}
        refs=value.get("refs")
        if not refs or not isinstance(refs,list) or not all(type(n)==int and n in allowed for n in refs):
            return {"text":unverified}
        result["refs"]=sorted(set(refs))
    elif value.get("course") in [x["id"] for x in payload["courses"]]:
        result["course"]=value["course"]
    return result

@router.post("/chat/turns")
def chat(a:Turn,r:Request):
    check(len(a.text)<=2000,413,"Mesajını kısaltıp tekrar deneyebilirsin.")
    valid(not a.source or a.mode=="STUDY")
    key=a.thread or uid()
    with db(True) as c:
        u=member(c,r)
        me=u["id"]
        p=profile(u)
        private=a.mode=="SUPPORT"
        if re.search(r"kendime zarar|intihar|ölmek istiyorum|acil tehlike|hayatım tehlikede|beni öldür",a.text,re.I):
            return dict(id=a.id,state="done",text=a.text,thread="",answer={"text":emergency,"local":True,"urgent":True})
        persist=not private or p['memory']
        check(not c.one("SELECT * FROM deleted WHERE id=? AND owner=?",a.id,me),409,"Görüşme silindi.")
        old=c.one("SELECT * FROM turns WHERE owner=? AND id=?",me,a.id)
        if old:
            key=old["thread"]
            current(old["text"]==a.text and old["source"]==a.source and (not a.thread or a.thread==key))
        if a.thread or old:
            check(c.one("SELECT * FROM threads WHERE id=? AND owner=? AND mode=?",key,me,a.mode))
        if old and (old["state"]=="done" or not a.retry or old['state']=='pending' and old["created"]>now()-60):return present(c,old)
        quota(c,"ai"+me,12)
        if not private: check(not c.one("SELECT id FROM attempts WHERE owner=? AND mode='Deneme' AND score IS NULL AND deadline>?",me,now()),403,"Deneme sürüyor. Önce sınavı teslim et.")
        docs=evidence(c,a,u) if a.source else []
        history=c.all("SELECT text,answer FROM turns WHERE owner=? AND thread=? AND state='done' AND source=? ORDER BY rowid DESC LIMIT 3",me,key,a.source)
        payload={"message":a.text,"language":a.language or p["language"],"history":[[x["text"][:500],json.loads(x["answer"])["text"][:500]] for x in reversed(history)],
                 "courses":[] if private or docs else [{k:x[k] for k in ("id","title","step")} for x in rank(c,u)["picks"]],"passages":docs}
        if persist:
            current(not c.one("SELECT id FROM turns WHERE thread=? AND state='pending' AND id!=? AND created>?",key,a.id,now()-60))
            if not old and not a.thread:
                title=titles[a.mode]+" · "+time.strftime("%H:%M") if private else a.text[:48]
                c.execute("INSERT INTO threads VALUES(?,?,?,?,?)",(key,me,a.mode,title,now()))
            c.execute("UPDATE threads SET updated=? WHERE id=?",(now(),key))
            c.execute("""INSERT INTO turns VALUES(?,?,?,?,'pending',NULL,?,?)
            ON CONFLICT(owner,id) DO UPDATE SET state='pending',created=excluded.created""",(a.id,me,key,a.text,now(),a.source))
    try:
        if private and (not a.consent or os.getenv("SUPPORT_AI")!="true"):
            result={"local":True,"text":"Bu özel alanda dış AI kapalı. İstersen seni en çok zorlayan kısmı yazıp rehberlik görüşmesi isteyebilirsin."}
        else:result=completion(a,payload)
    except Exception as exc:
        logging.getLogger(__name__).warning(
            "AI turn failed provider=%s exception=%s http_status=%s",
            a.model, type(exc).__name__, getattr(getattr(exc, "response", None), "status_code", None),
        )
        result=None
    state="done" if result else "error"
    with db(True) as c:
        check(member(c,r)["id"]==me)
        if a.source:evidence(c,a,u)
        if not persist:return dict(id=a.id,thread="",text=a.text,state=state,answer=result)
        current(c.execute("UPDATE turns SET state=?,answer=? WHERE id=? AND owner=? AND state='pending'",(state,dump(result),a.id,me)).rowcount)
        return present(c,c.one("SELECT * FROM turns WHERE id=? AND owner=?",a.id,me))

