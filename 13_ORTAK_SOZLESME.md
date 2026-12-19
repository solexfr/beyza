# R9 · Bağımsız çalışma için sabit başlangıç bilgileri

Bu dosya dört rolün aynı başlangıç noktasından başka bir üyeye soru sormadan ilerlemesini sağlar. Bağımsız aşamada değiştirilmez. Değerler boş bir proje için R9 varsayımlarıdır. Başlangıçtaki mevcut projede belgelenmiş eşdeğer varsa onu koru, farkı kendi teslim dosyana kaydet. Yeni mutabakat yalnız son aşamada yapılır.

| Konu | Sabit başlangıç varsayımı |
|---|---|
| Uygulama | Ana alan adı `/`, üyelik `/login` ve `/register`, panel `/dashboard`, kurs `/courses/:id`, sohbet `/chat` ve `/chat/:id`. Oturum kararını uygulama verir. |
| Sunucu | Aynı origin. Varsayılan uygulama adresi `127.0.0.1:8000`. Adres ve port yapılandırılabilir. `/api/` yolu korunur. `GET /health` ve `GET /ready` hazır olduğunda 200. |
| Statik içerik | Boş projede Vite çıktı dizini `dist/`. Nginx iç rotaları SPA girişine yönlendirir. API, sağlık ve varlık hataları HTML’e çevrilmez. |
| Sohbet | İlk sürüm normal HTTP POST ve JSON yanıt. Öğe başına bir kullanıcı isteği. Akış şart değildir. Balondaki kelime efekti tarayıcıda çalışır. Varsayılan model zaman aşımı 30 sn, vekil 60 sn. |
| Veri | Kalıcı uygulama dizini varsayılanı `./data/`. Alper saklama alanı ve servisi hazırlar. Uygulama ve veri göçünü Hemid yönetir. Ortam değişkenlerinin yalnız adları kayda geçer. |
| Senaryolar | G misafir, A okul, B üniversite, C hedefsiz üye. K01 problem okuma, K02 mülakat, K03 tablo. Ayrıntılar `beyza-developer/references/AI_R9.md` içinde. Gerçek kullanıcı yok. |
| Tasarım | Başlangıçta sağlanan dosyalar okunur. Görsel eşlemeyi Hemid yapar. Sadihh kendi karşılaştırma listesini bağımsız hazırlar. |
| R9 ek yüzeyler | /resources, /studio, /mentors, /channels, /inbox, /languages, /exams, /plan, /support, /sessions, /offline. Derin bağlantılar, yetkili içerik ve dosya erişimi, asenkron OCR ve toplantı adaptörü. Geçici dosyalar ve özel yanıtlar ortak önbelleğe girmez. |
| Kapsam | Tüm R9 işlevleri. K01–03 ortak test örnekleridir. Tüm ekranların ve gerçek servis bağlantılarının kabulü gerekir. |

## Çalışma alanları

- Hemid uygulama, test kodu, şema, model, onaylı tasarım varlıklarının bağlanması ve `work/Hemid/`.
- Sadihh yalnız `work/Sadihh/` içinde test adımları ve kanıt şablonları.
- Nuran yalnız `work/Nuran/` içinde kontrol listesi, risk ve karar planı.
- Alper yalnız `infra/` veya başlangıçta mevcut altyapı dizini ve `work/Alper/`. Uygulama yerine servis kontrolünde yerel, sabit bir örnek yanıt kullanılabilir. Bunu gerçek uygulama kabulü sayma.

Genel durum, test sonuçları, hata günlüğü, ortak teslim ve diğer rol dosyaları bağımsız çalışma boyunca salt okunur. Sadece kendi dizininde not tut. Ortak oturum dosyaları dört teslim tamamlanınca kullanılır. Başlangıçtaki gerçek izinler ve son teslim bilgisi her rolün kendi kopyasında korunur.

## R9 ekleri

Üye rotası /settings. Profil okuma ve yazma /api/me/profile eşdeğerinde, görüşme silme /api/threads/:id üzerinde. Ayrı servis gerekmez. Kayıt ve hata dönüşleri COMPLETENESS_R9.md kurallarıyla uyumlu olmalıdır.
