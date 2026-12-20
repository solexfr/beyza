"""Local synthetic fixtures for the six sunum families. Never change existing accounts."""
from datetime import date, timedelta

from server.core import active, db, dump, now, uid
from server.main import Profile, hasher, verify
from server.school import Reading, simplify
from server.community import offer, catalog, clean

DOMAIN = "@sunum.example.invalid"
CASES = [
    ("Sınav öncesinde sessiz bir başlangıç istedi.", "Ana fikri bulurken hangi cümlelere bakmalıyım?", [92, 72, 52]),
    ("Eşli çalışmada derse daha sık katıldı.", "Buharlaşma ile kaynamayı nasıl ayırabilirim?", [48, 65, 85]),
    ("Bir süredir grup çalışmalarına katılmıyor.", "Kesirlerde neden ortak payda kullanıyoruz?", [76, 75, 77]),
    ("Şekil çizince problemi daha rahat okudu.", "Üçgende yüksekliği hangi kenara çizmeliyim?", [90, 55, 84]),
    ("Kısa aralıklı tekrar yapmayı denedi.", "Ritmi yavaş çalışmak için nasıl saymalıyım?", [55, 60, 65]),
    ("Kaçırdığı dersler için tekrar planı istedi.", "İki sesin yüksekliğini nasıl karşılaştırabilirim?", [85, 68, 49]),
]
TASKS = [
    ("Verilen bilgiler doğrultusunda 80 TL üzerinden %25 indirim yapıldığında indirim tutarını ve son fiyatı hesaplayınız.", "20 TL indirim olur.", "İndirim tutarını buldun. Son fiyatı da göster."),
    ("Aşağıda yer alan ifadeyi göz önünde bulundurarak x değerini hesaplayınız: 3x + 5 = 26. İşlem adımlarını belirtiniz.", "x = 7", "Sonuç doğru. Eşitliğin iki tarafına uyguladığın işlemleri yaz."),
    ("Bir kutuda 18 kalem vardır. 6 kalem kullanıldığı takdirde kalan kalem sayısını hesaplayınız ve işlemi açıklayınız.", "18 − 6 = 12", "Kalan miktarı doğru buldun. Çıkarmayı neden seçtiğini de açıkla."),
]


def populate(access):
    if len(access) != 6:
        raise ValueError("Altı örnek hesap gerekir.")
    today = date.today()
    days = []
    for offset in range(1, 30):
        d = today - timedelta(days=offset)
        if d.weekday() < 5:
            days.append(d.isoformat())
    days = days[:10][::-1]
    with db(True) as c:
        def demo(prefix, i, role):
            row = c.one("SELECT * FROM users WHERE email=? AND example=1", f"{prefix}{i:02}{DOMAIN}")
            if not row or row["role"] != role or (role == "teacher" and not active(row, role)):
                raise ValueError("Örnek kullanıcı koşulları sağlanmadı.")
            return row["id"]

        math = demo("ogretmen", 3, "teacher")
        for i, (note, question, scores) in enumerate(CASES, 1):
            student = demo("ogrenci", i, "student")
            mentor = demo("ogretmen", i, "teacher")
            parent = f"ebeveyn{i:02}{DOMAIN}"
            secret = access[i-1]
            if secret["email"] != parent:
                raise ValueError("Hesap sırası hatalı.")
            old = c.one("SELECT * FROM users WHERE email=?", parent)
            if old:
                if not (old["example"] and verify(old["password"], secret["password"]) and
                        c.one("SELECT 1 FROM family_settings WHERE adult=? AND student=?", old["id"], student)):
                    raise ValueError("Mevcut kayıt korunuyor.")
                continue
            if c.one("SELECT 1 FROM family_settings WHERE student=?", student):
                raise ValueError("Aile bağlantısı zaten var.")
            if not c.one("SELECT 1 FROM school_links WHERE student=? AND adult=?", student, math):
                raise ValueError("Öğretmen bağlantısı gerekli.")
            adult = uid()
            c.execute("INSERT INTO users(id,email,password,age,example) VALUES(?,?,?,'adult',1)",
                      (adult, parent, hasher.hash(secret["password"])))
            c.execute("INSERT INTO profiles(owner,value) VALUES(?,?)",
                      (adult, Profile(name=f"Örnek Ebeveyn {i:02}").model_dump_json()))
            c.execute("INSERT INTO school_roles VALUES(?,'parent')", (adult,))
            c.execute("INSERT INTO school_links VALUES(?,?)", (student, adult))
            c.execute("INSERT INTO family_settings VALUES(?,?,?,?)",
                      (student, adult, hasher.hash(secret["pin"]), dump(["grades","attendance","tasks","analysis"])))

            def entry(day, kind, body, score=None, answer=None, subject=""):
                key = uid()
                c.execute("INSERT INTO school_entries(id,teacher,student,day,kind,body,score,answer,subject) VALUES(?,?,?,?,?,?,?,?,?)",
                          (key, math, student, day, kind, body, score, answer, subject))
                return key

            def notice(owner, title):
                key = uid()
                c.execute("INSERT INTO notices(id,owner,title,created) VALUES(?,?,?,?)",(key,owner,title,now()))
                return key

            entry(days[-1], "Günlük", note)
            for n, (body, ans, feedback) in enumerate(TASKS):
                day = days[n*4]
                kind = "Quiz" if n == 1 else "Sınav"
                task = entry(day, kind, body, scores[n], ans)
                msg = notice(student, f"{day} · {kind} sonucun hazır")
                simple = simplify(Reading(body=body,level="Ortaokul"))
                c.execute("INSERT INTO task_details(task,simplified,feedback,revision,notice) VALUES(?,?,?,1,?)",
                          (task,simple,feedback,msg))
            entry(days[-1], "Ödev", "Bir kesri bir şekille göster ve paydanın anlamını yaz.")
            draft = entry(days[-1],"Quiz","Bir saatin dörtte biri kaç dakikadır?",answer="15 dakika")
            c.execute("INSERT INTO task_details(task,draft,feedback,revision) VALUES(?,90,?,1)",
                      (draft,"Doğru, bir saati kaç parçaya böldüğünü de yaz."))
            for j, day in enumerate(days):
                if c.one("SELECT 1 FROM school_entries WHERE teacher=? AND student=? AND day=? AND kind='Ders içi' AND subject='Matematik'", math,student,day):
                    continue
                value = str((i+j)%10+1) if j in (1,4,7) else ("Gelmedi" if j in ({1:[6,8],3:[2],6:[5,6,8,9]}.get(i,[])) else "Derste")
                entry(day,"Ders içi",value,int(value) if value.isdigit() else None,subject="Matematik")
            notice(adult, "Örnek sınav sonuçları ve yoklama kayıtları okul takibinde.")
            if not c.one("SELECT 1 FROM follows WHERE channel=? AND owner=?",mentor,student):
                c.execute("INSERT INTO follows(channel,owner,state) VALUES(?,?,'joined')",(mentor,student))
                clean(question)
                c.execute("INSERT INTO posts VALUES(?,?,?,'',?,'pending')",(uid(),student,mentor,question))
                offer(c,mentor,student,"request" if i%2 else "direct")
            links = catalog(c,mentor)
            if links:
                lesson = links[0]["id"]
                c.execute("INSERT OR IGNORE INTO marks(owner,resource,position,saved) VALUES(?,?,0,1)",(student,lesson))
                c.execute("INSERT INTO mentor_slots VALUES(?,?,?,?)",(uid(),mentor,(now()//3600+24+i)*3600,lesson))
