"""Create clearly labelled synthetic acceptance data in a separate local database."""
import argparse
import os
from pathlib import Path
from getpass import getpass

from . import core
from .core import db, dump, now, uid
from .main import Profile, hasher


def prepare(directory, password):
    directory = Path(directory).resolve()
    if directory == core.DATA.resolve():
        raise ValueError("Ayrı bir demo dizini seç.")
    if (directory / "beyza.sqlite").exists():
        raise ValueError("Yeni, boş bir demo dizini seç.")
    if len(password) < 12:
        raise ValueError("En az 12 karakterli yerel demo şifresi gir.")
    core.DATA = directory
    core.init()
    examples = [
        ("ogretmen1", "teacher", "Örnek Okul A", "Problem okuma"),
        ("ogretmen2", "teacher", "Örnek Okul B", "Problem okuma"),
        ("rehber", "expert", "Örnek Rehberlik Birimi", "Öğrenme motivasyonu"),
        ("inceleme", "reviewer", "Örnek İnceleme Birimi", "İçerik inceleme"),
    ]
    lessons = [
        ("Verilenleri tabloya yaz", "Bir kutudaki 18 kalemin 6 tanesi kullanıldı. Kalan kalem sayısını bul.", "İlk satıra 18, ikinci satıra kullanılan 6 kalemi yaz. Fark 12 kalemdir."),
        ("Soruyu sondan oku", "Bir sınıfta 15 kitap var. Öğrenciler 4 kitap daha getirdi. Sınıfta kaç kitap oldu?", "Son cümle toplamı soruyor. 15 ile 4 toplanır ve 19 kitap bulunur."),
    ]
    with db(True) as c:
        for index, (name, role, institution, topic) in enumerate(examples):
            owner = uid()
            c.execute("""INSERT INTO users(id,email,password,role,institution,until,example)
                VALUES(?,?,?,?,?,?,1)""", (owner, name+"@example.invalid", hasher.hash(password), role, institution, now()+90*86400))
            profile = Profile(name=institution, specialty=topic, available=True)
            c.execute("INSERT INTO profiles(owner,value) VALUES(?,?)",(owner, profile.model_dump_json()))
            if role != "teacher":
                continue
            title, question, reason = lessons[index]
            key = "demo-source-"+str(index+1)
            body = dict(pages=[question, reason], video="", exercise=question, glossary=reason,
                        source="Beyza · kabul çalışması için yazılmış özgün örnek")
            rights = ["view","index","explain","translate","offline","export"] if index==0 else ["view","index","explain"]
            c.execute("""INSERT INTO resources(id,series,rev,owner,kind,title,topic,level,lang,body,rights,status,created)
                VALUES(?,?,1,?,'Makale',?,?,'LGS','Türkçe',?,?,'published',?)""",
                (key,key,owner,title,topic,dump(body),dump(rights),now()))


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--directory", default=".local/acceptance")
    args=parser.parse_args()
    prepare(args.directory, getpass("Yerel demo hesapları için şifre: "))
    print("Örnek hesaplar hazır. DATA_DIR olarak seçtiğin dizini kullan.")
