# Hemid · R9 bağımsız teslim

Role: Hemid
Run: Beyza-R9-01
Status: WORKING
Revision: NONE
Evidence: NONE

## Kendi kontrol listem

- [ ] Tüm uygulama ve zorunlu kullanıcı yolları tamamlandı
- [x] Tasarım ve varlık eşlemesi ile yerel doğrulama kaydı var
- [ ] Otomatik kontroller, Ayarlar, hata dönüşleri ve PRODUCT_CHECKS.md aynı adayda tamamlandı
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
21:45 +03 · Kullanıcı yeni görev verdi: mevcut arayüzü tamamen kaldır, önce tüm işlevleri .md dosyasına yaz. UI_FUNKSIONALLIQ.md (Azerice, 21 bölüm, rota/düğme/durum/API/rol kontrol listesi) yazıldı. Eski arayüz legacy/ui-v1 (src, index.html, public/offline*, sw.js, tarayıcı testleri) ve .local/ui-v1-backup.zip içine taşındı. src/main.tsx geçici yer tutucu; public/sw.js eski önbellek çalışanını kaldırır; stickers korundu. Backend ve API değişmedi: tsc, vite build ve 43 API testi geçti, Docker yer tutucuyu sunuyor. PRODUCT_CHECKS Open required 1 (arayüz satırları yeni UI'de yeniden doğrulanacak), kutu 1 ve 3 geri alındı.
RESUME: Yeni UI src/ içinde yazılır; UI_FUNKSIONALLIQ.md bölümlerini işaretle, legacy/ui-v1/tests seçicilerini yeni UI'ye uyarlayıp tests/ altına geri al, tüm suite geçince Open required 0.
23:35 +03 · Yeni UI, adım 1: landing page kullanıcının 4 ekran görüntüsünden yeniden yapıldı (src/landing.tsx, icons.tsx, style.css; public/brand robot, foto, favicon). Robot kullanıcının PNG'sinden (şeffaf), foto 3. ekran görüntüsünden kırpıldı. 1280 ve 390 px Edge ekran görüntüsü alındı; arama, Kaydol, Daha fazla öğren, hash bağlantıları denendi, konsol hatası yok. tsc, vite build, 43 API testi geçti; Docker güncellendi. Hazır olmayan rotalar 'yakında' sayfasına gider. UI_FUNKSIONALLIQ.md 22.1.
00:05 +03 · Yeni UI adım 2: giriş ekranı kullanıcının görüntüsüne göre (src/auth.tsx, session.tsx, api.ts); e-posta → şifre iki adımı, kayıt, kurtarma kodu, şifre sıfırlama, koyu tema. Marka kuralı: Beyza yazısında yalnız y ve z kırmızı (görüntüdeki kırmızı e yok sayıldı), Wordmark bileşeniyle her yerde. Başlıkta ikonlu giriş düğmesi kaldırıldı, yerine yan panel düğmesi ve boş panel kabuğu (içerik tasarımı bekleniyor). Edge ile gerçek kayıt, çıkış, yanlış/doğru şifre, tema kalıcılığı, panel aç/kapat denendi; 43 API testi geçti, Docker güncellendi.
00:40 +03 · Yeni UI adım 3: yan panel (src/panel.tsx) kullanıcının görüntüsüne göre, ekranın sağ %35'i. Gerçek sohbet (chat/turns), geçmiş, yeni sohbet, sohbet türü, model ve yanıt düzeyi (sunucuya isteğe bağlı depth alanı eklendi), mikrofonla tr-TR yazma, hata ve tekrar deneme. Giriş yoksa "Beyza'yı kullanmak için giriş yapmanız gerekli". Edge ile misafir, kayıt, gerçek Sonnet yanıtı, yeniden yüklemede geri yükleme, mobil tam genişlik denendi; 43 API testi geçti, Docker güncellendi.
00:55 +03 · Yan panel kullanıcı isteğiyle: misafir mesaj gönderince otomatik /login (taslak korunur, giriş sonrası panel yeniden açılır); panel artık üstte katman değil, sayfa sola %65'e daralır (container query ile düzen). Edge ile 23 kontrol geçti, yatay taşma yok.
01:30 +03 · Sohbet canlı akış: POST /api/chat/stream (NDJSON), Anthropic ve OpenAI SSE akışı, akan JSON'dan answer alanının parça parça çözülmesi, son doğrulama ve kayıt aynı. Arayüzde sözcük sözcük blur + fade girişi, azaltılmış harekette kapalı. Anthropic max_tokens 2000 (uzun yanıtta kesilme vardı). tests/test_stream.py 4 test; Edge ile Sonnet ve GPT gerçek akış: sözcük sayısı kademeli artıyor, bitişte yeniden canlanma yok.
02:45 +03 · Yeni UI adım 4: girişten sonra ana panel (src/dashboard.tsx): oturum açıkken / bu sayfayı açar; sol şerit ikonları yeniden çizildi (tooltip, aktif durum), hesap menüsü, Sohbet Geçmişi (gerçek sohbetler, Bugün/Dün/Son 7 Gün, arama, silme), ortada ortak ChatView, sağda Kaynaklar. Sunucu: server/sources.py (not, dosya, web sayfası, SSRF koruması, web araştırması), sohbette seçili kaynaklar (notes), /me/threads tüm türler. 'Hoş geldiniz' üstündeki Beyza yazısı kullanıcının soru.ai projesindeki animasyondan uyarlandı (src/intro.tsx). Edge ile 24 kontrol: kayıt, not/web/dosya kaynağı, kaynaklı gerçek yanıt, web araştırması, geçmiş, arama, hesap menüsü, mobil. pytest 58 geçti.
03:40 +03 · Kullanıcı istekleri: landing başlığında arama, dil seçici (Beyza yanıt dili, src/prefs.ts), yardım ve açık/koyu tema sağ üstte; koyu tema landing ve ana panelde. Sohbetin sağ üstünde üç yanıt modu düğmesi (Seviye ölçme, Psikolojik/sosyal destek ve kariyer, Eğitim desteği); her modun kendi sistem talimatı server/chat.py MODES, mod sohbetle saklanır (tests/test_modes.py). Şerit, Yeni Sohbet, seçili sohbet, Kaynak ekle, Not oluştur dolu kırmızı. '+' menüsü: Dosya veya fotoğraf ekle (Ctrl+U, src/uploads.ts) ve eğik çizgi komutları. Girişten sonra yan panel yerine ana panel. Edge: modes 17, plus 13, panel 13, stream 9, dash 24 kontrol geçti; pytest 60 geçti.

UI güncellemesi · WORKING. Segoe UI, normal metin ağırlıkları, referans çizimlerine göre şerit ve mod ikonları, şerit ipuçlarının katman sırası, Türkçe kaynak bırakma alanı ve ortak başlık araçları uygulandı. Yerel Docker build ve TypeScript kontrolü geçti. Edge üzerinde sentetik oturumla masaüstü paneli, mod seçimi, ipucu, dil, tema, yardım, katalog ve 360 px başlık denetlendi.

Okul takibi · WORKING. Üç okul rolü, öğrenci tarafından verilen ve kaldırılan erişim, öğretmen görevleri, puanlama, özel günlük, devam takvimi ve ebeveyn için yerel eğilim modeli eklendi. Şerit seçim ve hover stilleri güncellendi. Sentetik hesaplarla tests/test_school.py geçti. Docker build ve sağlık kontrolü geçti.

Aylık yoklama ve ders içi değerlendirme · Öğretmen için 1–10, Derste ve Gelmedi seçenekleri, öğrenci için öğretmen bazında salt okunur görünüm eklendi. Sentetik hesaplarla API kaydetme, düzeltme, silme ve yetki kontrolleri geçti. Edge’de sentetik yanıtlarla iki rolün takvimleri doğrulandı. Docker healthy.

Öğrenci takvimi: üstte günler, sağda sabit ders adları. Öğretmen kayıtları ders bazında ayrıldı. Aynı gün iki dersin kaydı API testinde, yatay kaydırmada sağ sütun Edge üzerinde 390 ve 1280 pikselde doğrulandı. Docker healthy.
Öğrenci takviminde ders adları sol sabit sütuna taşındı. Edge ile 390 ve 1280 px genişlikte yatay kaydırma doğrulandı.
Yerel Docker veritabanına 6 öğretmen, 6 öğrenci ve 2 yazılı, 2 video, 2 sesli ders yüklendi. 12 giriş, 36 bağlantı, ders okuma ve dört medya dosyasının HTTP yanıtları doğrulandı.
Sohbet quiz kartı, toplu soru verisi ve animasyonlu yükleme kartı eklendi. Edge sentetik akışında yükleme, yanıtlama ve yeni istek göndermeden sonraki soruya geçiş doğrulandı. 7 test geçti, canlı sağlayıcı testi atlandı.
Üç AI mod düğmesinin gölgesi ve seçili modun parıltısı kaldırıldı. Üretim derlemesi geçti.
Quiz sonucu · Ayrı Beyza mesajı, yerel seçenek analizi, geçmişten geri yükleme ve tekrar koruması. Edge sentetik akışında bekleme ve tek mesaj doğrulandı. 8 API testi geçti, Docker healthy. Canlı sağlayıcı testi yapılmadı.
Sohbet mod sınırları ve yönlendirme düğmesi eklendi. Edge sentetik yanıtta taslak aktarımı ve mod geçişi geçti. 64 test geçti, canlı sağlayıcı testi atlandı. Docker healthy.
Landing maskotu asistan panelini açar. Edge 1280 ve 390 px tıklama, Escape ve Enter kontrolleri geçti.
Soru sadeleştirme önizlemesi ve özgün metin kalemi, yöntem odaklı ödev yönlendirmesi, sınav/quiz taslak ve onay akışı, bildirim ve sonuç özeti. Ayrı geçici Docker veritabanında Edge ile öğretmen ve öğrenci akışı geçti. 65 test geçti, canlı AI testi atlandı. Yerel Docker healthy.
Kaynaklar web sonuçları: başlık, sonuç sayısı, alan adı ve yayıncı etiketi, Ekle/Eklendi görünümü. Edge 1440 ve 390 px sentetik arama, ekleme ve kapatma denetimi geçti. Docker healthy.

Dersler · Mevcut altı ders için kapaklar, konu, seviye ve format filtreleri, sıralama, arama ve ders okuyucu. Edge 1248 ve 390 px katalog ve yerel medya yükleme kontrolleri sentetik oturumla geçti. Web sonuçlarında iç içe Markdown atıfları temizlendi. 34 kaynak ve uygulama testi geçti.
Bildirimler · Zil altında açılan panel, okuma durumu, zaman, tüm kayıtlar, mentor işlemleri ve sonuç özeti. Edge 1408/390 px sentetik akışlar geçti. 66 otomatik test geçti, 1 atlandı. Docker healthy.

Kurs okuyucu · Video, ses ve yazı için ayrı görünümler, kişisel ilerleme, PDF çalışma notu, ders bağlamında YZ ve not kaydı eklendi. Yerel Docker healthy. 67 test geçti, 1 atlandı. Canlı YZ çağrısı yapılmadı.

Ders içi simgeler · Yön, indirme, tamamlama ve ses kontrolleri ortak SVG çizgisine taşındı. Docker healthy. Edge sentetik oturumla üç formatta 1344 ve 390 px SVG, taşma ve geçiş kontrolleri geçti.

Ders başlığındaki format ve numara etiketi kaldırıldı. Edge sentetik oturumda üç format ve uygulama ekranları kontrol edildi. Okuma ilerlemesi korundu. Docker healthy.

Hesap, erişilebilirlik, ebeveyn kontrolü ve TR/AZ dil seçimi eklendi. Profil menüsü doğrudan hesap ayarlarını açıyor. Önceki PIN’siz bağlantılar ebeveyn onayı bekler. E-posta değişiminde mevcut şifre doğrulanır, dışarı doğrulama postası gönderilmez. Docker healthy.
GPT-Live ses ekranı ve GPT ekran okuyucusu eklendi. Edge ayarlar paketi 3/3 geçti. İlk tıklama seçim, ikinci tıklama etkinleştirme ve parola gizliliği sentetik ses yanıtıyla kontrol edildi. Docker healthy. Gerçek OpenAI sesi ve fiziksel dokunmatik cihaz doğrulanmadı.
Çeviri Kalemi · İlk mesajla dil seçimi, çok satırlı vurgu, takip sorusu ve kişisel kelime kaydı. Edge 1344/390 px ve geçici veritabanında hesap ayrımı sentetik yanıtla kontrol edildi. Docker healthy. Canlı çeviri ve ses doğrulanmadı.

Canlı mod · Gri ve renkli maskot, erişilebilir simge düğmeleri ve üçüncü açılış efekti (1,35–2,80 sn). Docker derlemesi geçti, konteyner healthy. Edge üzerinde gerçek WAV ve sentetik oturumla selamlama sırasında mikrofon kapalı, bitiminde açık doğrulandı. Gerçek sesli görüşme denenmedi.

Eğitim desteği · Konulu çalışma kartları, 3B çevirme, tekrar ve sohbet geçmişi eklendi. Edge 1280 ve 390 px sentetik yanıtta kart genişliği taşmadı, çevirme ve kalanları tekrar kontrolü geçti. Gerçek sağlayıcı denenmedi.
Kredi · Hesaba özel 250 başlangıç, Türkiye gününde bir 20 hediye, 5–20 bağlam maliyeti, bekleyen işlemler için rezervasyon ve mesaj sonu etiketi. Geçici SQLite üzerinde eşzamanlı hediye, bakiye sınırı, hatada iade ve tekrar kontrolü dahil 72 yerel test geçti. Edge sentetik arayüz akışı 250 → 270 → 260, 10 kredi. Docker healthy. Gerçek ücretli dış istek yapılmadı.

Dersler ve topluluk · Yerel Hemid kontrolü
- Edge, sentetik kart yanıtı. Kart ve iskelet 1280 px ekranda 553 × 382, 390 px ekranda 302 × 382. Karttan quize bağlam ve destek kaynakları tests/test_deck_support.py ile kontrol edildi. Dış model çağrısı yapılmadı.
- 1344 × 756 açık ve dar ders görünümü için lesson-check-*.png. Video ve ses oynatma, duraklatma, ders geçişi ve 390 px taşma kontrol edildi. Ders medyası yerel örneklerden, referansla birebir görsel eşitlik doğrulanmadı.
- Geçici veritabanı, Edge. Keşif, üyelik, mentorluk talebi ve kabul, soru ve yanıt denetimi, rehberlik, davet kapatma, ders inceleme ve yayın akışı geçti. community-mentors.png ve community-mobile.png. Mobil içerik genişliği 334/334 px.
- tests/test_community_flow.py ve tests/test_modules.py dahil dış sağlayıcı dosyası hariç 92 yerel test geçti. Üretim derlemesi geçti, yerel Docker healthy. Ortak kabul yapılmadı.
- BLOCKED · Kalıcı yerel ortamda yetkili inceleyici ve rehberlik uzmanı yok. Bu rollere bağlı yayın ve insan yanıtı yalnız izole sentetik hesaplarla doğrulandı. Mevcut hesaplara yetki verilmedi.

Glossy görünüm · DEMO_UI ve DEMO_VISUALS temelinde src/gloss.css yüklendi. Edge, sentetik yanıtlarla 1280 ve 390 px genişlikte stil açık/kapalı karşılaştırmasında ana panel, arama, kredi ve mod düğmelerinin ölçüleri aynı. Kart çevirme, quiz geçişi, bildirim penceresi ve kart yükleme boyutları kontrol edildi (gloss-*.png). 1344 ve 390 px ders gezinmesi, panel açma/kapama ve ses/video oynatma geçti. Docker derlemesi başarılı, yerel servis healthy. Tüm ekran durumlarının görsel eşitliği ölçülmedi.

Glossy sonrası yerel smoke testi · Docker /health ve /ready 200. Ana sayfa, giriş, kayıt 1366 ve 390 px genişlikte taşmadı. npm run build geçti (541 kB JS uyarısı). test_providers.py hariç 92 pytest geçti (Starlette uyumluluk uyarısı), 3 Playwright ayar senaryosu geçti. Edge sentetik kart, quiz, bildirim, üç ders biçimi, ses/video oynatma, izole kanalda üyelik, mentorluk, denetim, rehberlik ve ders yayını geçti. Canlı AI çağrısı yapılmadı.

20 Aralık · Örnek aile ve rol kontrolleri. server/sample_scenarios.py ve tests/test_sample_scenarios.py eklendi. Altı ebeveyn, 18 sonuç ve altı bekleyen kanal sorusu dahil örnekler yüklendi. 94 yerel test, üç Edge ayar testi ve sekiz izinli dış metin isteği tamamlandı. PRODUCT_CHECKS.md son bölümünde riskler ve sınırlar kaydedildi. Yerel inceleyici ve uzman bağımlılığı sürüyor. Otomatik tanı veya rol yükseltme yapılmadı.

## Rol düzeltmeleri ve kanal arayüzü · 20 Aralık

- Yerel Docker sağlıklı. 97 pytest geçti (test_providers.py hariç). Build geçti. Edge masaüstü ve 390 px kanal üyeliği, inceleme, yanıt, tepki ve sabitleme senaryoları geçti. Aramada iki matematik sonucu ve ders açma doğrulandı. Görsel kayıtlar room-before-join.png, room-full.png, room-mobile.png ve search-results.png.
- Altı örnek veli tekrar doğrulandı. 60 çapraz istek engellendi. İlk ailede sınav eğilimi 92 → 52 ve günlük −4,00 puan. Analiz izni tek başına puan veya yoklama göstermiyor. Dört sentetik gözlem eklendi. Özel günlük metni aktarılmadı. Yalnız seçili gözlem kategorileri 30 günlük pencereye giriyor. Yerel acil yönlendirme dört dilde örneklerle geçti.
- İzinli altı dış metin isteğinin beşi kullanıldı. İki okuma önerisi ve quiz analizi başarılı. Veli önerisinde ilk çağrı yerel yanıta döndü, üç ayrı alanla ikinci çağrı başarılı. Otomatik metin denetimi öğretmen onayını tamamlar. Klinik değerlendirme yapılmaz.
- Kalıcı örnek okulda 90 günlük kısıtlı örnek inceleyici ve rehber açıldı. Altı örnek soru, altı sabit ders duyurusu ve bir öğretmen yanıtı denetlendi. Önizlemede yalnız onaylı öğretmen duyuruları var. Yeni iletiler beş saniyede bir yenileniyor. Gerçek kurum uzmanı doğrulaması ve ortak kabul kapsam dışı kaldı.

Təqvim UI · 20 Dekabr
- Müəllim, şagird və valideyn görünüşlərində tarix seçimi artıq date input ilə deyil, ay təqvimindəki kliklənən gün kartları ilə işləyir. Seçilmiş gün qırmızı vurğulanır, qeydi olan günlərdə qeyd sayı görünür və əvvəlki/sonrakı ay düymələri əlavə edildi.
- Okul izləmə ekranından Ebeveyn kontrolü keçidi çıxarıldı. `npm.cmd run build` uğurla tamamlandı.
