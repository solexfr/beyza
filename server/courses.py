from fastapi import APIRouter
from .core import *

router=APIRouter(prefix="/api")
catalog={
"K01":("Problemde arananı bulma","Matematik","LGS",5,"Sorudaki verileri ve istenen sonucu ayır.","Verilenler ile arananı iki sütuna ayır.","Bir rafta 12 kitap var. 4 kitap ödünç verildi. Kaç kitap kaldı? Bir kâğıda iki sütun çiz. İlkine sayıları ve anlamlarını, ikinciye arananı yaz. Sonucu hesapla.","12 başlangıç, 4 verilen, aranan kalan kitap sayısı. 12 − 4 = 8.",["Önce sorunun son cümlesini oku.","Her sayının yanına neyi gösterdiğini yaz."]),
"K02":("Mülakatta kendini tanıtma","Kariyer","Başlangıç",8,"Bir deneyimini kısa ve anlaşılır biçimde aktar.","Bir deneyimini görev, eylem ve sonuçla anlat.","Bir ekip çalışmasını düşün. Ne gerekiyordu, sen ne yaptın, ne değişti? Her biri için bir cümle yaz ve sesli oku.","Örneğin proje takvimi karışıktı. Ortak bir tablo hazırladım. Herkes teslim tarihini görebildi.",["Küçük bir okul projesiyle başla.","Yaptığın işi tek bir fiille anlat."]),
"K03":("Tablolarla çalışma","Veri","Üniversite",10,"Okuma sürelerini düzenle ve toplamını denetle.","Örnek haftanın süre sütununu topla ve kontrol et.","Pazartesi 15, salı 20, çarşamba 25 dakika okudun. Gün ve dakika sütunlarını oluştur. Toplamını bul ve ortalamayla kontrol et.","Toplam 60 dakika. Ortalama 20, üç günle çarptığında 60 elde edersin.",["Günleri ayrı satırlara yerleştir.","Süreleri aynı birimde topla."])}
def summary(k):
    t,s,l,m,desc,*_=catalog[k]
    return dict(id=k,title=t,topic=s,level=l,minutes=m,desc=desc,kind="Kurs",lang="Türkçe")
def rank(c,u):
    p=profile(u)
    data={x["course"]:x["state"] for x in c.all("SELECT * FROM progress WHERE owner=?",u["id"])}
    items=[]
    for k in catalog:
        a=summary(k)
        reasons=[label for label,ok in zip(["Hedefin","Zorlandığın konu","Düzeyin","Ayırdığın süre"],[p["goal"]==k,p["difficulty"]==k,p["level"]==a["level"],p["minutes"]>=a["minutes"]]) if ok]
        score=sum(n for n,name in zip([4,3,2,1],["Hedefin","Zorlandığın konu","Düzeyin","Ayırdığın süre"]) if name in reasons)
        items.append(dict(**a,score=score,reasons=reasons,state=data.get(k,0),step=catalog[k][5]))
    return dict(items=items,picks=sorted([x for x in items if x["id"] not in p["hidden"] and x["state"]<2 and (not p["minutes"] or x["minutes"]<=p["minutes"])],key=lambda x:-x["score"])[:3],rev=u["rev"])

@router.get("/public/featured")
def featured():
    return [summary(k) for k in catalog]

@router.get("/me/dashboard")
def dash(r:Request):
    with db() as c: return rank(c,member(c,r))

def get(k):
    check(k in catalog,404,"Bu kurs şu anda kullanılamıyor.")
    return catalog[k]

@router.get("/courses/{k}")
def course(k:str,r:Request):
    with db() as c:
        me=member(c,r)["id"]
        a=get(k)
        state=c.one("SELECT state FROM progress WHERE owner=? AND course=?",me,k)
        rows=c.all("SELECT id,owner=? AS mine FROM requests WHERE course=? AND closed=0",me,k)
        for row in rows:
            row["hints"]=c.all("SELECT id,owner=? AS mine,choice,helpful FROM hints WHERE request=?",me,row["id"])
        return dict(**summary(k),step=a[5],task=a[6],solution=a[7],tips=a[8],requests=rows,state=state["state"] if state else 0)

@router.post("/courses/{k}/{action}")
def act(k:str,action:str,r:Request):
    with db(True) as c:
        me=member(c,r)["id"]
        get(k)
        if action=="start": c.execute("INSERT OR IGNORE INTO progress VALUES(?,?,1)",(me,k))
        elif action=="complete":
            valid(c.execute("UPDATE progress SET state=2 WHERE owner=? AND course=?",(me,k)).rowcount)
        else:
            valid(action=="request")
            c.execute("INSERT OR IGNORE INTO requests(id,owner,course) VALUES(?,?,?)",(uid(),me,k))
        return {}

@router.post("/requests/{key}/{action}")
def help_request(key:str,action:str,r:Request):
    with db(True) as c:
        me=member(c,r)["id"]
        row=c.one("SELECT * FROM requests WHERE id=? AND closed=0",key)
        check(row,404,"Bu istek kapatıldı.")
        if action in ("0","1"):
            check(me!=row["owner"])
            c.execute("INSERT OR IGNORE INTO hints(id,request,owner,choice) VALUES(?,?,?,?)",(uid(),key,me,int(action)))
        else:
            check(me==row["owner"])
            if action=="close": c.execute("UPDATE requests SET closed=1 WHERE id=?",(key,))
            else: valid(c.execute("UPDATE hints SET helpful=1 WHERE id=? AND request=?",(action,key)).rowcount)
        return {}
