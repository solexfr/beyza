"""Load the local presentation accounts and original lessons into the active database."""
import json
import os
import secrets
from datetime import date
from .core import DATA, db, dump, now
from .main import Profile, hasher

# Slug, format, subject, title, lesson transcript and practice prompt.
LESSONS = [
    ("ana-fikir","Makale","Türkçe","Bir paragrafta ana fikir",
     "Deniz her sabah okul yolunda aynı ağacı gözlemledi. Bir hafta sonra dallarda küçük tomurcuklar gördü. Ay sonunda dallar yapraklarla kaplandı. Deniz, düzenli gözlemin küçük değişimleri fark etmesini sağladığını yazdı.",
     "Paragrafı tek cümlede özetle. Ağacın yaprak açması bir ayrıntıdır. Düzenli gözlemle değişimi fark etmek ise ana fikirdir."),
    ("olcu","Makale","Fen Bilimleri","Ölçümü adım adım kaydet",
     "Bir masanın uzunluğunu ölçmek için cetvelin sıfırını masanın kenarına hizala. Son noktayı oku ve sayının yanına birimi yaz. Aynı masayı üç kez ölçmek olası okuma hatalarını fark etmene yardım eder.",
     "Üç ölçüm 80, 81 ve 79 cm ise ortalamayı bul. Toplam 240 cm’yi üçe böldüğünde 80 cm elde edersin."),
    ("kesir","Video","Matematik","Dört parçada kesirler",
     "Dikdörtgen dört eş parçaya ayrılıyor. Boyalı parça sayısı birden dörde çıkarken kesir sırasıyla 1/4, 2/4, 3/4 ve 4/4 olur. Dört parçanın tamamı bir bütündür.",
     "İki parça boyalıyken videoyu durdur. Aynı miktarı paydası iki olan hangi kesir gösterir?"),
    ("alan","Video","Geometri","Birim karelerle alan",
     "Her sütunda üç birim kare var. Sütun sayısı birden dörde çıktığında alan 3, 6, 9 ve 12 birim kare olur. Dikdörtgenin alanı satır sayısıyla sütun sayısının çarpımıdır.",
     "Aynı dikdörtgene bir sütun daha eklenirse toplam alan kaç birim kare olur?"),
    ("ritim","Ses","Müzik","Uzun ve kısa vuruşları dinle",
     "Bir uzun, iki kısa, iki uzun sesten oluşan kalıp üç kez tekrarlanır. İki kısa ses birlikte bir uzun ses kadar sürer. Her tekrarın ilk sesi daha incedir.",
     "İlk tekrarı dinle, ikinci tekrarda kısa vuruşlara el çırp, üçüncüde bütün kalıbı eşlik ederek tamamla."),
    ("perde","Ses","İşitme Eğitimi","Sesin yükselişini ve inişini duy",
     "Dört ses kalından inceye ilerler. En ince ses tekrar duyulur ve ardından sesler basamak basamak kalınlaşır.",
     "Ses yön değiştirdiğinde elini indir. İlk sesle son sesin yüksekliğini karşılaştır.")
]

def load():
    roster = DATA / "sunum-hesaplari.json"
    accounts = [(f"{role}{i:02}@sunum.example.invalid",role,i)
                for role in ("ogretmen","ogrenci") for i in range(1,7)]
    if not roster.exists():
        with os.fdopen(os.open(roster,os.O_CREAT|os.O_EXCL|os.O_WRONLY,0o600),"w") as f:
            json.dump({email:secrets.token_urlsafe(16) for email,_,_ in accounts},f,indent=2)
    passwords=json.loads(roster.read_text())
    with db(True) as c:
        for email,group,i in accounts:
            owner="sunum-"+email.split("@")[0]
            teacher=group=="ogretmen"
            role="teacher" if teacher else "student"
            existing=c.one("SELECT id,example FROM users WHERE email=?",email)
            if existing:
                if existing!=dict(id=owner,example=1): raise ValueError("Demo adresi kullanımda.")
                continue
            c.execute("INSERT INTO users(id,email,password,role,institution,until,example) VALUES(?,?,?,?,?,?,1)",
                      (owner,email,hasher.hash(passwords[email]),role,"Beyza Demo Okulu",now()+365*86400))
            name=(["Ada","Bora","Ceren","Deniz","Ekin","Fırat"] if teacher else ["Güneş","Ilgın","Kuzey","Lale","Mavi","Nehir"])[i-1]
            profile=Profile(name=name+" · Demo",specialty=LESSONS[i-1][2] if teacher else "",available=teacher)
            c.execute("INSERT INTO profiles(owner,value) VALUES(?,?)",(owner,profile.model_dump_json()))
            c.execute("INSERT INTO school_roles VALUES(?,?)",(owner,role))
        for i,(slug,kind,topic,title,lesson,exercise) in enumerate(LESSONS,1):
            teacher=f"sunum-ogretmen{i:02}"
            rid="sunum-ders-"+slug
            media={"Video":".webm","Ses":".wav"}.get(kind)
            body=dict(pages=[lesson,exercise],exercise=exercise,glossary=topic,video="",
                      source="Beyza Demo Okulu · Özgün ders",media="/demo-dersler/"+slug+media if media else "")
            c.execute("""INSERT OR IGNORE INTO resources(id,series,rev,owner,kind,title,topic,level,lang,body,rights,status,created)
                VALUES(?,?,1,?,?,?,?,?,'Türkçe',?,?,'published',?)""",
                (rid,rid,teacher,kind,title,topic,"Başlangıç",dump(body),dump(["view","index","explain"]),now()))
            for j in range(1,7):
                student=f"sunum-ogrenci{j:02}"
                c.execute("INSERT OR IGNORE INTO school_links VALUES(?,?)",(student,teacher))
                value=["Derste","Gelmedi","7","8","9","10"][(i+j)%6]
                c.execute("""INSERT OR IGNORE INTO school_entries(id,teacher,student,day,kind,body,score,subject)
                    VALUES(?,?,?,?,'Ders içi',?,?,?)""",(f"sunum-ilk-{i}-{j}",teacher,student,date.today().isoformat(),value,int(value) if value.isdigit() else None,topic))

if __name__=="__main__":
    load()
    print("Demo hesapları ve dersler hazır.")
