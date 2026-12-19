# Beyza · Ürün bütünlüğü ve hata durumları · R9

## 1. Her geliştirme adımının parçası

Hemid, uygulamanın davranışından uçtan uca sorumlusun. Her işte şu soruyu sor. **Kullanıcı bu noktada vazgeçerse, yanlış bilgi girerse, bağlantı kesilirse veya işlem iki defa yapılırsa nasıl devam edecek?** Aşağıdaki liste başlangıçtır. Repoda bulduğun yeni ekranları, işlemleri ve yarım kalmış parçaları da kapsa. Eksik olanı aynı geliştirme turunda uygula, ardından bozulan koşulu yerel olarak yeniden üretip doğrula. QA’ya bırakma.

1. Mevcut rotaları, menüleri, tüm bağlantı ve düğmeleri, formları, açılır pencereleri, API çağrılarını, kalıcı verileri ve bunlara erişebilen kullanıcıları çıkar. Kodda olup menüde bulunmayan ve menüde olup çalışmayan yolları ayır. Tasarım dosyalarıyla karşılaştır. İlk kez gelen, geri dönen, oturumu biten ve başka hesaba geçen kişileri sırayla düşün.
2. Her özellik için giriş noktası, doğru sonuç, geri dönüş, yeniden açılış, yetki sınırı ve veri kaynağını tanımla. Her yazma için doğrulama, iptal, çift gönderim, belirsiz sonuç, tekrarlama ve başarısızlıktan sonra görülecek gerçek durumu belirle.
3. İlgili durumları gerçekten oluştur. Başlangıç, boş, yükleniyor, kısmi veri, başarı, doğrulama hatası, erişim yok, çevrimdışı, gecikmiş yanıt, çakışma ve servis kesintisini yerel sentetik verilerle dene. Durumun kendisi kadar oradan çıkışı da uygula. Hiçbir sayfa çıkışsız kalmasın.
4. Eksik ama ürünün ana yolunu tamamlayan kısmı kendin yap. Boş hedef, kırık bağlantı, tıklanınca hiçbir şey yapmayan ikon, kapanmayan pencere, kaydetmeyen form, sonsuz yükleme ve görünmeyen hata teslim engelidir. Gerekli olmayan ve çalışmayan kontrolü kaldır. Zorunlu özelliği gizleyerek teslim etme.
5. Yeni bulunan her boşluğu `work/Hemid/PRODUCT_CHECKS.md` içindeki ek bulgulara yaz. Beklenen davranışı, düzeltmeyi ve tekrar kanıtını bağla. Hata giderildikten sonra aynı koşula bir regresyon testi ekle. Test edemediğini açık bırak. Sırf form dolsun diye sonuç üretme.

Sınır, mevcut ürünün eksiksiz çalışmasıdır. Ödeme, yeni sosyal ağ, ayrı yönetim uygulaması ve ihtiyaç duyulmayan harici servisleri bu kuralla ekleme. Kullanıcının sağladığı tasarım Markdown belgeleri her yeni ekran, durum ve küçük bileşen için de bağlayıcıdır. Bütün görünür metinler Türkiye Türkçesi olmalı.

## 2. Zorunlu Ayarlar ekranı

`/settings` üyeye özeldir. Panel, kurs ve tam sohbetten profil menüsündeki **Ayarlar** ile erişilir. Mobil menüde ve klavyede aynı yol çalışır. Doğrudan URL ve yenileme desteklenir. Misafir girişten sonra geçerli ayarlar hedefine döner. Geri seçeneği son güvenli uygulama görünümüne, bu yoksa panele götürür. Sayfa başlığı, sekme başlıkları ve görünür odak tutarlıdır.

| Bölüm | Kullanıcının yapabileceği iş | Veriye ve uygulamaya etkisi |
|---|---|---|
| Hesabım | Görünen adı düzenle, giriş yöntemini gör, güvenli çıkış yap. | Ad kırpılır, boşluk ve uzunluk denetlenir. Ortak yardım alanında isim gösterilmez. Giriş kimliği normal profil alanı gibi değişmez. |
| Öğrenme tercihlerim | Hedef, zorlandığı alan, düzey ve ayırabildiği süreyi düzenle. Tercihleri onayla sıfırla. | Panel ile aynı profil kaydı ve sürümü kullanılır. Değişiklik önerileri yeniler. Sıfırlama sohbet ve ilerlemeyi silmez. |
| Erişilebilirlik | “Hareketi azalt” seçeneği ve “Sistem ayarını kullan” dönüşü. | Sistem hareket azaltma tercihine her zaman uy. Açılınca sözcük efekti, süzülme, GIF ve yumuşak kaydırma durur. Ayar yenilemede korunur. |
| Gizlilik ve veriler | Nelerin saklandığını, AI ile hangi alanların paylaşılabileceğini ve yardım alanının sınırlarını sade biçimde açıkla. | Sohbete dönüp bir görüşmeyi silme yolu sun. Diğer hesabın veya diğer görüşmelerin verisi etkilenmez. Gerçekte sağlanmayan saklama veya silme garantisi yazma. |
| Yardım | “Öneriler nasıl oluşuyor?”, “Neden giriş isteniyor?”, “Beyza yanıt vermiyorsa ne yapabilirim?” ve “İlerlemem kaydedildi mi?” sorularına kısa yanıt ve çalışan iç bağlantılar ver. | Ayrı destek servisi gerektirmez. Uydurma destek adresi veya gönderilmeyen iletişim formu bulunmaz. |

### Form ve sunucu sözleşmesi

- Önce mevcut `GET /api/me/profile` ve `PATCH /api/me/profile` eşdeğerini kullan. Okuma yoksa ekle. Oturum sahibi sunucuda belirlenir. Kullanıcı tarafından düzenlenebilen alanları açıkça seç. Başka hesabın alanlarını, rolü veya erişim durumunu bu formdan değiştirme. Yeni tercihlere eski kayıtlarda güvenli varsayılan ver. Mevcut ilerlemeyi koru.
- En küçük veri modeli görünen ad, hedef ve güçlük etiketleri, düzey, süre, `motion_preference` için `system/reduce` ve revizyon. Hedef için panelle aynı sözlük kullanılır. Ekran adı önerilen üst sınırı 60 karakterdir. Kullanıcının zorunlu olmayan alanları temizlemesine izin ver. İstemci ve sunucuda aynı sınırları uygula.
- İlk veri gelmeden boş tercihle sunucunun üzerine yazma. Veri alınamazsa tekrar dene. Form değişmedikçe Kaydet kapalıdır. Değişiklik sırasında “Kaydet” ve “Vazgeç” görünür. Kaydederken yinelenen isteği engelle. Gerçek onaydan sonra “Ayarların kaydedildi.” göster. Sunucu hatasında girilen geçerli alanlar aynı oturumda elde kalır.
- Kaydedilmemiş değişiklikle ayrılırken “Düzenlemeye devam et” ve “Değişikliklerden vazgeç” seçenekleri sun. Tarayıcı kapatmada destekleniyorsa yerleşik uyarıyı kullan. İptal önizlemeyi de son onaylı ayara geri alır. Parola veya gizli veri taslağı saklama.
- İki sekmede eski sürümle kaydetme 409 üretebilir. “Bu ayarlar başka bir yerde değiştirildi.” göster. En yeni veriyi al, kullanıcının değişikliğini karşılaştırmasına ve yeniden onaylamasına izin ver. Sessizce son yazanı seçme. Geç dönen cevap yeni oturuma veya güncel forma yazılmaz.
- Tercih sıfırlamada hangi alanların etkilendiğini göster ve ayrı onay al. Başarısızlıkta eski veriyi koru. Çıkış veya farklı üyeye geçişte taslakları, önbelleği, devam eden istekleri ve önceki kişinin görünüm ayarlarını temizle.

## 3. Hesap, gezinme ve küçük eksikler

- Kayıt ve girişte etiket, uygun otomatik doldurma, parolayı göster/gizle, açık alan hataları, Enter, yükleniyor, yanlış giriş, iptal ve geri dönüş çalışır. Başarısız denemede güvenli alanlar korunur. Parolaları loga, URL’ye veya yerel kayda taşıma.
- Kendi parola sistemi varsa Ayarlar’da güvenli parola değişimi ve girişte “Şifremi unuttum” akışını mevcut kimlik kitaplığıyla uygula. Yanıt kullanıcı hesabının varlığını açığa çıkarmaz. Geçersiz, kullanılmış ve süresi dolmuş bağlantıyı ayırıp yeni talep olanağı ver. Sağlayıcı yönetiyorsa gerçek sağlayıcı akışına git. Teslim kanalı bulunmayan sentetik demoda e-posta gönderildi iddiası kurma. Dürüst bir erişim açıklaması ve girişe dönüş ver. Gerçek kullanıma açılmadan bu eksik kapatılır.
- Ana logo, profil menüsü, Ayarlar, Yardım, Geri, Panel ve Çıkış her bağlamda doğru çalışır. Etkin menü, tarayıcı geçmişi, geri/ileri, sayfa yenileme ve doğrudan bağlantı sınanır. Modal açıldığında odak içeri alınır ve kapanınca tetikleyiciye döner. Escape, iptal ve mobil geri davranışı tutarlıdır.
- Menü dışında aktif içerik açma yollarını da dene. Boş kurs listesi, boş sohbet geçmişi, hedefi olmayan üye ve bekleyen yardım isteği için kısa bir açıklama ile tek uygulanabilir ilk adım sun. Oturum denetimi yapılırken özel veriyi yanlışlıkla gösterme.
- Sohbet listesindeki “Sil” erişilebilirdir. Seçilecek görüşmenin kapsamını onaylat. İptalde veri kalır. Sunucu yalnız sahibinin görüşmesini siler. Başarıdan önce kaybolmuş gibi gösterme. Açık görüşme silinince boş yeni sohbet aç. Geç gelen model yanıtı silinen konuşmayı yeniden yaratamaz. Hata halinde tekrar deneme sun.
- Yeni kullanıcı ilk adımı alabilir, geri dönen kaldığı yere ulaşabilir. Bütün kurslar bittiyse tamamlanma mesajı ve mevcut kursları gözden geçirme yolu sun. Kayıp dersin veya kapanmış isteğin bağlantısından açılan ekranın güvenli dönüşü olsun.

## 4. Hata, koruma ve kurtarma davranışı

| Koşul | Örnek metin | Beklenen uygulama davranışı |
|---|---|---|
| İlk yükleme veya gecikme | “İçerik hazırlanıyor…” | Durumu ekran okuyucuya bildir. Süre sınırından sonra tekrar deneme ve geri dönüş ver. |
| Geçersiz alan · 400/422 | “Lütfen geçerli bir süre seç.” | Alanla bağlı hata, ilk hataya odak, diğer girdiler korunur. |
| Oturum bitti · 401 | “Oturumun sona erdi. Yeniden giriş yap.” | Bir giriş akışı başlat, döngü oluşturma. Eski üyenin işlemini başka hesapta tekrarlama. |
| Erişim yok · 403 | “Bu içeriğe erişilemiyor.” | Gizli ayrıntıyı gösterme. Yetkili panele dön. Otomatik tekrar yapma. |
| Bulunamadı · 404 | “Bu sayfa bulunamadı.” | Uygun ana sayfa veya panel eylemi. Özel kayıtların varlığı hakkında bilgi verme. |
| Sürüm çakışması · 409 | “Daha güncel bir kayıt var.” | En son durumu getir ve değişikliği yeniden onaylat. |
| Uzun mesaj · 413 | “Mesajını kısaltıp tekrar deneyebilirsin.” | Metni aynı oturumda düzenlenebilir tut. Arkada tekrar gönderme. |
| İstek sınırı · 429 | “Biraz sonra tekrar dene.” | Varsa sunucunun bekleme süresine uy. Geri sayımı erişilebilir yap. Otomatik istek döngüsü kurma. |
| Ağ kesildi | “Bağlantı kesildi. Değişiklik henüz doğrulanmadı.” | Son doğrulanmış durumu ve yerel taslağı ayır. Ağ dönünce önce sunucudan kontrol et. |
| 5xx, bozuk yanıt veya zaman aşımı | “İşlem tamamlanamadı. Tekrar dene.” | Hata etkilenen bölümde kalır. Teknik ayrıntı yerine kişisel bilgi taşımayan referans kodu sun. |
| Arayüzde beklenmedik istisna | “Bu bölüm açılamadı.” | Sayfa veya bölüm hata sınırı, tekrar yükleme ve güvenli dönüş. Kalan işlevler kullanılabilir. |
| Model yok veya eksik çıktı | “Beyza şu anda yanıt veremiyor.” | Kullanıcı mesajı tek kalır. Gerçek katalog önerisi etiketlenir. Geçersiz bağlantı veya uydurma cevap gösterme. |

Hata tek başına geçici bildirime bırakılmaz. Erişilebilir, görünür, eyleme yakın ve Türkçe olmalı. Bir hata mesajı başka hesaba taşınmamalı. Hatalı kaydı başarı olarak işaretleme. Ham istisna, yığın izi, sorgu, anahtar ve kişisel mesajı kullanıcıya veya loglara yazma.

## 5. Başarı dışındaki durumları gerçekten çalıştır

Yerel kontrollü testlerde sentetik yanıtlar, sahte saat, gecikme ve bağlantı kesintisi kullan. Gerçek üyeye veya canlı depoya zarar verecek deneme yapma.

- Yazma henüz sunucuya ulaşmadan kesinti ile yazma tamamlanıp yanıt kaybolduktan sonraki kesintiyi ayrı dene. İkincisinde önce işlem kimliği veya güncel sunucu durumu üzerinden sonucu uzlaştır. Yeni kayıt üretmeden aynı işlemi güvenle tekrar dene. İki hızlı tık, Enter ve tıklamanın birlikte gelmesi, sekmelerin yarışması ve eski yanıtın geç dönmesi kontrol edilir.
- Sayfa açıkken oturum sonlanması, ikinci sekmede çıkış, hesap değişimi, geri gelme ve bekleyen AI yanıtı sırasında konuşma değiştirme durumlarında eski veri çizilmez. Bir servis yavaşken çalışan diğer bölüm erişilebilir kalır.
- Boş dizi, beklenmeyen null, çok uzun Türkçe yazı, eksik görsel, yüklenmeyen font, eski veri biçimi ve engellenmiş tarayıcı deposu uygulamayı çökertmez. Oturum için zorunlu çerez yoksa sorunu açıkla, giriş döngüsü başlatma.
- Klavye ve dokunma ile uygula. 360, 768 ve 1440 genişlik, %200 yakınlaştırma, sanal klavye, az hareket, uzun başlık ve hatalı alanla görsel kontrol yap. Yalnız renkle anlam verme. GIF yoksa metinle giriş çalışsın. Özgün GIF kanıtı yoksa AT08 açık kalır.
- Sunumdan önce her görünür buton ve bağlantıyı çalıştır. Evden giriş, panelden ayarlar, kaydetme hatasından başarılı tekrar, sohbet silmeyi iptal etme, yarıda kalan derse dönme ve çıkıştan sonra geri tuşunu adım adım izle. Boş hedefli bağlantı, geliştirme kalıntısı, çalışmayan kontrol veya veri kaybı kalırsa düzelt ve yeniden doğrula.

## 6. Kapsamı kapatma

Her adımın sonunda `ACCEPTANCE_R9.md` içindeki ilgili kontrolü çalıştır. AT37–AT84 için yerel geliştirici sonuçlarını `work/Hemid/PRODUCT_CHECKS.md` içinde tut. Ek bulgulara gerçek sonuç yaz. Resmî QA sonuçlarını Sadihh koordinasyon sonrasında ayrı kaydeder. Zaman baskısı gerçek bir testi PASS yapmaz. P0 eksikse READY verme. Zorunlu işleri büyütmeyen ek fikirleri ayrı sonraki sürüm listesine koy.
