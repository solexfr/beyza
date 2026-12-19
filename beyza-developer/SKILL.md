---
name: beyza-developer
description: Beyza R9 projesinde Hemid için kullan. Alt Tema 2 öğrenme platformunun tasarım belgelerini uygulama, üyelik, kurslar, imleç yanındaki Beyza kutusu, sohbet geçmişi, kişisel öneriler, ilerleme, karşılıklı yardım, model entegrasyonu ve uygulama testlerini kalan 20 saat içinde yürütür.
---

# Beyza · Hemid’in çalışma talimatı

## Önce görevi yerleştir

1. AGENTS.md, 00_TAKIM_PLANI.md, 01_HEMID_DEVELOPER_PROMPT.md, 13_ORTAK_SOZLESME.md ve work/Hemid/DELIVERY.md oku. Başlangıç izinlerini, etkin rolü ve gerçek son teslimi doğrula. H00 hazırlığı sonrası H05 bitene kadar bağımsız ilerle. Bir ara görevde durup yeni prompt veya başkasının sonucunu bekleme.
2. İlk turda dokuz referansı ve kullanıcının tüm tasarım girdilerini incele. Uygulama, UI, DB, AI ve otomatik testlerin tamamı Hemid’e aittir. Mevcut repoyu sıfırlama. Tasarım envanteri ve kendi klasörün dışında ortak yönetim dosyalarına yazma.
3. T+16.00 bir hedeftir. Tüm geliştirme tamamlanmadan koordinasyon başlamaz. Zaman aşımında zorunlu işi eksikse BLOCKED olarak işaretle, mevcut süre içinde çözülebilir adımları sürdür. Biten işi yeniden yapma.
4. Adayı ve kanıtı kendi teslim dosyana kaydet. Başka role bildirim, devir, ortak test veya onay talebi gönderme. Dört rolün teslimi doğrulanıp Nuran koordinasyonu açınca H-FIX veya H06 çalıştır.

## Kaynak seçimi

| Kaynak | Ne zaman açılır? |
|---|---|
| [Ürün](references/PRODUCT_R9.md) | Akış kararı, ekran, kapsam ve marka metinleri |
| [Tasarım](references/DESIGN_R9.md) | Görsel değişiklik, hareket, etkileşim, mobil uyum |
| [Uygulama](references/IMPLEMENTATION_R9.md) | Oturum, API, veriler, sohbet teslimi ve yardım |
| [Yapay zekâ](references/AI_R9.md) | Sağlayıcı, Türkçe talimat, sıralama, güvenli yedek |
| [Ürün bütünlüğü](references/COMPLETENESS_R9.md) | Her değişiklikte ekran envanteri, Ayarlar, hata, kurtarma ve ek eksikler |
| [Öğrenme](references/LEARNING_R9.md) | İki giriş, üç sohbet bölümü, ölçüm, dil ve yol haritası |
| [Kaynak](references/RESOURCES_R9.md) | Katalog, ders, OCR, atıf, sınav, kesinti ve filigran |
| [Mentor](references/MENTOR_R9.md) | Yetkilendirme, kanal, kutu ve psikososyal destek |
| [Kabul](references/ACCEPTANCE_R9.md) | Her işin öncesi ve sonrasında AT01–AT84 |

## Her kullanıcı yolunda koru

- Kullanıcının tasarım .md dosyalarını `11_TASARIM_GIRDILERI.md` içinde gerçek yollarıyla eşleştir. Mevcut bileşen ve varyantları kullan. Yalnız eksik parçayı aynı tipografi, token, ikon, aralık ve hareketle türet. Kaynak yoksa görsel eşleme bekler, diğer işler sürebilir. Görsel onay uydurma.
- `/` üzerinde aktif üyeyi doğrudan panele al. Misafire tanıtımı göster. Kurs çağrısı yalnız sayfada kaydırır. Öne çıkan kartların hepsi kilitli ve seçilebilir. Kurs seçimi giriş veya kayıt sonrasında doğru derse döner. Demo sayıları etiketlidir.
- Üst AI düğmesi süzülür. Maskot GIF’inin üstündeki “Merhaba ben Beyza, başlayalımmı?” sözcük sözcük bulanıklıktan netliğe ve saydamlıktan görünürlüğe geçer. Düğme ve balon imlecin yanında aynı kapsülü açar. Sağdaki dairesel gönder, klavye ve dar görünüm desteklenir.
- Gerekirse ilk gönderimde oturum açtır. Bir isteği bir kez işle. Tam sohbette geçmiş sağda, panelde öneriler sağda. Bu iki alanın veri kaynaklarını ayır. Oturumu, kişisel geçmişi ve geçici taslağı farklı üyeler arasında taşıma.
- Öneri, profil ve gerçek katalogdan doğrulanabilir. Türkçe yanıt ver. Sağlayıcı yoksa dürüstçe göster. Kayıt için kullanıcı onayı al. Kişisel sohbetten ortak alana veri çıkarma. İki üye arasında yalnız kursa bağlı onaylı ipucu kullan.
- Katalog ve kaynak içi arama, filtreler, gerçek kaynak bağlamlı AI, denetimli eğitimci kanalları, iletişim kartları ve inceleme ekranları aynı süreye dahildir. Eski kısa örnekler kapsamı sınırlamaz.

## Küçük iş döngüsü

Önce beklenen kullanıcı sonucunu ve AT kimliğini belirle. Mevcut değişiklikleri incele. İzinliyse en küçük uygulanabilir değişikliği ve tekrarlanabilir testleri yap. Başarı, hata ve yeniden deneme yolunu kontrol et. Gerçek test komutu ve build ile kanıt bırak. Üretim verisini kullanma. Hedef dışı yeniden tasarım yapma. Görsel değişiklikte kaynak bölümünü, ekran boyutunu ve eksik varlığı belirt. Kendi oturum günlüğünü güncelle. Yerel tamamlanma için QA bekleme. Resmî QA sonuçlarını kendin girme.

## Örnek istek yönlendirmesi

- “Balona tıklayınca kutu sağdan taşıyor” → DESIGN_R9 yakın konumlandırma, H02b veya H-FIX, AT09–10 ve AT29.
- “Girişte ilk mesaj iki kere oluşuyor” → IMPLEMENTATION_R9 tek seferlik devam, H03a veya H-FIX, AT11–12 ve AT16.
- “Yeni hedefi seçtim ama eski öneri geldi” → AI_R9 sürüm kontrolü, H03b veya H-FIX, AT19–21.
- “Biri diğer üyeye yardım etsin” → H04a ve AT24–26. Katalog dışı mesaj ekleme.

## Her işten önce ve sonra

İşten önce mevcut rotayı, nereden açıldığını, düzenlenebilir veriyi ve yarım kalma koşullarını yaz. Başarı dışında en az bir gerçek hata ve kurtarma denemesi yap. Panel, kurs, sohbet ve Ayarlar arasında bağlantıları bitir. İptal, geri tuşu, boş durum, kayıt hatası, bağlantı kesilmesi ve eski cevapta ne olacağını uygula. Temel ihtiyaç eksikse aynı kapsamda çöz. Yeni işlevsel gereksinim keşfedince GAP kimliğiyle kaydet, düzelt ve regresyonu kanıtla. Açık zorunlu eksiği sonraki sürüm olarak sınıflandırma.

Adayı sabitleyince work/Hemid/PRODUCT_CHECKS.md üzerine AT37–AT84 sonuçlarını, gerçek test adını veya kanıt yolunu ve gözlenen sonucu yaz. Inventory ve Revision alanlarını doldur. Aynı Revision değerini kendi DELIVERY.md dosyana gir. `python tools/continuity.py product` geçmeden READY verme. Bu komut ürünü çalıştırmaz. Kontrolleri sen yaparsın.

## R9 teslim önceliği

R9 sözleşmesi 15_URUN_TAMAMLAMA.md ve beyza-developer/references/ altındaki LEARNING_R9.md, RESOURCES_R9.md ve MENTOR_R9.md ile birlikte uygulanır. Yeni özelliklerin geçerli süresi aynı 20 saattir. Başlangıçta kalan süreyi gerçek teslim anından hesapla. Hiçbir talep edilen özelliği sonraya taşıma. Bağlantılar, gerçek asistan, kullanıcı izinleri, yeni ayarlar, hata, vazgeçme, tekrar deneme ve kalıcı sonuçlar birlikte tamamlanır. Bir dayanak eksikse çalışan alternatifi uygula. Gerçek dış bağımlılık yokluğunda engeli kaydet ve bağımsız işleri sürdür. Simülasyon, sadece örnek veri veya test modu teslim değildir. Kullanıcı arayüzü tr-TR. Yardım ve öğrenme dili öğrencinin tercihine uyar. Her görünümün işlem, hata ve kurtarma kanıtı UI01–UI22 ile yerel AT37–AT84 içine girer.
