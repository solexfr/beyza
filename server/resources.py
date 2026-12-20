import io,subprocess,textwrap,threading
from typing import Literal
from fastapi import APIRouter,UploadFile,BackgroundTasks,Response
from pydantic import Field
from .core import *
from .courses import catalog,summary

router=APIRouter(prefix="/api")
RIGHTS=['view','index','explain','translate','reuse_exact','adapt','offline','export']
lock=threading.Lock()

def seed(c):
    for k,t in catalog.items():
        item=summary(k)
        body=dict(pages=[t[4]+"\n"+t[5],t[6],t[7]],video="",exercise=t[6],glossary=t[7],source="Beyza · özgün çalışma")
        c.execute("""INSERT OR IGNORE INTO resources(id,series,rev,owner,kind,title,topic,level,lang,body,rights,status,created)
            VALUES(?,?,1,'beyza','Makale',?,?,?,'Türkçe',?,?,'published',?)""",
            ('R'+k,k,t[0],t[1],t[2],dump(body),dump(['view','index','explain','translate','offline','export']),now()))

def expose(x):
    body=json.loads(x['body'])
    return {**{k:x[k] for k in ('id','rev','title','kind','topic','level','lang')},
            "author":x.get('author') or "Beyza","minutes":max(1,len(' '.join(body['pages']).split())//150),
            "desc":body['source'][:80],"low":bool(body['exercise']),"exam":x['level']}

def published(c,rid=None):
    return c.all("""SELECT r.*,u.institution author FROM resources r LEFT JOIN users u ON u.id=r.owner
    WHERE r.status='published' AND (r.owner='beyza' OR (u.role='teacher' AND u.until>?))
    AND r.kind!='Soru' AND (? IS NULL OR r.id=?) ORDER BY r.created DESC""",now(),rid,rid)

def resource(c,key,right="view"):
    rows=published(c,key)
    check(rows,404,"Kaynak artık kullanılamıyor. Kataloğa dön.")
    x=rows[0]
    if key.startswith("sunum-ders-"):
        teacher=c.one("SELECT value FROM profiles JOIN users ON profiles.owner=users.id WHERE users.example=1 AND users.id LIKE 'sunum-ogretmen%' AND users.id=?",x["owner"])
        if teacher:x["author"]=json.loads(teacher["value"])["name"]
    rights=json.loads(x['rights'])
    check(right in rights and 'view' in rights)
    return {**expose(x),**json.loads(x['body']),"rights":rights,"created":x['created']}

@router.get("/public/resources")
def public():
    with db() as c:
        rows=published(c)
        names={r["owner"]:json.loads(r["value"])["name"] for r in c.all(
            "SELECT p.owner,p.value FROM profiles p JOIN users u ON p.owner=u.id WHERE u.example=1 AND u.id LIKE 'sunum-ogretmen%'")}
        counts={r["resource"]:r["n"] for r in c.all("SELECT resource,count(*) n FROM marks WHERE resource LIKE 'sunum-ders-%' GROUP BY resource")}
        for row in rows:
            if row["id"].startswith("sunum-ders-"):
                row["author"]=names.get(row["owner"],row["author"])
        return [dict(expose(row),popularity=counts.get(row["id"],0)) for row in rows]

# Original companion material, independent of permissions on the source files.
STUDY_CARDS={
    "sunum-ders-kesir": ("Payda neden değişmiyor?", "Bütün hep dört eş parçaya ayrılıyor. Boyanan parça sayısını pay, toplam parça sayısını payda gösterir.", "Bir kâğıdı dörde katla. Üç parçayı boya ve kalan kısmı kesirle yaz."),
    "sunum-ders-alan": ("Alanı nasıl kontrol ederim?", "Kareleri önce tek tek say. Ardından bir satırdaki kare sayısını satır sayısıyla çarp. İki sonuç aynı olmalı.", "Kareli kâğıtta alanları eşit, kenarları farklı iki dikdörtgen çiz."),
    "sunum-ders-ritim": ("Kısa vuruşları nasıl ayırt ederim?", "Ayağınla sabit bir tempo tut. Tek adımda iki ses duyduğunda kısa vuruşları buldun.", "Uzun sesleri çizgi, kısa sesleri nokta ile göster. Kalıbı el çırparak tekrarla."),
    "sunum-ders-perde": ("Perde ile ses şiddeti aynı mı?", "Perde sesin ince ya da kalın duyulmasıdır. Şiddet ise sesin ne kadar güçlü duyulduğunu anlatır.", "Bir melodiyi mırıldan. İncelen sesler için yukarı, kalınlaşanlar için aşağı ok çiz."),
    "sunum-ders-ana-fikir": ("Ana fikri ayrıntıdan nasıl ayırırım?", "Ana fikir metnin tamamını açıklar. Bir ayrıntıyı çıkarınca metnin temel mesajı genellikle değişmez.", "Metne iki başlık öner. Hangisi bütün paragrafı kapsıyor? Seçimini bir cümleyle açıkla."),
    "sunum-ders-olcu": ("Neden ölçümü tekrar ederiz?", "Cetvelin konumu ve bakış açısı küçük farklara neden olabilir. Her denemede aynı başlangıç noktasını kullan.", "Bir kitabın enini üç kez ölç. Sonuçları aynı birimle yaz. En büyük ve en küçük değer arasındaki farkı bul.")
}

@router.get("/resources/{key}/study-sheet")
def study_sheet(key:str,r:Request):
    with db() as c:
        member(c,r)
        resource(c,key)
        check(key in STUDY_CARDS,404,"Ders notu bulunamadı.")
    question,hint,practice=STUDY_CARDS[key]
    return make_pdf([f"Beyza · Ders notu\n\n{question}\n{hint}\n\nKendin dene\n{practice}"])


@router.get("/resources/{key}")
def read(key:str,r:Request):
    with db() as c:
        u=member(c,r)
        mark=c.one("SELECT * FROM marks WHERE owner=? AND resource=?",u['id'],key)
        return dict(**resource(c,key),mark=mark or {},code=uid()[:10],study=STUDY_CARDS.get(key))

@router.post("/resources/{key}/mark")
def mark(key:str,r:Request,page:int=0,saved:int|None=None,done:bool=False,event:str=''):
    with db(True) as c:
        u=member(c,r)
        # Online lessons record completion without requesting an offline copy.
        x=resource(c,key,"offline" if done and key not in STUDY_CARDS else "view")
        if done:
            valid(re.fullmatch(r'[a-z0-9-]{8,64}',event))
            c.execute('INSERT OR IGNORE INTO sync VALUES(?,?,?,?)',(event,u['id'],key,now()))
        valid(0<=page<len(x["pages"]) and saved in (None,0,1))
        c.execute("""INSERT INTO marks VALUES(?,?,?,coalesce(?,0),?) ON CONFLICT(owner,resource)
         DO UPDATE SET position=CASE WHEN excluded.done=1 THEN position ELSE excluded.position END,saved=coalesce(?,saved),done=max(done,excluded.done)""",(u['id'],key,page,saved,done,saved))
        return {}

@router.get("/resources/{key}/package")
def package(key:str,r:Request):
    with db() as c:
        u=member(c,r)
        x=resource(c,key,"offline")
        valid(x["kind"]!="Video" and x["exercise"] and x["glossary"])
        pack={k:x[k] for k in ("id","title","rev","pages","glossary","exercise")}
        return dict(**pack,owner=u['id'],expires=now()+604800,bytes=len(dump(pack).encode()))

@router.get("/resources/{key}/export")
def export(key:str,r:Request):
    with db() as c:
        member(c,r)
        x=resource(c,key,"export")
    return make_pdf(x["pages"])

def make_pdf(pages):
    from reportlab.pdfgen.canvas import Canvas
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    font=os.getenv("PDF_FONT","C:/Windows/Fonts/arial.ttf" if os.name=="nt" else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
    check(Path(font).exists(),503,"Föy yazı tipi eksik. Daha sonra tekrar dene.")
    pdfmetrics.registerFont(TTFont("Study",font))
    buf=io.BytesIO()
    pdf=Canvas(buf,pagesize=(595,842))
    banner="Beyza · Kişisel çalışma kopyası · "+uid()[:12]
    for page in pages:
        lines=[s for line in page.splitlines() for s in (textwrap.wrap(line,50) or [""])]
        for start in range(0,len(lines),36):
            pdf.setFont('Study',11)
            pdf.drawString(40,805,banner)
            pdf.saveState()
            pdf.translate(298,421)
            pdf.rotate(40)
            pdf.setFillColorRGB(.86,.86,.86)
            pdf.setFont('Study',20)
            pdf.drawCentredString(0,0,banner)
            pdf.restoreState()
            for n,line in enumerate(lines[start:start+36]):pdf.drawString(40,750-n*19,line)
            pdf.showPage()
    pdf.save()
    return Response(buf.getvalue(),media_type="application/pdf",headers={"Content-Disposition":"attachment; filename=beyza.pdf"})

class Draft(Input):
    id:str=Field(pattern=r'^[a-zA-Z0-9_-]{4,64}$')
    previous:str=""
    kind:Literal['Makale','Kitap','Video','Ders notu','Soru']
    title:str=Field(min_length=2,max_length=120)
    topic:str=Field(min_length=2,max_length=80)
    level:str=Field(min_length=2,max_length=60)
    lang:Literal['Türkçe','İngilizce','Arapça']
    content:str=Field(min_length=1,max_length=150000)
    source:str=Field(max_length=250)
    video:str=Field(max_length=20,default="")
    exercise:str=Field(max_length=600)
    glossary:str=Field(max_length=600)
    rights:list[str]=Field(max_length=8)
    submit:bool
    options:list[str]=Field(max_length=5,default=[])
    correct:int=0

def validate_question(a):
    valid(3<=len(a.options)<=5 and all(0<len(i)<300 for i in a.options) and len({i.casefold() for i in a.options})==len(a.options) and 0<=a.correct<len(a.options) and a.exercise,"Farklı seçenekler, tek yanıt ve gerekçe gir.")
    valid(a.options[a.correct].casefold() not in a.content.casefold().split(),"Yanıtı soruda açıklama.")

@router.post("/studio")
def studio(a:Draft,r:Request):
    with db(True) as c:
        u=member(c,r)
        check(a.kind=='Soru' or active(u,'teacher'))
        valid(set(a.rights)<=set(RIGHTS))
        if a.submit:
            valid(a.source and 'view' in a.rights,"Hak kaynağını ve görüntüleme iznini belirt.")
            if a.kind=='Video':valid(re.fullmatch(r"[\w-]{11}",a.video,re.ASCII) and 'offline' not in a.rights and 'export' not in a.rights,"Video kimliğini ve izinleri kontrol et.")
            if 'offline' in a.rights:valid(a.exercise and a.glossary,"Alıştırma ve sözlük gerekli.")
            if a.kind=='Soru':validate_question(a)
        parent=c.one("SELECT * FROM resources WHERE id=? AND owner=?",a.previous,u["id"])
        if a.previous:check(parent)
        pages=[p.strip() for p in a.content.split("\n---\n") if p.strip()]
        valid(0<len(pages)<=100)
        body=dump(dict(pages=pages,source=a.source,exercise=a.exercise,glossary=a.glossary,video=a.video,options=a.options,correct=a.correct))
        prev=c.one("SELECT * FROM resources WHERE id=?",a.id)
        if prev:
            check(prev['owner']==u['id'])
            if prev["status"]=="pending" and prev["body"]==body:return {"id":a.id}
            current(prev["status"] in ('draft','changes'))
        series=parent["series"] if parent else a.id
        rev=prev["rev"] if prev else c.one("SELECT coalesce(max(rev),0)+1 n FROM resources WHERE series=?",series)["n"]
        c.execute("""INSERT INTO resources(id,series,rev,owner,kind,title,topic,level,lang,body,rights,status,created)
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET
        kind=excluded.kind,title=excluded.title,topic=excluded.topic,level=excluded.level,lang=excluded.lang,
        body=excluded.body,rights=excluded.rights,status=excluded.status""",
        (a.id,series,rev,u["id"],a.kind,a.title,a.topic,a.level,a.lang,body,dump(a.rights),'pending' if a.submit else 'draft',now()))
        return {"id":a.id}

@router.get("/studio")
def submissions(r:Request):
    with db() as c:
        u=member(c,r)
        return [dict(**expose(x),**json.loads(x["body"]),rights=json.loads(x["rights"]),mine=x["owner"]==u["id"],status=x["status"],review=x["review"]) for x in c.all(
            "SELECT * FROM resources WHERE owner=? OR (? AND status IN ('pending','published') AND owner!='beyza') ORDER BY created DESC",u["id"],(active(u,'reviewer') and not sandbox_staff(u)))]

class Review(Input):
    action:Literal['published','rejected','changes','suspended','withdrawn']
    note:str=Field(min_length=3,max_length=500)
@router.post("/studio/{key}")
def review(key:str,a:Review,r:Request):
    with db(True) as c:
        u=member(c,r)
        x=c.one("SELECT * FROM resources WHERE id=?",key)
        check(x and x["owner"]!="beyza")
        if a.action=="withdrawn":check(x["owner"]==u["id"])
        else:
            check((active(u,"reviewer") and not sandbox_staff(u)) and x["owner"]!=u["id"])
            current(x['status']==('published' if a.action=='suspended' else 'pending'))
        if a.action=="published":
            if x['kind']!='Soru':check(active(c.one("SELECT * FROM users WHERE id=?",x["owner"]),"teacher"))
            current(not c.one("SELECT id FROM resources WHERE series=? AND rev>? AND status='published'",x['series'],x['rev']))
            c.execute("UPDATE resources SET status='old' WHERE series=? AND status='published'",(x["series"],))
        c.execute("UPDATE resources SET status=?,review=?,reviewer=? WHERE id=?",(a.action,a.note,u['id'],key))
        return {}

def scan(image):
    buf=io.BytesIO()
    image.save(buf,format='PNG')
    out=subprocess.run(["node","server/ocr.cjs"],input=buf.getvalue(),capture_output=True,timeout=60,check=True)
    result=json.loads(out.stdout)
    if result["confidence"]<60 or not result["text"].strip(): raise ValueError()
    return result["text"]

def extract(data,mime):
    from PIL import Image
    if mime in ("text/plain","text/markdown"):
        text=data.decode("utf-8-sig")
        if "\0" in text:raise ValueError()
        return text
    if mime=="application/pdf" and data.startswith(b'%PDF'):
        import pypdfium2 as pdf
        pages=[]
        with pdf.PdfDocument(data) as doc:
            if len(doc)>50:raise ValueError()
            for page in doc:
                text=page.get_textpage().get_text_bounded().strip()
                pages.append(text or scan(page.render(scale=1800/max(page.get_size())).to_pil()))
        return "\n---\n".join(pages)
    image=Image.open(io.BytesIO(data))
    if image.width*image.height>16000000 or Image.MIME[image.format]!=mime: raise ValueError()
    return scan(image)

def process(key,data,mime):
    with lock:
        with db(True) as c:
            if not c.execute("UPDATE jobs SET status='working' WHERE id=? AND status='waiting'",(key,)).rowcount:return
        try:
            content=extract(data,mime)
            if not 0<len(content.strip())<=150000:raise ValueError()
            state="ready"
        except Exception:content,state="","error"
        with db(True) as c:c.execute("UPDATE jobs SET status=?,result=? WHERE id=? AND status='working'",(state,content,key))

@router.post("/upload")
def upload(r:Request,file:UploadFile,tasks:BackgroundTasks):
    with db(True) as c:
        u=member(c,r)
        quota(c,"ocr"+u['id'],15)
        key=uid()
        valid(file.content_type in ("application/pdf","image/png","image/jpeg","text/plain","text/markdown"),"PDF, PNG, JPG, TXT ve MD dosyaları ekleyebilirsiniz.")
        data=file.file.read(20971521)
        check(0<len(data)<=20971520,413,"Dosya başına sınır 20 MB.")
        c.execute("DELETE FROM jobs WHERE expires<=?",(now(),))
        c.execute("INSERT INTO jobs VALUES(?,?,'waiting','',?)",(key,u['id'],now()+3600))
    tasks.add_task(process,key,data,file.content_type)
    return {"id":key}

@router.api_route("/upload/{key}",methods=["GET","DELETE"])
def job(key:str,r:Request):
    with db(r.method=="DELETE") as c:
        u=member(c,r)
        j=c.one("SELECT status,result FROM jobs WHERE id=? AND owner=? AND expires>?",key,u["id"],now())
        check(j,404,"Yükleme bulunamadı.")
        if r.method=="DELETE":
            c.execute("DELETE FROM jobs WHERE id=?",(key,))
            c.execute("DELETE FROM activities WHERE owner=? AND instr(task,?)>0",(u["id"],key))
        return j
