# R9 · Tasarım kaynaklarını uygulama protokolü

Bu belge yalnızca çalışma yöntemidir. Görsel sistem, sağlanan tasarım Markdown dosyalarından gelir. Bu teslimin içinde asıl tasarım dosyaları veya GIF bulunmuyor. Aşağıdaki süreç yeni girdileri de kapsar.

## Önce kaynakları eşleştir

1. Kullanıcı eklerini ve mevcut repodaki tasarım belgelerini içeriklerine göre bul. Sadece DESIGN.md adını arama. `design/`, `docs/`, tasarım sistemi, sayfa kılavuzu, tema, font, ikon ve hareket dosyalarının bağlı referanslarını da incele. `11_TASARIM_GIRDILERI.md` içine gerçek yol, sürüm, bölüm ve kullanım alanını yaz. Yol uydurma. Kullanıcı tarafından sonradan verilen materyali esas al.
2. Belgelerde belirtilen bileşen kitaplığını, mevcut kodu ve varlıkları eşleştir. Her ekran için bileşen, varyant, durum, tipografi, renk, boşluk, kenar, ikon, hareket ve kırılım kaynağını çıkar. Aynı işi yapan bileşen varsa onu kullan. Kullanıcı akışını ürün sözleşmesi, görünümü verilen tasarım belgeleri belirler. Belgedeki görsel örneklerden yeni ürün yetkisi türetme.
3. Birden fazla belgede çelişki varsa açıkça belirtilmiş güncel sürümü ve sayfa istisnasını uygula. Çözülemeyen farkı ilgili ekranda belirt. Kaynaklar tümden yoksa renk, font, ikon seti veya görsel kimlik icat etme. Davranış, anlamsal iskelet, API ve test tasarımı ilerleyebilir. Görsel eşleşme “BEKLİYOR” kalır. Gerçek GIF yoksa ayrılmış ölçülü alan ve yazılı tetikleyici ile işlevi sınayabilirsin. Son teslimde orijinal varlık olmadan GIF kabulü verme.
4. Tek bileşen eksikse önce mevcut parçaları birleştir. Örneğin kapsül için mevcut metin alanı + ikon düğmesi + açılır katman kullan. Bu da yetmezse yalnızca eksik davranışı ekle. En yakın örneğin yazı ölçeği, boşluk, renk değişkeni, ikon kalınlığı, yarıçapı, odak halkası ve hareket eğrisini kullan. Yeni kitaplık, bağımsız renk paleti, dış font, rastgele emoji veya marka dili ekleme. Türetilen parça için kaynak ve gerekçe kaydet.
5. İnceleme sırasında ekran görüntüsü ile aynı genişlikteki tasarım örneğini karşılaştır. Metinsel standartta hesaplanan değerleri ilgili kurala göre denetle. Ekran görüntüsü, seçilen bileşen ve doküman bölümü eşleşmesi olmadan “tasarım uyumlu” yazma.

## Etkileşim kuralları

| Alan | Davranış | Kenar durumu |
|---|---|---|
| Üst AI düğmesi | Tanımlı hareket değerleriyle düşük genlikli, döngüsel dikey süzülme. Sabit hit alanında yalnız iç görsel hareket eder. | Odak ve basma durumunda kontrol sabit kalır. Kullanıcı hareketi kapatabilir. |
| Maskot | Gerçek GIF, en-boy oranı korunmuş alan. Balon maskotun üstünde, kendi erişilebilir düğmesi var. | GIF yüklenemese de balon çalışır. Hareket azaltmada sağlanan durağan kareyi kullan veya animasyonu oynatma. |
| Balon | “Merhaba ben Beyza, başlayalımmı?” sözcükleri sırasıyla bulanıktan nete ve saydamdan görünüre geçer. Tek girişte bir kez oynat. | Başlangıçtan itibaren tıklanır. Tam metni bir kez erişilebilir ad olarak sun. Görsel parçaları ekran okuyucudan gizle, son ölçüyü önceden ayır. |
| Kapsül | Aynı anda tek örnek. Gönder simgesi sağda dairesel bir düğmedir. Etiket “Gönder”. | Boş ve yalnız boşluk içeren metinde kapalı. Enter gönderir, IME birleşimi bitmeden gönderme. Çok satırlıysa Shift+Enter yeni satır. |
| Öne çıkanlar | Sayfa içi kaydırma. Başlık sabit üst çubuğun arkasında kalmaz. | Azaltılmış harekette anında geç. Kartın kilitli olması etkileşimi kapatmaz. |
| Panel ve sohbet | Geniş görünümde panelin sağında öneriler, sohbetin sağında geçmiş. | Tasarım dosyasındaki kırılımda içerikler dar düzene geçer. Geçmiş çekmecesi kapanınca odak tetikleyiciye döner. |

### İmleç yanındaki kutuyu konumlandırma

- Fare veya dokunma noktasını görünür ekran koordinatlarında yakala. Klavye, yardımcı teknoloji veya koordinatsız olayda etkin düğmenin sınırlarını referans al. İlk odağı alana taşı. Aynı tetikleyicide çift dinleyiciyle iki kutu üretme.
- Katmanı taşma kesintisinden koru. Ölçülmüş genişlik ve yükseklik ile önce tetikleyicinin yanını dene. Yer yoksa karşı tarafa çevir, ardından görünür alanın güvenli sınırlarına sıkıştır. Tasarım boşluklarını ve güvenli alanı koru. Dairesel düğme küçülüp kaybolmaz.
- Dar telefonda klavye açılışı, sayfa kayması, yakınlaştırma, ekran dönüşü ve yeniden boyutlandırmada görünür alanı yeniden hesapla. Gerekirse kullanılabilir genişliğe kadar daral. Gönder düğmesi, metin ve odak hiçbir kenardan kesilmez. Escape ile kapat ve odağı son tetikleyiciye geri ver.
- Hareket azaltma tercihinde süzülme, GIF döngüsü, kaydırma animasyonu ve sözcük gecikmesi devreden çıkar. Tam metin ve iki giriş kalır. Uzun animasyonları durdurma olanağı sun.

## İnceleme seti

360×800, 768×1024 ve 1440×900 kontrol boyutlarıdır, yeni tasarım kırılımları değildir. Ayrıca gerçek belgedeki kırılımın iki yanında, %200 yakınlaştırmada, klavyeyle ve hareket azaltma açıkken kontrol et. `İ ı Ş ş Ğ ğ Ç ç Ö ö Ü ü` karakterlerini, uzun başlıkları, sıfır sonuç, yükleniyor, kesinti, kilit ve hata durumlarını dahil et. Tasarım değişince sadece görsel farkı değil, tetikleyici konumunu ve odak sırasını da yeniden doğrula.

## R9 · Eksik yüzeyler

Hesap menüsü, Ayarlar alanları, yardım, onay, iptal, satır içi hata, bekleme, boş ekran ve sayfa kurtarma kontrollerinde de aynı bileşenleri kullan. Arayüz hata halinde kaymasın. Kullanıcı başarısız alanı, kaydedilmeyen bilgiyi ve devam yolunu görebilsin. Hareketi azaltma, klavye, odak ve mobil etkileşimleri doğrula.
