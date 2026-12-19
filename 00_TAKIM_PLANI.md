# R9 · Dört bağımsız iş, tek ortak aşama

Ürün Beyza · Alt Tema 2. Dört kişi aynı anda kendi işine başlar. Her rolün bağımsız aşaması kendi dosyasında önceden tanımlıdır. Satırların zamanları kişisel hedeftir. Satır sonunda toplantı, ara onay, mesaj veya build dağıtımı yoktur. Bir adımı bitiren sonraki adıma doğrudan geçer.

| Göreli süre | Hemid · 05 | Sadihh · 06 | Nuran · 07 | Alper · 08 |
|---|---|---|---|---|
| 00.00–00.15 | H00 Kapsam ve girdiler | C0 UI11–22 | C0 Yetki ve kaynaklar | C0 Servis girdileri |
| 00.15–02.00 | H01 Rol, ayar ve veri modeli | C1 Hesap türleri | C1 Çocuk ve rol ayrımı | C1 Dosya ve servis |
| 02.00–04.00 | H02a Katalog ve stüdyo | C2a AT61, 68 | C2a Kaynak ve yayın | C2a Medya yolları |
| 04.00–06.00 | H02b Okuyucu ve kesinti | C2b AT65–66, 81–83 | C2b Erişim ve çıktı | C2b Kesinti ve önbellek |
| 06.00–09.00 | H03a Üç mod ve kaynak AI | C3a AT62–64, 79–80 | C3a Hassas görüşme | C3a AI ve ders trafiği |
| 09.00–11.30 | H03b Yol, dil ve deneme | C3b AT67, 70–72 | C3b Soru ve veri | C3b Kalıcılık |
| 11.30–13.30 | H04a Kanal, ders ve kutu | C4a AT69, 73–78 | C4a Davet ve uzman | C4a Canlı sınıf |
| 13.30–15.00 | H04b 22 grup kurtarma | C4b AT84 ve ek boşluk | C4b Gizlilik ve hata | C4b Aday öncesi prova |
| 15.00–16.00 | H05 Sabit tam aday | C5 84 test planı | C5 Karar ölçütü | C5 Dağıtım planı |
| 16.00–20.00 | H-FIX ve H06 | C6 K2 tekrar | C6 K1 ve K4 | C6 Aday ortam |

**Son satır koşulludur.** İlk dokuz satır dört ayrı çalışma hattıdır. T+16.00’da bütün geliştirme bitmemişse veya herhangi bir rol READY değilse ortak satıra geçilmez. Süre içinde eksik bağımsız iş tamamlanır. Dört kişi erken biterse son satır öne alınır. Resmî teslim değişmez.

- Hemid 01 → 05 ile uygulama, AI, veri, tasarım ve otomatik testlerin tamamını bitirir.
- Sadihh 02 → 06 ile tam QA paketini hazırlar. Ortak adayın gerçek kabulü C6’dadır.
- Nuran 03 → 07 ile kendi güvenlik ve karar belgelerini tamamlar. Ekip koordinasyonu C6’da başlar.
- Alper 04 → 08 ile servisleri bağımsız hazırlar. Canlı aday bağlantısı C6’dadır.

Süre baskısında mevcut bileşen ve izinli hizmetleri tekrar kullan. Kullanıcının istediği bir işlevi erteleme. Son dört saat doğrulama, kritik düzeltme ve teslimdir. Gerçek bitiş değişmez.

Ayarlar ve hata kurtarma her aşamanın işine dahildir. H01’de ortak yapı, H03b’de işlevsel ekran, H04b’de tüm uygulamanın eksik taraması, H05’te son adayın yerel kanıtı tamamlanır. AT37–AT84 kontrolleri 05 ve 06’ya dağıtılmıştır. Süreye ek aşama konmaz.

Süre tablosu R9 odaklarını gösterir. AT01–AT60 ve önceki zorunlu görevler de aynı dilimlerde korunur. Her aşamadaki ayrıntılar 05–08 içindedir. R9 sözleşmesi 15_URUN_TAMAMLAMA.md ve beyza-developer/references/ altındaki LEARNING_R9.md, RESOURCES_R9.md ve MENTOR_R9.md ile birlikte uygulanır. Yeni özelliklerin geçerli süresi aynı 20 saattir. Başlangıçta kalan süreyi gerçek teslim anından hesapla. Hiçbir talep edilen özelliği sonraya taşıma. Bağlantılar, gerçek asistan, kullanıcı izinleri, yeni ayarlar, hata, vazgeçme, tekrar deneme ve kalıcı sonuçlar birlikte tamamlanır. Bir dayanak eksikse çalışan alternatifi uygula. Gerçek dış bağımlılık yokluğunda engeli kaydet ve bağımsız işleri sürdür. Simülasyon, sadece örnek veri veya test modu teslim değildir.
