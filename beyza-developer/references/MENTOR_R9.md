# Beyza · Mentor kanalları, gelen kutusu ve insan desteği

## 1 · Kim ne yapar?

Bunlar ürün içi rollerdir. Hemid, Sadihh, Nuran ve Alper’in ekip rolleri değişmez. Ayrıcalıklar sunucu tarafında doğrulanır. Kişinin kendisine “öğretmen” veya “psikolog” yazması yetki sağlamaz.

| Ürün rolü | Yetki ve sınır |
|---|---|
| Öğrenci | Birden çok kurumun kanalına katılabilir, derslere kaydolabilir, izinli soru ve deneme taslağı gönderebilir, rehberlik veya mentor talep edebilir. |
| Doğrulanmış öğretmen / eğitmen | Uzmanlık alanını ve kanalını yönetir, ders yayınlar, kaynak ve sınav taslağı gönderir. Üyenin özel sohbetini, psikolojik destek başvurusunu veya iletişim bilgilerini göremez. |
| Doğrulanmış psikolog / rehberlik uzmanı | Kendi rolü ve göreviyle sınırlı başvuruları alır. Öğretmen rolü otomatik olarak bu hakkı vermez. |
| İnceleyici | Yetki belgelerini, kaynak izinlerini, içerik ve bildirimleri gözden geçirir. Kendi başvurusunu onaylayamaz. Özel destek metni genel moderasyon ekranında görünmez. |

Başvuru → yetki/kurum doğrulaması → inceleme → onay, ek belge isteği veya ret. İlgili kurumsal iletişim ve yeterlilik gösterimi yalnız doğrulanmış ve yayımlanmasına izin verilmiş alanlardan oluşur. Belgeye erişimi kısıtla. Askıya alma ve süre sonu ilgili yetkileri ve bekleyen temas davetlerini geçersizleştirir. Sentetik profil açıkça “Örnek eğitmen” olarak işaretlenir. Gerçek uzman izlenimi verilmez.

## 2 · Kanal ve mentorluk

`/mentors` konu, düzey, dil, ders biçimi ve uygunluk filtreleri sunar. Öğrenci aynı konuda birkaç kurumdan kaynak ve eğitimciyi karşılaştırır. Kanal kartı uzmanlık, doğrulama durumu, erişim dili, kaynaklar ve ücretsiz ders takvimini gösterir. Üyelerin kişisel listesi kamuya açık değildir. Tek bir okul, il veya popülerlik her zaman ilk sıraya yerleşmez. Eşdeğer nitelikteki eğitmenler arasında dengeli gösterim uygula. Başarının veya öğretim kalitesinin yalnız konuma bağlı olduğunu varsayma.

Kanal aç → katıl → kaynaklara ve takvime bak → genel eğitim sorusu yaz → eğitimci yanıtı al → istenirse güvenli mentor talebi aç. Çıkış, sessize alma, bildir, engelle, tekrar katılma ve durum takibi çalışır. Üye farklı konularda birden fazla mentordan yardım alabilir.

**İki ayrı yüzey.** Kurs içi hızlı ipuçları mevcut onaylı katalogla sınırlıdır. Eğitimci kanalında ise genel konu sorusu ve yanıtı incelemeden geçerek yayımlanır. Gizli görüşme, kişisel tanımlayıcı, telefon, harici iletişim, ekran görüntüsü veya hassas anlatı genel kanala çıkmaz. Şüpheli paylaşım incelemede kalır. Onay, ret, gizleme, itiraz, geri çekme ve bildirim uygulanır. Eğitimci kendi gönderisinin tek onaylayıcısı olamaz.

## 3 · İletişim kartı ve gelen kutusu

Teklif türü `REQUEST_APPROVED`, `MENTOR_INVITE` veya `AUTO_WELCOME`. Üçü de aynı sunucu politikasından geçer. Yetki kontrolünü ekranda gizlemeye bırakma.

| Yol | Tetikleyici | Kutudaki sonuç |
|---|---|---|
| Öğrenci talebi | Öğrenci “İletişim talep et”e basar. Eğitimci kabul, reddet veya beklet seçer. | Kabul edilirse uygun kanal teklif edilir. Ret halinde veri açılmaz. Öğrenci beklerken iptal edebilir. |
| Eğitimci daveti | Öğrenci talebi olmasa da yetkili eğitimci kendi kanalındaki uygun üyeye bir davet yollar. | “Mentorluk davetin var”. Öğrenci kabul, reddet, engelle veya bildir seçebilir. Kabulden önce kişisel iletişim gösterilmez. |
| Yeni üyeye otomatik | Eğitimci kanal ayarından varsayılan olarak kapalı hoş geldin teklifini açar. | Katılımda bir kez uygun davet oluşturulur. Ayrılıp tekrar katılma aynı daveti çoğaltmaz. Sessize alma, ret ve engel kalıcı olarak dikkate alınır. |

**Çocuk veya yaşı doğrulanmamış kullanıcı.** Üç yolun tamamı platform içinde denetlenen kurumsal talep, kanal veya rehberlik randevusuna gider. Kişisel WhatsApp, özel e-posta veya telefon gönderilmez. Otomatik mesaj yalnız sabit güvenli davet taşır. Özel yetişkin–çocuk mesajlaşması ve denetimsiz bire bir oda yoktur. İzinli kurumsal görüşme süreci gerekli veli/kurum kontrollerini uygular. Yaş bilgisini sınıf, yazım biçimi veya üniversite kaydından çıkarma. Doğrulama yoksa korumalı yol geçerlidir.

**Doğrulanmış yetişkin öğrenci.** Eğitimci yalnız kendisinin paylaşmayı seçtiği onaylı kanalları tanımlar. Kurumsal e-posta, telefon veya WhatsApp seçeneği olabilir. Öğrenci teklifi açıkça kabul edince ve yetkiler hâlâ geçerliyse kutuda kartı açabilir. Öğrencinin kişisel bilgileri otomatik olarak eğitmene dönmez. Gönderilmeyen davet, açık kart, okuma, ret, geri çekme, engel ve süre sonu ayrı durumlardır. Kopyalanmış veya ekran görüntüsü alınmış bilgi sonradan geri çağrılamaz. Bunu paylaşım öncesi açıkla.

`/inbox` okunmamış sayısı, liste, ayrıntı, okundu, bildirim ayarı, geri çekildi, geçersiz ve tekrar deneme durumlarını içerir. Bildirim başlığı veya dış önizleme kişisel bilgi içermez. Sunucu kart açılırken üyeliği, alıcıyı, uygunluğu, engelleri, doğrulamayı ve güncel kanal iznini tekrar denetler. Kanaldan ayrılma, hak kaybı ve geri çekme yeni görüntülemeyi durdurur. Çift tıklama tek bildirim üretir. Öğrenci Ayarlar’dan davetleri kapatabilir.

## 4 · Duygusal, sosyal ve kariyer desteği

- Kullanıcı alt konuyu seçer. Sosyal zorluk için yargısız kısa yanıt ve isteğe bağlı bir sonraki adım sun. “Sınav yaklaşınca çok zorlanıyorum” mesajına önce “İstersen seni en çok zorlayan kısmı birlikte ayıralım. Bir rehberlik görüşmesi istemek de mümkün.” gibi sakin bir yanıt ver. Psikolojik puan, tanı veya öğrenciyi etiketleyen yorum üretme.
- Duygusal destek görüşmesi varsayılan olarak geçicidir. Sağdaki geçmiş akademik alanları karıştırmaz. Açık saklama seçimi yoksa oturum kapanınca özel metni saklama. Mesajlar akademik öneriye, öğretmen paneline, aramaya, analitik kayda, ortak RAG havuzuna veya model eğitimine aktarılmaz. Gerçek kişisel destek metnini koşulları doğrulanmamış bir dış modele gönderme. Bu durumda yerel destek seçenekleri ve kurum yolu erişilebilir kalır.
- “Bir uzmana ulaş” → doğrulanmış uzmanları ve uygun zamanları göster → kurumsal görüşme talebi veya kısa soru → kullanıcı önizlemesi → açık gönderim → yalnız görevli uzmanın özel iş kuyruğu → başvuru durumu. Tüm sohbet varsayılan olarak eklenmez. Öğrenci hangi cümleyi ileteceğini kendi seçer. Yanıt platformun korumalı kurumsal alanından alınır. İptal, uzman yok, yanlış uzmanlık, gecikme ve yeniden yönlendirme işlenir. Takvim kabulü gerçekleşmeden randevu kesinleşmiş gösterilmez.
- “Kariyer” ilgi, beceri ve denemek istediği alanı sorar. Örneğin “veriyle çalışmak” için iki farklı alan, küçük bir proje ve ilgili eğitimci önerir. Seçimi kullanıcı yapar. Sağlık veya kişilik çıkarımıyla meslek atama. Yalnız kullanıcı tarafından onaylanan eğitim hedefi plana eklenebilir.
- Türkiye’de yakın ve acil tehlike belirtiliyorsa olağan öğrenme önerisini durdur. Kullanıcının erişebileceği güvenilir yetişkin ve acil yardım kartını model beklemeden göster. Örnek metin “Şu anda acil bir tehlike varsa Türkiye’de 112’yi ara. Güvendiğin bir yetişkinden hemen yardım iste. Bu kutu acil yardım hattı değildir.” Genel eğitim sorusunda bu kartı gereksiz gösterme. Otomatik arama veya birine haber verildiği iddiası yok. [Türkiye 112](https://112.gov.tr/).
- İletişim sınırları burada Beyza için seçilen koruma tasarımıdır. Türkiye’de yasal izin verildiği iddiası taşımaz. Karşılaştırmalı mesleki rehber [Oxfordshire, çalışan ve öğrenci iletişimi](https://schools.oxfordshire.gov.uk/sites/default/files/2023-09/Saferworkingpractices.pdf). Kurumsal sorumlular, doğrulanmış uzmanlar, saklama ve silme koşulları gerçek kullanıcı kullanımında ayrıca teyit edilir.
