# Hemid · R9 bağımsız teslim

Role: Hemid
Run: Beyza-R9-01
Status: WORKING
Revision: NONE
Evidence: NONE

## Kendi kontrol listem

- [x] Tüm uygulama ve zorunlu kullanıcı yolları tamamlandı
- [x] Tasarım ve varlık eşlemesi ile yerel doğrulama kaydı var
- [x] Otomatik kontroller, Ayarlar, hata dönüşleri ve PRODUCT_CHECKS.md aynı adayda tamamlandı
- [ ] Tek aday revizyonu, başlatma ve dağıtım bilgisi sabit

## Yerel çalışma günlüğü

Her dönüm noktasında tarih, kalan dakika, son tamamlanan adım, sıradaki yerel adım, kendi dosya yolların ve açık engeli yaz. Tamamlanan satırı `[x]` yap. Durum WORKING, WORKING, BLOCKED veya READY olabilir. Gerçek çıktı sürümünü ve redakte kanıt konumunu üst alanlara yaz. Yeni değişiklikte önce READY durumunu geri al. Başka bir rolün kaydını düzenleme.

## Teslim özeti

Kendi çıktılarının yolları, doğrulama yöntemi, sınırlar ve yalnız ortak aşamada yapılabilecek testler buraya yazılır. Ürün kabul kararı verme.

### H00 · 2026-12-19 16:48 +03
Başlangıç 13644928 (yalnız LICENSE). Kullanıcı Hemid uygulamasını istedi. Resmî bitiş ve kalan dakika henüz bildirilmedi. Ortak aşama kapalı. Dağıtım, altyapı, resmî QA ve karar kayıtları kapsam dışı.
1. Ziyaretçi kursu veya kaynağı seçer, kayıt sonrası aynı noktadan başlar. Görev, ipucu ve ilerleme kalıcıdır.
2. Balon veya üst düğmeden tek mesajla Beyza açılır. Ölçüm ve tercih, onayla plana dönüşür. Okuyucudan dil, sınav ve çevrimdışı çalışmaya geçilir.
3. Eğitimci içeriği incelemeden geçer. Üye farklı kanallara ve derse katılır. Davetler ve özel destek ayrı yetkilerle yönetilir.
Kaynaklar mevcut (11). Uygulama bileşeni, harici AI, toplantı, gerçek yetki kaydı, onaylı harici ders, e-posta kanalı ve yerel Tesseract bulunmadı. H01 için React/Vite, FastAPI ve SQLite. Sonraki adım oturum, sürümlü profil, roller ve kalıcılık.
19.12.2026 16:50 +03 · 1150 dk. Hemid başlangıcı doğruladı. Bitiş 20.12.2026 12:00 Europe/Istanbul. Altyapı Alper'de. H01 · server/schema.sql, core.py ve Git dışındaki .env hazırlandı. Anahtar değeri kayda girmez.
19.12.2026 16:53 +03 · 1147 dk. H01 · tests/test_app.py 2 geçti (oturum, sahiplik, profil, ilerleme, iki kullanıcı ipucu). Kullanıcı canlı dersi kapsamdan çıkardı. UI17 ve AT69 özgün tanımları uygulanmayacak. Gerçek eğitmen, uzman ve kaynak girdileri ayrıca sağlanacak. Gerçek destek metninin harici modele iletimi kapalı.
19.12.2026 16:59 +03 · 1141 dk. H01/H02 · server.provider ile gpt-6.2-sol Responses ve claude-sonnet-5-5 Messages ayrı sentetik sonuç doğrulandı. Ön yüz src/main, courses, ui ve style. Sırada ayarlar, kaynak, sohbet ve tarayıcı kanıtı.
19.12.2026 17:09 +03 · 1131 dk. H02 · test_resources yayın yetkisi, geri çekme ve iki sayfada üst bilgi + filigranı doğruladı. test_scan ilk aşamada dil verisini okuyamadı. Yerel Tesseract dil dosyalarını ayrı geçici dizinden yükleyince sentetik tarama geçti. H03 · server/chat.py JSON POST, en fazla 2000 karakter, 12 istek/dk, sağlayıcı 28 sn. Özel destek kapalı sağlayıcı ile yerel.
19.12.2026 17:12 +03 · 1128 dk. Beş API testi geçti. Hemid destek AI işleme iznini kullanıcı onayına bağladı. SUPPORT_AI ve her görüşmenin ayrı açık seçimi birlikte zorunlu. UI17/AT69 kapsam kararı bekliyor.
19.12.2026 17:13 +03 · 1127 dk. UI17 ve AT69 kullanıcı talebiyle çıkarıldı. Yerel product kapsamı 21 grup, 47 kontrol. Ortak test ve koordinasyon belgeleri değişmedi.
H03b · server/learn.py, src/learn.tsx. test_exam ve test_plan_languages geçti. Zaman aşımı sonrası iki teslim tek puan üretti. İtiraz eski puanı korudu. Plan sürüm çakışması 409, bir dil çifti sıfırlanınca diğer dil kaydı durdu.
19.12.2026 17:20 +03 · 1120 dk. H04a · server/community.py, src/community.tsx. Dokuz test_offers örneği ve test_support_moderation geçti. Üç davet türü, üç yaş durumu, üyelik sonu, geri çekme, yetki süresi, özel başvuru ve onaylı soru kontrol edildi. H04b · derleme ve gerçek tarayıcı incelemesi başlıyor.
19.12.2026 17:38 +03 · 1102 dk. WORKING. Kullanıcının açık isteğiyle bu ve sonraki doğrulanmış geliştirme aşamaları GitHub main üzerinde ara commit olarak paylaşılır. Ürün kabulü henüz açık. Git geçmişi güncel çalışma revizyonunu verir.
Bu checkpoint: 18 yerel API testi ve 3 Edge testi geçti, Vite üretim derlemesi başarılı. Canlı sağlayıcı entegrasyon testinde kaynaklı ilk tur error verdi; daha sonra doğrudan sentetik teşhiste yanıt ve refs geldi. Tam uçtan uca canlı tekrar açık. Orijinal GIF korunuyor; 241 kare, 10.04 sn saydam WebP ve durağan PNG ana sayfaya bağlandı.
RESUME: git status -sb ve git log -1 ile uzlaştır. tests/test_providers.py canlı sentetik tekrar, kaynaklı kart/atıf ve Çalışma alanında dosya/not ekleme, çevrimdışı tam yeniden açılış ve eşitleme, gerçek girdiler, kalan UI envanteri ve AT37–84 (69 hariç) kontrollerini sürdür. READY ve resmî QA yok. Yerel sırları ve .local/ çıktısını Git dışında tut. Sunucu Alper'de.
19.12.2026 18:10 +03 · Canlı testte Sonnet KeyError yeniden üretildi. Metin blokları seçildi, JSON alanları örneklendi. BEYZA_LIVE_TEST=yes tests/test_providers.py geçti: iki sağlayıcı RK01 referansı ve kaynaklı OpenAI kartları. Sırada çalışma alanında dosya/not ve çevrimdışı test var.
Çalışma alanı dosya ve not ekleme/kaldırma, dosya bölümüne atıf ve çevrimdışı durum duyurusu uygulandı. pnpm build başarılı, 5 Edge testi ve 18 API testi geçti. Offline test yeni sekmede internetsiz paketi açtı ve bağlantı dönüşünde eşitlemeyi doğruladı. Sonraki iş UI envanteri ve 47 kontrolün senaryo bazında doğrulanması; gerçek eğitmen/uzman/kaynak listesi henüz teslim edilmedi.
Kullanıcı örnek kabul girdilerini hazırlamamızı istedi. server/demo.py ayrı demo bazında iki eğitimci, uzman, inceleyici ve iki özgün makale oluşturur. 20 API testi geçti. 18 üye görünümü 360/768/1440 genişliklerinde açıldı. İki sekme taslak/409/vazgeç ve ayrı gelen kutusu sayaçları kontrol edildi. INVENTORY her gruba rota ve somut yerel kanıt içerir. Tam AT kapanışı halen açık.
19.12.2026 18:17 +03 · Tüm 9 Edge testi geçti. Sunucuda tamamlanmış PATCH yanıtını düşürerek taslak ve sürüm uzlaştırmasını doğruladık. Ayarlar çakışması, iptal ve çocuklara yönelik üç davet yolunun deneme sonuçları PRODUCT_CHECKS içinde. Sonraki kontrol kalan tam AT koşullarıdır.
Ayarlar onay penceresinin düğmeleri üst formu gönderebiliyordu. Düzeltmeden sonra iptal ve onay sıfır PATCH yaptı, Kaydet tek PATCH yaptı. Mobil klavye ile üç rotaya geri dönüş, hesaplar arası ayrım ve şifre değişimi sınandı. Üretim derlemesi, 11 Edge testi ve 22 API testi geçti. Bu koşuda isteğe bağlı canlı bağlantı testi atlandı. RESUME: AT39 ve AT43–44 dahil kalan AT koşullarını tam senaryolarıyla doğrula. Yerel kabul açık.

19.12.2026 19:45 +03 · ~975 dk. WORKING. Yeni oturum (Claude). Kullanıcı commit/push'u kendisi yapacak; bu oturumda Git'e yazılmadı. Çalışma ağacı 5b6a00b + yerel değişiklikler.
Yeni testler: tests/acceptance.spec.ts (AT39–AT58, 16 test), tests/modules.spec.ts (AT61–AT84 arayüz yolları, 8 test), tests/test_modules.py (AT61–AT83 sunucu koşulları, 14 test). Sonuç: 36 API testi (1 canlı test atlandı) ve 35 Edge testi geçti. Testlerde kayıt sınırına (IP başına 30/dk) takılınca bildirilen süre kadar beklenir.
Düzeltmeler: GAP-004 çıkışta giriş sayfasına düşme (src/main.tsx leave/Require), GAP-005 giriş dönüşünde ?mode kaybı, GAP-006 Ayarlar alan düzeyinde doğrulama (aria-invalid, odak), GAP-007 panelde bozuk öneri yanıtı (önceki oturumdan kalan yarım iş tamamlandı).
Docker: Dockerfile, compose.yaml, .dockerignore. `docker compose up -d --build` → http://127.0.0.1:8000, veri beyza-data biriminde, .env isteğe bağlı. Konteynerde /health, /ready, SPA, API 404 JSON ve OCR doğrulandı; BEYZA_URL=http://127.0.0.1:8000 ile 9 Edge testi konteynere karşı geçti (playwright.config.ts BEYZA_URL destekler).
Sunucu: Kullanıcının izniyle 85.132.99.226 üzerinde /opt/beyza + systemd beyza + nginx :80 kuruldu ve iç ağda çalışıyor; VM NAT arkasında olduğu için dışarıdan erişilemiyor. Kullanıcı sunucu işini şimdilik durdurdu; altyapı sahipliği Alper'de.
PRODUCT_CHECKS: 35 PASS, 12 NOT RUN (kısmi koşullar satırlarda yazılı), açık GAP yok. RESUME: AT59/60/65–67/70–73/78/81/84 kısmi koşullarını tamamla, sonra tools/continuity.py product ve READY değerlendirmesi.

19.12.2026 20:30 +03 · ~930 dk. WORKING. Kalan 12 kısmi kontrol kapatıldı. Yeni kanıt: tests/partials.spec.ts (AT59 stüdyo yükleme + inceleme + itiraz, AT66 dokunmatik seçim, AT67 Türkçe hedef dil, AT71/AT72 sınavda ağ kesintisi + yenileme + Yeni deneme, AT81 dolu alan ve süresi geçmiş paket), tests/test_modules.py ekleri (AT65 tüm metin türleri ve video metni, AT70 LGS/TYT/AYT + kopya soru, AT73 iki kurum + rol süresi, AT78 sessize alma/engelleme).
Son tarama (AT60): aynı çalışma ağacında 40/40 Edge testi, 43 API testi (BEYZA_LIVE_TEST=yes ile canlı sağlayıcı testi de geçti), Docker konteynerine karşı 24/24 Edge testi. Son taramada yalnız AT51 test seçicisi düzeltildi, ürün kusuru çıkmadı.
Ortam notu: eski Codex çalışma zamanı makineden kalktı. Python 3.12 (%LOCALAPPDATA%\Programs\Python\Python312) ve Node LTS (C:\Program Files\nodejs) winget ile kuruldu, .venv yeniden oluşturuldu.
PRODUCT_CHECKS: 47 PASS, 0 NOT RUN, Open required 0, açık GAP yok. tools/continuity.py product, Revision eşleştirilmiş bir kopyada "format OK" verdi.
RESUME: Kullanıcı yerel değişiklikleri commit edecek. Ardından DELIVERY.md ve PRODUCT_CHECKS.md içindeki Revision alanını o commit hash'i ile aynı yap, Evidence alanına work/Hemid/PRODUCT_CHECKS.md yaz, dördüncü kutuyu işaretle, `python tools/continuity.py product` geçince Status: READY. Ortak aşama (14_KOORDINASYON) dört teslim hazır olmadan açılmaz.
21:15 +03 · Kullanıcı isteği: ekip üyeleri kendi bilgisayarında Docker ile başlatabilsin. compose.yaml BEYZA_PORT ve BEYZA_DATA_DIR destekler; BEYZA_ORIGIN virgülle birden çok adres alır (127.0.0.1 ve localhost). DOCKER.md (Azerice başlatma rehberi), README bağlantısı, .env.example notları eklendi. Temiz klon kopyasında sıfırdan build, kayıt, giriş, yeniden başlatmada veri kalıcılığı, OCR, yabancı origin 403 ve örnek hesaplar doğrulandı. 40 Edge ve 43 API testi yeniden geçti. Status WORKING, Revision commit bekliyor.
