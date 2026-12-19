# Beyza · R9 proje talimatı

Ürün Alt Tema 2 “Her Öğrenciye Kendi Yolu”. İlkokuldan üniversiteye erişilebilir öğrenme, kişisel öneriler ve karşılıklı yardım. Marka Beyza, asistan Beyza. Kullanıcı metinleri, AI ve demo tr-TR. Ürünün dokuz belgesi `beyza-developer/references/` içinde. Görsel otorite kullanıcının gerçek Markdown dosyalarıdır. Eksik tek parçayı aynı dilden türet. Belge veya GIF yoksa ilgili sonucu uydurma.

## A · Bağımsız çalışma

- Öncelik sırası güncel kullanıcı talebi, bu R9 iş akışı, `13_ORTAK_SOZLESME.md`, ilgili rol talimatları ve ürün belgeleridir. Eski ara onay veya eski zaman planını kullanma. Başlangıçta mevcut izin ve resmî başlangıç kanıtını koru. Yetkisiz uygulama, canlı ortam değişikliği veya dış servis kullanımı yapma. Mevcut izni yeniden isteme.
- Her rol 00, 13, kendi ilk promptunu ve aşama dosyasını okur. Hangi rol olduğun bilinmiyorsa yazma. Yerel durum için yalnız `work/<Rol>/DELIVERY.md` kullan. Hemid uygulama kodu, otomatik testler ve `11_TASARIM_GIRDILERI.md` sahibi. Alper yalnız altyapı dosyaları. Sadihh ve Nuran belge ve kontrol planları hazırlar. İnsan onayı olmadan dışarı gönderim yapma.
- Hiçbir rol ara sürüm, ekran görüntüsü, ara rapor, görev aktarımı, diğer rolün kontrolü veya onayını istemez. Kendi aşamalarını sırayla tamamla. Her küçük işte yerel kaydı güncelle ve devam et. Başka bir rolün alanına yazma, dalını birleştirme, ara build tüketme, ortak test çalıştırma. Takım bildirimini ve eş zamanlı düzenlemeyi kapalı tut.
- Başka üyenin çıktısı olmadan çözülebilen tüm işleri bitir. Sabit sözleşmeyi kullan. Eksik gerçek girdi veya izin zorunlu işi engelliyorsa yerel BLOCKED, sebep ve kalan işi yaz. Tamamlanmış gibi gösterme. Gerçek güvenlik tehlikesinde ilgili işlemi durdur. Hiçbir süre hedefi güvenlik veya yetki sınırını kaldırmaz.
- Kendi bağımsız teslimin bütünüyle bitince kontrol listesini kanıtla doldur, READY yaz ve dur. Başkasının durumunu sen değiştirme. T+16.00 yalnız hedeftir. T+20.00 gerçek son teslimi uzatmaz.

## B · Ortak çalışma

Herkesin işi ve bütün geliştirme bitince `14_KOORDINASYON.md` uygulanır. Dört gerçek teslim, aynı çalışma kimliği ve Nuran’ın açılış kaydı gereklidir. Öncesinde ortak aşamaya geçme. İlk ortak çalışmada gerçek aday sabitlenir. Yeni özellik kapalıdır. Alper aday ortamı hazırlar, Sadihh ürün kabulünü yürütür, Nuran güvenlik ve kapsamı değerlendirir. Yalnız kritik kusurları ilgili sahip giderir. Sonuçlar güncel build ile yeniden doğrulanır. Toplu yayın veya ileti gönderimi otomatik değildir.

## Süreklilik ve gizlilik

`09_AGENT_CONTINUITY_REHBERI.md` ve `10_SESSION_PROMPTLARI.md` aynı rolün oturumları içindir. Çalışma ağacını sıfırlama, açıklanamayan değişikliği ezme, gizli değer veya kişisel veri kaydetme. Kimlik bilgisi, ham sohbet, oturum, erişim anahtarı ve gerçek öğrenci verisi teslimlere girmez. Yalnız sentetik veri ve redakte kanıt. Git aktarımı ve dış paylaşım için gerçek yetki gerekir. Yerel kaydı uzaktaki teslim sanma.

## R9 · Eksik bırakmama kuralı

Her rol kendi aşamalarında beyza-developer/references/COMPLETENESS_R9.md belgesini uygular. Geliştirici kişisel ayarlar, hata toparlama, yardım, boş ekranlar, gezinme ve kullanıcı verisinin korunmasını özelliğin içine dahil eder. Repoda listede olmayan ama ana yol için gereken işi keşfedip tamamlar. Çalışmayan düğme veya yarım akış bırakma. Hemid’in yerel kanıtı work/Hemid/PRODUCT_CHECKS.md içindedir. Dört teslimin kontrolünde bu dosyanın aynı sürümde kapanması da gerekir. Gerçek kabul AT01–AT84 için koordinasyon sonrasındadır.

## R9 teslim önceliği

R9 sözleşmesi 15_URUN_TAMAMLAMA.md ve beyza-developer/references/ altındaki LEARNING_R9.md, RESOURCES_R9.md ve MENTOR_R9.md ile birlikte uygulanır. Yeni özelliklerin geçerli süresi aynı 20 saattir. Başlangıçta kalan süreyi gerçek teslim anından hesapla. Hiçbir talep edilen özelliği sonraya taşıma. Bağlantılar, gerçek asistan, kullanıcı izinleri, yeni ayarlar, hata, vazgeçme, tekrar deneme ve kalıcı sonuçlar birlikte tamamlanır. Bir dayanak eksikse çalışan alternatifi uygula. Gerçek dış bağımlılık yokluğunda engeli kaydet ve bağımsız işleri sürdür. Simülasyon, sadece örnek veri veya test modu teslim değildir. Kullanıcı arayüzü tr-TR. Yardım ve öğrenme dili öğrencinin tercihine uyar. Her görünümün işlem, hata ve kurtarma kanıtı UI01–UI22 ile yerel AT37–AT84 içine girer.
