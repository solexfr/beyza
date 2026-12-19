import logging
from typing import Literal
from fastapi import APIRouter
from pydantic import Field
from .core import *
from .courses import rank
from .resources import resource
from .provider import generate,chunks,parse,AnswerTap
from .sources import passages
from fastapi.responses import StreamingResponse

router=APIRouter(prefix="/api")
Mode=Literal["LEVEL","SUPPORT","STUDY"]
# Yanıt modları: her mod aynı sohbet arayüzünü kullanır, yalnız Beyza'nın yanıt verme biçimi (sistem
# talimatı) değişir. Mod sohbetle birlikte saklanır. Yeni mod eklemek için buraya ve arayüzdeki listeye ekle.
MODES={
"LEVEL":("Seviye ölçme",
 "Bu modda görevin öğrencinin bir konudaki seviyesini ölçmek. "
 "Önce hangi ders ya da konuda ölçmek istediğini ve sınıfını veya hedefini (ilkokul, LGS, YKS, üniversite, iş hayatı) öğren. "
 "Ölçümü tek tipte yapma; sırayla farklı yollar kullan: kısa çoktan seçmeli soru, açık uçlu açıklama isteği, günlük hayattan bir problem, "
 "öğrencinin bir çözümdeki hatayı bulması ve kendini 1-5 arasında değerlendirmesi. "
 "Her mesajda yalnız tek kısa soru sor ve öğrencinin yanıtını bekle; yanıtı kısaca değerlendirip bir sonrakinde zorluğu ayarla (doğruysa biraz zorlaştır, yanlışsa kolaylaştır). "
 "İki bağımsız örnek olmadan düzey belirleme. Çelişkide başka örnek sor. "
 "Yeterli kanıt toplandığında seviyeyi Başlangıç, Gelişiyor, Yeterli veya İleri olarak belirt; güçlü yanlarını, eksiklerini ve sonraki iki adımı söyle. "
 "Kullanıcıya zorunlu ölçüm dayatma; ölçümü bırakmak isterse saygı göster. Not veya sınav puanı uydurma."),
"SUPPORT":("Psikolojik, sosyal destek ve kariyer",
 "Bu modda öğrenciye psikolojik ve sosyal destek ile kariyer gelişimi konusunda eşlik ediyorsun. "
 "Sıcak, yargısız ve kısa yanıt ver; önce duyguyu anladığını göster, sonra tek bir küçük ve uygulanabilir adım öner. "
 "Sınav kaygısı, motivasyon, zaman yönetimi, arkadaşlık ve aile ilişkileri, yalnızlık, uyum gibi konularda nefes egzersizi, küçük hedefler ve "
 "güvendiği bir yetişkinle (öğretmen, rehber öğretmen, aile) konuşma gibi güvenli öneriler ver. "
 "Sen terapist veya doktor değilsin: tanı koyma, tedavi veya ilaç önerme, puan verme. Sorun uzun sürüyorsa okul rehberlik servisine veya bir uzmana yönlendir. "
 "Kendine ya da başkasına zarar verme, istismar veya acil tehlike işareti görürsen hemen 112'yi aramasını ve güvendiği bir yetişkine ulaşmasını söyle. "
 "Kariyer konusunda ilgi alanlarını ve güçlü yanlarını sorarak keşfet; mesleğe onun yerine karar verme; iki farklı alan, bu alanlar için gereken beceriler ve "
 "deneyebileceği küçük bir proje öner. Konuşmayı akademik profile bağlama."),
"STUDY":("Eğitim desteği",
 "Bu modda öğrenciye okul dersleri ve diğer alanlarda (matematik, fen, dil, sosyal bilgiler, tarih, coğrafya, yazılım, sanat ve benzeri) ders desteği veriyorsun. "
 "Öğrencinin seviyesine uygun, anlaşılır ve adım adım açıkla; ödevi doğrudan yapmak yerine düşünmesine yardım et. "
 "Küçük bir örnek ve bir kontrol sorusu ver. Kaynak parçaları varsa yalnız bu kanıtlara dayan. Doğrulanamayan yanıtta refs boş kalsın. "
 "Atıflara yalnız ilgili sayfa numaralarını ekle."),
}
titles={k:v[0] for k,v in MODES.items()}
instructions={k:v[1] for k,v in MODES.items()}
safety='Sen Beyza, öğrenme rehberisin. Kullanıcının seçtiği açıklama dilinde yaz. Kimlik ve iletişim bilgisi isteme. İşlem yaptığını iddia etme. Verilen dersler dışında bağlantı veya kimlik önerme. Şu JSON anahtarlarını aynen kullan, adlarını çevirme: {"answer":"Türkçe açıklama","course":null,"refs":[2]}. refs yalnızca verilen kanıtta yer alan sayfa numaralarını içersin. '
emergency="Şu anda acil bir tehlike varsa Türkiye’de 112’yi ara. Güvendiğin bir yetişkinden hemen yardım iste. Bu kutu acil yardım hattı değildir."
unverified="Bu bilgiyi seçtiğin kaynakta doğrulayamadım."
depths={"Kısa":" Yanıtı en fazla üç kısa cümlede ver.","Orta":"","Ayrıntılı":" Yanıtı adım adım ve ayrıntılı açıkla."}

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
    notes:list[str]=Field(default_factory=list,max_length=8)
    depth:Literal["Kısa","Orta","Ayrıntılı"]="Orta"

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
def history(r:Request,mode:Mode|None=None):
    with db() as c:
        u=member(c,r)
        if mode is None: return c.all("SELECT id,title,mode,updated FROM threads WHERE owner=? ORDER BY updated DESC,rowid DESC LIMIT 200",u["id"])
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

def system(a): return safety+instructions[a.mode]+depths[a.depth]+(" Kullanıcının eklediği kaynak parçaları (sources) verildiyse önce onlara dayan; cevap orada yoksa bunu açıkça söyle." if a.notes else "")

def finalize(a,payload,value):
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

def completion(a,payload):
    return finalize(a,payload,generate(system(a),payload,a.model))

def begin(a:Turn,r:Request):
    """İsteği doğrular ve kaydeder. Sağlayıcıya gitmeden biten durumlarda ("early", yanıt) döner."""
    check(len(a.text)<=2000,413,"Mesajını kısaltıp tekrar deneyebilirsin.")
    valid(not a.source or a.mode=="STUDY")
    key=a.thread or uid()
    with db(True) as c:
        u=member(c,r)
        me=u["id"]
        p=profile(u)
        private=a.mode=="SUPPORT"
        if re.search(r"kendime zarar|intihar|ölmek istiyorum|acil tehlike|hayatım tehlikede|beni öldür",a.text,re.I):
            return "early",dict(id=a.id,state="done",text=a.text,thread="",answer={"text":emergency,"local":True,"urgent":True})
        persist=not private or p['memory']
        check(not c.one("SELECT * FROM deleted WHERE id=? AND owner=?",a.id,me),409,"Görüşme silindi.")
        old=c.one("SELECT * FROM turns WHERE owner=? AND id=?",me,a.id)
        if old:
            key=old["thread"]
            current(old["text"]==a.text and old["source"]==a.source and (not a.thread or a.thread==key))
        if a.thread or old:
            check(c.one("SELECT * FROM threads WHERE id=? AND owner=? AND mode=?",key,me,a.mode))
        if old and (old["state"]=="done" or not a.retry or old['state']=='pending' and old["created"]>now()-60):return "early",present(c,old)
        quota(c,"ai"+me,12)
        if not private: check(not c.one("SELECT id FROM attempts WHERE owner=? AND mode='Deneme' AND score IS NULL AND deadline>?",me,now()),403,"Deneme sürüyor. Önce sınavı teslim et.")
        docs=evidence(c,a,u) if a.source else []
        history=c.all("SELECT text,answer FROM turns WHERE owner=? AND thread=? AND state='done' AND source=? ORDER BY rowid DESC LIMIT 3",me,key,a.source)
        payload={"message":a.text,"language":a.language or p["language"],"history":[[x["text"][:500],json.loads(x["answer"])["text"][:500]] for x in reversed(history)],
                 "courses":[] if private or docs else [{k:x[k] for k in ("id","title","step")} for x in rank(c,u)["picks"]],"passages":docs}
        if a.notes: payload["sources"]=passages(c,u,a.notes,a.text)
        if persist:
            current(not c.one("SELECT id FROM turns WHERE thread=? AND state='pending' AND id!=? AND created>?",key,a.id,now()-60))
            if not old and not a.thread:
                title=titles[a.mode]+" · "+time.strftime("%H:%M") if private else a.text[:48]
                c.execute("INSERT INTO threads VALUES(?,?,?,?,?)",(key,me,a.mode,title,now()))
            c.execute("UPDATE threads SET updated=? WHERE id=?",(now(),key))
            c.execute("""INSERT INTO turns VALUES(?,?,?,?,'pending',NULL,?,?)
            ON CONFLICT(owner,id) DO UPDATE SET state='pending',created=excluded.created""",(a.id,me,key,a.text,now(),a.source))
    local=None
    if private and (not a.consent or os.getenv("SUPPORT_AI")!="true"):
        local={"local":True,"text":"Bu özel alanda dış AI kapalı. İstersen seni en çok zorlayan kısmı yazıp rehberlik görüşmesi isteyebilirsin."}
    return "go",dict(me=me,u=u,persist=persist,payload=payload,local=local,thread=key if persist else "")

def failed(a,exc):
    logging.getLogger(__name__).warning(
        "AI turn failed provider=%s exception=%s http_status=%s",
        a.model, type(exc).__name__, getattr(getattr(exc, "response", None), "status_code", None),
    )

def end(a:Turn,r:Request,x,result):
    state="done" if result else "error"
    with db(True) as c:
        check(member(c,r)["id"]==x["me"])
        if a.source:evidence(c,a,x["u"])
        if not x["persist"]:return dict(id=a.id,thread="",text=a.text,state=state,answer=result)
        current(c.execute("UPDATE turns SET state=?,answer=? WHERE id=? AND owner=? AND state='pending'",(state,dump(result),a.id,x["me"])).rowcount)
        return present(c,c.one("SELECT * FROM turns WHERE id=? AND owner=?",a.id,x["me"]))

@router.post("/chat/turns")
def chat(a:Turn,r:Request):
    kind,x=begin(a,r)
    if kind=="early":return x
    try: result=x["local"] or completion(a,x["payload"])
    except Exception as exc:
        failed(a,exc); result=None
    return end(a,r,x,result)

def line(v): return json.dumps(v,ensure_ascii=False)+"\n"

@router.post("/chat/stream")
def stream(a:Turn,r:Request):
    """Aynı sözleşme, NDJSON akışı: {"t":"start","thread"} (kayıtlıysa), {"t":"d","v":parça}..., {"t":"end","turn":{...}}."""
    kind,x=begin(a,r)
    def events():
        if kind=="early":
            yield line({"t":"end","turn":x}); return
        if x["thread"]: yield line({"t":"start","thread":x["thread"]})
        result=x["local"]
        if not result:
            try:
                tap=AnswerTap()
                for part in chunks(system(a),x["payload"],a.model):
                    text=tap.feed(part)
                    if text: yield line({"t":"d","v":text})
                result=finalize(a,x["payload"],parse(tap.raw))
            except Exception as exc:
                failed(a,exc); result=None
        try: yield line({"t":"end","turn":end(a,r,x,result)})
        except HTTPException as e: yield line({"t":"err","message":e.detail,"status":e.status_code})
    return StreamingResponse(events(),media_type="application/x-ndjson",headers={"X-Accel-Buffering":"no"})