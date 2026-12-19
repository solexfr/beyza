# R9 · Aynı rolün oturumunu sürdürme

Bir oturumun kapanması ekipler arası koordinasyonu başlatmaz. Her kişi yetkili kendi oturumunda aynı rolü sürdürür. Aynı dosyada eş zamanlı iki yazar olmasın. Kullanıcı hesabı, oturum anahtarı veya gizli dosya aktarma.

## Bağımsız üretim

1. Gerçek başlangıç sürümü, izin ve son teslim bilgilerini koru. İlk çalışma kimliği `Beyza-R9-01`. Yeni bir bağımsız çalışma döngüsü oluşturulacaksa başlamadan önce PROJECT_STATE.md ve dört boş teslim formunda yeni, aynı Run değeri kullan. Eski teslimleri yeniden kullanma. Oturum devamında Run değişmez.
2. `AGENTS.md`, `13_ORTAK_SOZLESME.md`, başlangıç promptu, rolün operasyon dosyası ve `work/<Rol>/DELIVERY.md` oku. Uygulama rolü `beyza-developer/SKILL.md` ve ilgili referansları okur. Proje girişleri `.agents/skills/` altındadır. Otomatik yüklenmezse dosyaları doğrudan okut.
3. Yerel görevde durum WORKING. Her anlamlı adımdan sonra veya yaklaşık 20 dakikada bir yalnız kendi teslim günlüğünü güncelle. Biten iş, kalan iş, dosya yolu, son yerel sürüm, gerçek test veya inceleme kaydı ve kalan süre yeterli. Her madde için yeni onay isteme. Eksik dış girdi varsa kalan bağımsız işleri sürdür.
4. `python tools/continuity.py check` sabit belgeleri ve test tablosu biçimini doğrular. Git kökünde `python tools/continuity.py status` yerel durumu gösterir. Bu araçlar başka role rapor göndermez. Bağımsız aşamada ortak CHECKPOINT.md için `snapshot --write` kullanma. Ayrı makinede yerel değişikliklerin otomatik aktarıldığını varsayma.
5. Dört yerel kutu gerçekten tamamlanınca `[x]` kullan. Revision alanına gerçek ve sabit sürüm, Evidence alanına erişilebilir kanıt yolu yaz. Örneğin kendi dizinindeki denetim raporu. Kendi özetini doldur ve Status değerini READY yap. Görev kapanmadıysa WORKING veya BLOCKED bırak. Kendi kaydını yaptıktan sonra başka rolü tetikleme.

## Dört bağımsız teslimden sonra

Aynı kökte dört güncel teslim kaydı bulunmalıdır. `python tools/continuity.py ready` salt okunur yerel biçim denetimidir. Rol, çalışma kimliği, işaretler, durum, sürüm ve kanıt alanlarını inceler. Dosyaların gerçekliğini veya ürün kalitesini doğrulamaz. Git, ağ veya dağıtım başlatmaz. Kod 1 ise kapalıdır. Kod 0 ise Nuran gerçek kanıtı doğrulayıp `14_KOORDINASYON.md` uyarınca açılışı kaydeder. Bir teslim değiştiyse eski READY kullanılmaz.

Ortak aşamada Nuran durum ve devir kayıtlarını, Sadihh test ve hata kayıtlarını yönetir. Snapshot yalnız izinli ve doğrulanmış ortak aşamada `CHECKPOINT.md` günceller. Önce `python tools/continuity.py snapshot` ile içeriği incele. Bu komutlar commit veya push yapmaz. En son build, değişiklik ve gerçek kabul kanıtı bir sonraki yetkili oturumda tekrar karşılaştırılır.

## R9 sürüm geçişi

Hemid yerel ilerleme için work/Hemid/PRODUCT_CHECKS.md ve varsa envanterini de korur. Yeni Run durumunda bu formun Run alanını da güncelle. R9'e geçerken mevcut geliştirmeyi koru, eski tamamlanma sonucunu taşımadan yeni kontrolleri çalıştır. Hemid’in klasörünü aktarırken ürün kanıtını da dahil et.
