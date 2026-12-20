from typing import Literal
from fastapi import APIRouter
from pydantic import Field
from .credits import charge, price
from .core import *
from .resources import resource,published
from .provider import generate

router=APIRouter(prefix="/api")
lessons=json.loads(Path(__file__).with_name("lessons.json").read_text(encoding="utf8"))
lang=["Türkçe","İngilizce","Arapça"]

class Step(Input):
    resource:str
    position:int=0
    task:Literal["Öğren","Uygula","Yeniden dene"]
    done:bool=False
    later:bool=False

class Plan(Input):
    rev:int
    steps:list[Step]=Field(max_length=40)

@router.get("/plans")
def plan(r:Request):
    with db() as c:
        u=member(c,r)
        x=c.one("SELECT * FROM plans WHERE owner=?",u["id"])
        return {"rev":x["rev"] if x else 0,"steps":json.loads(x["steps"]) if x else []}

@router.post("/plans")
def update(a:Plan,r:Request):
    with db(True) as c:
        u=member(c,r)
        old=c.one("SELECT * FROM plans WHERE owner=?",u["id"])
        current((old["rev"] if old else 0)==a.rev)
        p=profile(u)
        for step in a.steps:
            x=resource(c,step.resource)
            valid(0<=step.position<len(x["pages"]))
            valid(step.resource not in ["R"+k for k in p["hidden"]] and (x["kind"]!="Video" or p["video"]),"Gizlediğin konuyu önce Ayarlar’dan aç.")
        c.execute("INSERT OR REPLACE INTO plans VALUES(?,?,?)",(u["id"],a.rev+1,dump([s.model_dump() for s in a.steps])))
        return {"rev":a.rev+1}

class Word(Input):
    source:str
    pair:str
    word:str=Field(min_length=1,max_length=800)
    meaning:str=Field(min_length=1,max_length=5000)

def pair_ok(pair):valid(pair in [a+"-"+b for a in lang for b in lang])

@router.post("/words")
def word(a:Word,r:Request):
    pair_ok(a.pair)
    with db(True) as c:
        u=member(c,r)
        resource(c,a.source,"explain")
        c.execute("INSERT OR IGNORE INTO words(owner,pair,word,source,meaning) VALUES(?,?,?,?,?)",(u["id"],a.pair,a.word,a.source,a.meaning))
        return {}

@router.get("/words")
def words(pair:str,r:Request):
    pair_ok(pair)
    with db() as c:
        u=member(c,r)
        allowed={x["id"] for x in published(c)}
        return [x for x in c.all("SELECT rowid id,* FROM words WHERE owner=? AND pair=?",u["id"],pair) if x["source"] in allowed or x["source"]=="unit"]

@router.delete("/words")
def reset(pair:str,r:Request):
    with db(True) as c:
        c.execute("DELETE FROM words WHERE pair=? AND owner=?",(pair,member(c,r)["id"]))
        return {}

lexicon=[["kitap","book","كتاب"],["kalem","pencil","قلم"],["elma","apple","تفاحة"],["okul","school","مدرسة"]]
sentences=[["Bir kitap okuyorum","I read a book","أقرأ كتابًا"],["Bu bir kalem","This is a pencil","هذا قلم"],["Bir elma yiyorum","I eat an apple","آكل تفاحة"],["Okula gidiyorum","I go to school","أذهب إلى المدرسة"]]

@router.get("/unit")
def unit(pair:str,r:Request):
    pair_ok(pair)
    with db() as c:member(c,r)
    s,t=map(lang.index,pair.split("-"))
    return [dict(word=w[s],meaning=w[t],sentence=sentences[i][s],translation=sentences[i][t]) for i,w in enumerate(lexicon)]

@router.post("/unit")
def record(pair:str,index:int,correct:bool,r:Request):
    pair_ok(pair)
    valid(0<=index<len(lexicon))
    s,t=map(lang.index,pair.split("-"))
    w=lexicon[index]
    with db(True) as c:
        me=member(c,r)['id']
        c.execute("""INSERT INTO words VALUES(?,?,?,'unit',?,?) ON CONFLICT(owner,pair,word,source)
            DO UPDATE SET score=excluded.score""",(me,pair,w[s],w[t],1 if correct else -1))
        return {}

def pool(c):
    items=[]
    for i,lesson in enumerate(lessons):
        for j,(stem,ans,*wrong) in enumerate(lesson["items"]):
            n=(j+1)%3
            wrong.insert(n,ans)
            items.append(dict(id=f"demo-{i}-{j}",stem=stem,options=wrong,correct=n,reason=lesson["summary"],topic=lesson["title"],origin="Beyza · ders bankası",level=["İlkokul","LGS","TYT","AYT","Okul","Üniversite"][i]))
    for x in c.all("""SELECT r.*,u.role,u.until FROM resources r JOIN users u ON u.id=r.owner
      WHERE kind='Soru' AND status='published'"""):
        if not {"view","reuse_exact"}<=set(json.loads(x['rights'])):continue
        b=json.loads(x["body"])
        items.append(dict(id=x['id'],stem=b["pages"][0],options=b["options"],correct=b["correct"],reason=b["exercise"],topic=x["topic"],origin=b["source"]+" · v"+str(x["rev"]),level=x["level"]))
    for q in items:
        fix=c.one("SELECT * FROM corrections WHERE item=?",q["id"])
        if fix:q.update(correct=fix["answer"],reason=fix["reason"])
    return items

def result(c,x):
    questions=json.loads(x["questions"])
    answers=json.loads(x["answers"])
    if x["score"] is None and x["deadline"]<=now():grade(c,x)
    scored=x["score"] is not None
    return dict(id=x['id'],kind=x["kind"],mode=x["mode"],remaining=max(0,x['deadline']-now()),score=x['score'],answers=answers,rev=x["revision"],
        questions=[q if scored or (x["mode"]=="Çalışma" and q["id"] in answers) else {k:v for k,v in q.items() if k not in ("correct","reason")} for q in questions],
        scores=c.all("SELECT * FROM scores WHERE attempt=?",x["id"]),appeals=c.all("SELECT * FROM appeals WHERE attempt=?",x["id"]))

def grade(c,x,note="Teslim edildi"):
    answers=json.loads(x["answers"])
    x["score"]=sum(answers.get(q["id"])==q["correct"] for q in json.loads(x["questions"]))
    c.execute("UPDATE attempts SET score=?,questions=? WHERE id=?",(x["score"],x["questions"],x["id"]))
    c.execute("INSERT INTO scores VALUES(?,?,?,?)",(x["id"],x["score"],note,now()))

@router.get("/exams")
def exams(r:Request):
    with db() as c:
        u=member(c,r)
        choices={}
        for q in pool(c):
            k=q['level']+" · "+q["topic"]
            choices[k]=choices.get(k,0)+1
        return dict(choices=choices,attempts=c.all("SELECT id,kind,mode,score FROM attempts WHERE owner=? ORDER BY rowid DESC",u['id']),
         appeals=c.all("SELECT a.*,t.questions FROM appeals a JOIN attempts t ON t.id=a.attempt WHERE a.decision IS NULL AND a.owner!=?",u["id"]) if (active(u,'reviewer') and not sandbox_staff(u)) else [])

class Exam(Input):
    id:str=Field(pattern=r"^[a-zA-Z0-9-]{6,64}$")
    kind:str
    mode:Literal["Çalışma","Deneme"]
    count:int=Field(ge=1,le=30)
    minutes:int=Field(ge=1,le=90)

@router.post("/exams")
def start(a:Exam,r:Request):
    with db(True) as c:
        u=member(c,r)
        old=c.one("SELECT * FROM attempts WHERE id=?",a.id)
        if old:
            check(old["owner"]==u["id"])
            return result(c,old)
        items=[q for q in pool(c) if q['level']+" · "+q["topic"]==a.kind]
        valid(len(items)>=a.count,f"Yalnızca {len(items)} soru var. Daha kısa bir deneme seç.")
        qs=secrets.SystemRandom().sample(items,a.count)
        c.execute("INSERT INTO attempts(id,owner,mode,kind,questions,answers,deadline) VALUES(?,?,?,?,?,'{}',?)",(a.id,u["id"],a.mode,a.kind,dump(qs),now()+a.minutes*60))
        return result(c,c.one("SELECT * FROM attempts WHERE id=?",a.id))

class Answer(Input):
    rev:int
    item:str=""
    choice:int=-1
    submit:bool=False

@router.api_route("/attempts/{key}",methods=["GET","POST"])
def attempt(key:str,r:Request,a:Answer|None=None):
    with db(True) as c:
        me=member(c,r)['id']
        x=c.one("SELECT * FROM attempts WHERE owner=? AND id=?",me,key)
        check(x,404,"Deneme bulunamadı.")
        if a and r.method=="POST" and x["score"] is None and now()<x["deadline"]:
            current(x["revision"]==a.rev)
            if a.submit:grade(c,x)
            else:
                answers=json.loads(x["answers"])
                q=next((q for q in json.loads(x["questions"]) if q["id"]==a.item),None)
                valid(q and 0<=a.choice<len(q["options"]))
                current(x["mode"]=="Deneme" or a.item not in answers)
                answers[a.item]=a.choice
                x["answers"]=dump(answers)
                c.execute("UPDATE attempts SET answers=?,revision=revision+1 WHERE id=?",(x["answers"],key))
                x["revision"]+=1
        return result(c,x)

class Appeal(Input):
    item:str
    reason:str=Field(min_length=3,max_length=400)
    answer:int|None=None

@router.post("/appeals/{key}")
def appeal(key:str,a:Appeal,r:Request):
    with db(True) as c:
        u=member(c,r)
        x=c.one("SELECT * FROM attempts WHERE id=? AND score IS NOT NULL",key)
        check(x)
        if a.answer is None:check(x['owner']==u['id'])
        else:check((active(u,"reviewer") and not sandbox_staff(u)) and x["owner"]!=u["id"])
        q=next((q for q in json.loads(x["questions"]) if q["id"]==a.item),None)
        valid(q)
        if a.answer is None:
            c.execute("INSERT OR IGNORE INTO appeals VALUES(?,?,?,?,NULL)",(u["id"],key,a.item,a.reason))
        else:
            valid(0<=a.answer<len(q['options']))
            current(c.execute("UPDATE appeals SET decision=? WHERE attempt=? AND item=? AND decision IS NULL",(a.reason,key,a.item)).rowcount)
            if q["correct"]!=a.answer:
                c.execute("INSERT OR REPLACE INTO corrections VALUES(?,?,?)",(a.item,a.answer,a.reason))
                for t in c.all("SELECT * FROM attempts"):
                    qs=json.loads(t["questions"])
                    match=next((v for v in qs if v["id"]==a.item),None)
                    if not match:continue
                    match.update(correct=a.answer,reason=a.reason)
                    t["questions"]=dump(qs)
                    c.execute("UPDATE attempts SET questions=?,revision=revision+1 WHERE id=?",(t["questions"],t["id"]))
                    if t['score'] is not None:grade(c,t,"Yeniden değerlendirildi · "+a.reason)
        return {}

class Generate(Input):
    topic:str=Field(min_length=2,max_length=80)
    level:Literal["İlkokul","LGS","TYT","AYT","Okul","Üniversite","Dil"]
    kind:Literal["Benzer beceri","Özgün"]

@router.post("/questions")
def generate_question(a:Generate,r:Request):
    with db(True) as c:
        u=member(c,r)
        quota(c,"ai"+u["id"],12)
        check(not c.one("SELECT id FROM attempts WHERE owner=? AND mode='Deneme' AND score IS NULL AND deadline>?",u["id"],now()))
    with charge(r,price(a.model_dump_json(),2)):
        try:
            q=generate('Hedefe özgü bağımsız Türkçe soru üret. Resmî sınav veya alıntı kullanma. Tek doğru seçenek. JSON: stem, options (3 metin), correct (sıfır tabanlı indis), reason (çözüm).',a.model_dump())
            options=q["options"]
            valid(isinstance(options,list) and len(options)==3 and all(isinstance(x,str) and 0<len(x)<180 for x in options) and len({s.casefold() for s in options})==3)
            valid(type(q["correct"])==int and q['correct'] in range(3) and 3<len(q['reason'])<=600 and 5<len(q['stem'])<600)
            other=generate("Soruyu bağımsız çöz. JSON correct (sıfır tabanlı indis, belirsiz veya çok doğruysa -1).",dict(stem=q['stem'],options=options))
            valid(other["correct"]==q["correct"])
        except Exception:raise HTTPException(503,"Soru doğrulanamadı. Onaylı havuzdan seçebilirsin.")
        with db(True) as c:
            check(member(c,r)['id']==u['id'])
            valid(not any(q["stem"].casefold()==v["stem"].casefold() for v in pool(c)),"Bu soru zaten var.")
            key=uid()
            body=dict(pages=[q['stem']],source="AI · "+a.kind,exercise=q["reason"],glossary="",video="",options=options,correct=q["correct"])
            c.execute("""INSERT INTO resources(id,series,rev,owner,kind,title,topic,level,lang,body,rights,status,created)
            VALUES(?,?,1,?,'Soru',?,?,?,'Türkçe',?,?,'pending',?)""",(key,key,u['id'],a.topic,a.topic,a.level,dump(body),dump(["view","reuse_exact"]),now()))
            return {"id":key}
