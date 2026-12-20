# Hemid · Yerel ürün kontrolleri

Run: Beyza-R9-01
Revision: 5b6a00b + yerel değişiklikler (commit edilmedi, 19.12.2026 20:30 +03)
Inventory: work/Hemid/INVENTORY.md
Open required: 1

> 19.12.2026 21:45 +03 · Kullanıcı talebiyle eski arayüz kaldırıldı (yedek: legacy/ui-v1, işlev listesi: UI_FUNKSIONALLIQ.md). Aşağıdaki PASS sonuçları eski arayüz (UI v1) ve aynı API için geçerlidir. Arayüze bağlı satırlar yeni arayüzde yeniden doğrulanmalı; bu yüzden Open required 1. API testleri (tests/*.py) güncel ağaçta geçiyor.

Adayın gerçek sürümünü DELIVERY.md ile eşleştir. Inventory alanına kendi ekran ve kontrol envanterinin sabit yolunu yaz. Sonuçlar NOT RUN, FAIL veya PASS olabilir. Her denemede gerçek sonucu ve kanıtı gir. Open required alanına keşfettiğin çözülmemiş zorunlu eksik sayısını yaz. Kayıtların hepsi kanıtlandıysa ve açık zorunlu iş sıfırsa yerel kontrol kapanır. Bu kayıtlar QA kabulü vermez.

| ID | Alan | Durum | Gözlenen sonuç | Kanıt yolu veya test adı |
|---|---|---|---|---|
| AT37 | Ayarlar girişi | PASS | Misafir doğrudan ayarlardan girişe yönlendirildi. Üyelik ve yenileme sonrası panel, kurs ve sohbetten mobil klavyeyle ayarlara girip aynı rotaya dönüldü. | mobile keyboard opens settings |
| AT38 | Ayar kalıcılığı | PASS | Ad, hedef, düzey ve süre bir sürüm değişikliğiyle saklandı. Yeniden giriş ve panel önerisi doğrulandı. İkinci üyenin tercihleri ayrı kaldı. | course, test_profile_persists_for_only_its_owner |
| AT39 | Form doğrulama | PASS | Boşluklu ad kaydedilmedi; alan aria-invalid ile işaretlendi, alan altı hata ve odak ada geldi, seçili hedef korundu. Düzeltince tek PATCH. Süre yalnız sunucunun kabul ettiği seçenekleri sunar. | acceptance.spec.ts › AT39, test_profile_persists_for_only_its_owner |
| AT40 | Vazgeçme | PASS | Kirli formda kal, vazgeç ve güvenli ayrıl yolları Edge üzerinde çalıştı. | settings conflicts |
| AT41 | Kayıt kaybı | PASS | Oturum/profil yüklemesi kesilince yeniden yükleme çalıştı. PATCH sunucuda işlendi, yanıt kaybından sonra taslak korundu ve aynı ayarlar uzlaştırıldı. | profile read failure |
| AT42 | İki sekme | PASS | İkinci sekmenin eski sürümü 409 aldı. Taslak incelemesinden vazgeçince ilk sekmenin kaydı geri geldi. | settings conflicts |
| AT43 | Hedefi sıfırlama | PASS | Sıfırlama önce iptal edildi (K03 kaldı), sonra onay + Kaydet ile genel başlangıç döndü. K01 tamamlaması ve sohbet korundu. | acceptance.spec.ts › AT43 |
| AT44 | Hareket tercihi | PASS | Sistem azaltmada durağan PNG, durdur düğmesi yok, balon animasyonu none. Üye tercihi yenilemede kaldı; ikinci üye etkilenmedi; kapatınca sistem ayarına döndü. | acceptance.spec.ts › AT44 |
| AT45 | Hesap erişimi | PASS | Şifre değişiminde diğer oturum sonlandı. Kurtarma kodu bir kez çalıştı ve yeni şifreyle giriş doğrulandı. | test_password_change_preserves_only_current_session, test_recovery |
| AT46 | Yardım ve gizlilik | PASS | Yardım sayfasındaki panel, sohbet, katalog ve çevrimdışı bağlantıları gerçek ekranları açtı. Sahte destek eylemi yok. | acceptance.spec.ts › AT46 |
| AT47 | Sohbeti silme | PASS | İki sohbetten silme önce iptal edildi, sonra biri silindi. Yenilemede geri gelmedi, diğeri açılıyor, silinen adres güvenli hata veriyor. | acceptance.spec.ts › AT47 |
| AT48 | Silme hatası ve yarış | PASS | 500 dönen silmede kayıt kaldı ve hata gösterildi. Bekletilen AI yanıtı silmeden sonra döndü, sohbet geri gelmedi. | acceptance.spec.ts › AT48, test_chat |
| AT49 | Oturum değişimi | PASS | Bir sekmede çıkış, kirli Ayarlar sekmesini de ana sayfaya taşıdı; yeni hesapta eski taslak ve kapsül metni yok. Süresi dolan oturum tek giriş yönlendirmesi yaptı. GAP-004 düzeltildi. | acceptance.spec.ts › AT49 |
| AT50 | Kayıp sayfa | PASS | Bilinmeyen rota, başka üyenin sohbeti, kaldırılmış kurs ve kaynak güvenli hata ve Ana sayfa ile döndü; teknik ayrıntı yok. | acceptance.spec.ts › AT50, flows.spec.ts › unknown route |
| AT51 | Bağlantı yok | PASS | Ağ kesikken sohbet ve kurs tamamlaması kaydedildi görünmedi, taslak kaldı. Ağ dönünce tek kayıt oluştu. | acceptance.spec.ts › AT51 |
| AT52 | Yanıt kaybı | PASS | Sunucu işledikten sonra yanıtı düşürülen mesaj, kurs tamamlaması ve ipucu tekrar denemede tek kayıt verdi. | acceptance.spec.ts › AT52, test_progress_and_help |
| AT53 | Gecikme ve sıra | PASS | Gecikmeli yanıtta çift tıklama ve Enter tek istek gönderdi. Bekleyen yanıt sırasında bölüm değişti, geç yanıt yeni ekrana eklenmedi. | acceptance.spec.ts › AT53 |
| AT54 | Kota ve uzun mesaj | PASS | 429 ve 413 yanıtlarında açıklayıcı metin, süre, düzenlenebilir girdi ve elle Tekrar dene var; otomatik tekrar isteği yok. Girdi 2000 karakter. | acceptance.spec.ts › AT54 |
| AT55 | Kısmi kesinti | PASS | Öneri 503, bozuk, null ve bağlantı hatasında bileşen düzeyinde Tekrar dene ve katalog bağlantısı; boş sonuç hatadan ayrı metin gösterdi. GAP-007. | acceptance.spec.ts › AT55 |
| AT56 | Boş ve tamamlanmış durum | PASS | Yeni üyede geçmişsiz sohbet, açık istek yok, boş gelen kutusu ve üç kurs bitince “Tüm kursları tamamladın.” her biri sonraki eylemle göründü. | acceptance.spec.ts › AT56 |
| AT57 | Görünüm bozulması | PASS | Maskot dosyaları yüklenmeyince metin yedeği ve balon kaldı. 60 karakterlik ad 360 px ekranda taşma yapmadı; kısa ekranda mesaj alanı görünür. | acceptance.spec.ts › AT57 |
| AT58 | Beklenmeyen hata | PASS | localStorage erişilemezken tanıtım ve üyelik çalıştı. Null alanlı kurs yanıtı beyaz sayfa yerine bölüm hatası verdi, Tekrar dene ile düzeldi. | acceptance.spec.ts › AT58 |
| AT59 | Tüm etkileşimler | PASS | 18 üye rotası 3 genişlikte; menü, Ayarlar, sohbet, kurs, plan, dil, okuyucu, gelen kutusu kontrolleri; stüdyoda Makale yükleme, inceleme kuyruğunda Onayla istemi ve sınav itirazı uçtan uca geçti. | flows/acceptance/modules.spec.ts, partials.spec.ts › AT59 |
| AT60 | Eksiklerin son taraması | PASS | Aynı yerel sürümde tüm takım tekrar koştu: 40/40 tarayıcı testi (yeni ve dönen sentetik üyeler), 43 API testi, canlı sağlayıcı testi; Docker konteynerine karşı 24/24 tarayıcı testi. Son taramada AT51 test seçicisi düzeltildi, ürün kusuru çıkmadı. | playwright 40 passed, pytest 43 passed, test_providers.py::test_live, BEYZA_URL=127.0.0.1:8000 24 passed |
| AT61 | İki giriş ve arama | PASS | Misafir Kaynaklar sekmesinde boş arama ve Filtreleri temizle, Düzey filtresi, kart seçimi; kayıttan sonra aynı kaynak açıldı. Kaldırılmış kaynak kataloğa yönlendirdi. Açık katalog özel içerik taşımaz. | modules.spec.ts › AT61, test_at61_public_catalog_has_no_private_lesson_content |
| AT62 | Üç sohbet bölümü | PASS | Üç bölüm arasında geçişte destek metni başka bölüme taşınmadı; izinsiz destek turu yerel yanıt aldı ve geçmişe yazılmadı. Misafirin ilk mesajı bir kez teslim edildi. GAP-005 düzeltildi. | modules.spec.ts › AT62, flows.spec.ts › chat, test_chat |
| AT63 | Farklı düzeylerde ölçme | PASS | Dört düzeyde farklı görevler. İki “Bilmiyorum”, çelişkili ve yardımlı yanıtlar ve erken bitirme kesin düzey atamadı. | modules.spec.ts › AT63 |
| AT64 | Tercih ve yol haritası | PASS | Plan adımı ertele, tamamla, geri al, kaldır ve kaydet yenilemede kaldı. Reddedilen konu önerilerden çıktı, gizlenen kaynaklı adım işaretlendi ve değiştirildi. Gizli konu ve kapalı video sunucuda reddedildi. | modules.spec.ts › AT64, test_at64_hidden_topic_and_disallowed_video_cannot_enter_plan |
| AT65 | Kaynakla soru cevap | PASS | Makale, kitap, ders notu, test sorusu ve video metni türlerinin her biri kendi uzak bölümüne atıf verdi; kaynak kaldırılınca atıf ve sözcük geçersizleşti, kanıtsız atıf engellendi. Canlı sağlayıcı (openai, anthropic) atıflı yanıt verdi. | test_at65_each_text_kind_cites_a_far_section, test_at65_question_and_video_text_sources_cite_their_own_text, test_at65_removed_source_invalidates_citations_and_words, test_providers.py::test_live |
| AT66 | Metin seçimi ve OCR | PASS | Çift tıklama, klavye ve dokunmatik seçim soruyu doldurdu; dil değişince sayfa konumu kaldı; OCR yerelde ve Docker konteynerinde sentetik görüntüyü okudu. | modules.spec.ts › AT66, partials.spec.ts › AT66, test_scan |
| AT67 | Dil dersleri ve sınavlar | PASS | Arapça RTL, eşleştirme, ayrı dil çifti ilerlemesi, ünite sınavı, çift eklemenin tek kayıt vermesi ve Türkçe hedef dil (İngilizce açıklama) arayüzde geçti. | modules.spec.ts › AT67, partials.spec.ts › AT67, test_plan_languages |
| AT68 | Yükleme ve içerik yönetimi | PASS | Uyumsuz dosya 422, bozuk görüntü işi hata verdi ve silindi, metin dosyası okundu. Haksız gönderim reddedildi, düzeltme istendi, aynı taslak düzeltilip yayımlandı. Yazar ve öğrenci kendini onaylayamadı; geri çekmede erişim kapandı. | test_at68_uploads_reject_wrong_types_and_authors_cannot_self_approve, test_resources |
| AT70 | Deneme oluşturma | PASS | LGS, TYT ve AYT denemeleri ayrı oluştu; bağımsız çözümle uyuşmayan, mevcut soruyu kopyalayan ve belirsiz seçenekli AI soruları reddedildi; havuz yetersizliği 422. Üretim kuralları model yerine geçen sabit yanıtla denendi; canlı sağlayıcı bağlantısı ayrıca geçti. | test_at70_generated_questions_need_independent_agreement, test_at70_tyt_ayt_and_duplicate_questions, test_providers.py::test_live |
| AT71 | Sınavda kesinti | PASS | Arayüzde ağ kesilince yanıt kaydedilmiş gösterilmedi, uyarı ve kontrol düğmesi çıktı; bağlantı gelince verilen yanıt sayfa yenilemesinden sonra korundu, teslim tek kez puanlandı; süre sunucuda dolunca tekrar teslim puanı çoğaltmadı. | partials.spec.ts › AT71 AT72, test_exam |
| AT72 | Sonuç, itiraz ve tekrar | PASS | Teslimden önce çözüm gizli, sonra gerekçe; boş/yanlış ayrımı; itirazla tek yeniden değerlendirme; arayüzde Yeni deneme yolu açıldı. | partials.spec.ts › AT71 AT72, test_exam, test_at72_result_breaks_down_wrong_and_blank_and_hides_answers_before_submit |
| AT73 | Farklı kurumlar ve mentorluk | PASS | İki örnek kurumdan mentorlar listelendi, öğrenci iki kurumun kanalına katılıp bağlantıları karşılaştırdı ve istek gönderdi; eğitmen rolü süresi bitince stüdyo yetkisi ve kanal kalktı. | test_at73_two_institutions_mentoring_and_expired_roles, test_offers |
| AT74 | Kanal ve moderasyon | PASS | Katılmadan soru engellendi; telefon, sosyal ağ ve adres içeren gönderiler reddedildi. İnceleme, eğitimci yanıtı, kapanan üst ileti ve yanıtının gizlenmesi, şikâyet ve engelleme doğrulandı. | test_at74_channel_moderation_blocking_and_hidden_parents, test_support_moderation |
| AT75 | Öğrenci iletişim talebi | PASS | Yinelenen talep tek kayıt; iptalden sonra onay 409, tek geçerli sonuç. Yetişkinde kabulden sonra yalnız onaylı alan açıldı. | test_at75_contact_request_settles_to_one_valid_result, test_offers |
| AT76 | Davet ve otomatik karşılama | PASS | Ayrılıp yeniden katılmak karşılama davetini çoğaltmadı. Reddedilen davet doğrudan davetle yenilenmedi. | test_at76_rejoining_does_not_duplicate_welcome_and_rejected_offers_stay_closed |
| AT77 | Çocuk ve belirsiz yaş | PASS | Yaşı belirsiz ve çocuk hesaplarında üç teklif türünde kabulden önce ve sonra kişisel kart açılmadı. Geri çekme, ayrılma veya rol bitişinde erişim kapandı. | test_offers |
| AT78 | Gelen kutusu | PASS | Sayaç, okundu, başka hesabın verisi, eğitmen yetkisi bitince geçersiz kart; sessize alınan ve engellenen kanal davet üretmedi. | test_at78_inbox_counts_read_state_and_teacher_loss, test_at78_muted_and_blocked_channels_stop_invitations, test_separate_inbox_read_state |
| AT79 | Sosyal destek ve uzman | PASS | Uygun uzman yokken talep oluşmadı ve arayüz kurum yolunu gösterdi. İzinsiz ve iletişim bilgili talep reddedildi; yanıt ve iptal işlendi; hassas metin panele düşmedi. | test_at79_no_available_expert_creates_no_request_and_sensitive_text_stays_private, modules.spec.ts › AT80 |
| AT80 | Kariyer ve acil durum | PASS | Kariyerde iki farklı alternatif. Model hatalıyken acil yardım kartı 112 ile açıldı, geçmişe yazılmadı, gönderildi iddiası yok. | modules.spec.ts › AT80, test_at80_emergency_card_works_without_a_model |
| AT81 | Düşük veri ve çevrimdışı paket | PASS | İzinli paket hazırlandı, yeni sekmede ağsız açıldı, video ve yalnız izleme kaynağı girmedi; alan yetersiz ve süresi geçmiş paket arayüzde ayrı mesajla gösterildi. | flows.spec.ts › offline package, partials.spec.ts › AT81, test_at81_at82_packages_exclude_watch_only_and_sync_once |
| AT82 | Eşitleme ve ortak cihaz | PASS | Aynı etkinlik iki kez eşitlendi, tek kayıt. Çıkış paketi sildi, ikinci hesap paketi göremedi, çıkıştan sonra eşitleme 401. | modules.spec.ts › AT82, test_at81_at82_packages_exclude_watch_only_and_sync_once |
| AT83 | İçerik koruma ve filigran | PASS | Yalnız izleme kaynağı dosya ve paket vermedi. PDF’in her sayfasında Beyza bandı ve kopya kodu var; yazı tipi yoksa 503 ve çıplak çıktı yok. | test_resources, test_at83_export_refuses_without_watermark_font |
| AT84 | Yeni modüllerin bütünlüğü | PASS | 12 modül grubunun tüm satırları aynı yerel sürümde PASS; tarayıcı, API ve konteyner koşuları birlikte geçti. | AT59–AT83 satırları |

## Ek bulgular

Her yeni bulgu için ayrı satır ekle. Bir kusur çözüldüğünde onu silme, kanıtı ve sonucu yaz. Zorunlu durumlar OPEN veya FIXED, yeni kapsam fikirleri LATER. Hiç ek kusur bulmadıysan gerçekten hangi yolları taradığını Inventory içinde göster. `FIXED` satırı için yeniden deneme kanıtı gerekir.

| Kimlik | Ekran ve koşul | Ürün davranışı veya düzeltme | Durum | Tekrar kanıtı |
|---|---|---|---|---|

Kimlik biçimi GAP-001, GAP-002. Uygulama iyileştirmesini yalnız bitmiş adayda işaretle. Her sürüm değişiminde etkilenen satırları yeniden çalıştır.
19.12.2026 · Hemid kararıyla canlı ders (UI17 ve AT69) kapsam dışı. Kabul edilmiş sonuç değildir.
| GAP-001 | Sunucu HTTP başlığı | Canlı ders çıkarılınca CSP sonundaki boşluk HTTP yanıtını engelledi. Boşluk temizlendi. | FIXED | landing |
| GAP-002 | Üyelik sonrası rota | Panelin yönlendirme yarışı. Tek dönüş kullan. | FIXED | course, chat |
| GAP-003 | 360 ekran | Kalem logoyu örtüyor, başlık sözcükleri birleşiyor. | FIXED | landing |
| GAP-004 | Başka sekmede veya menüden çıkış | Çıkış önce oturumu boşaltıyor, yönlendirme gecikince üye rotası girişe ve eski hedefe dönüyordu. Çıkış artık doğrudan ana sayfaya gider, bekleyen hedef kaydedilmez. | FIXED | acceptance.spec.ts › AT49 |
| GAP-005 | Misafirken /chat?mode=SUPPORT veya LEVEL | Giriş dönüşünde sorgu dizesi düşüyor, kullanıcı yanlış bölüme dönüyordu. Dönüş adresi sorgu ve konumu korur. | FIXED | modules.spec.ts › AT62, AT63, AT80 |
| GAP-006 | Ayarlar · geçersiz ad | Hata yalnız genel uyarıdaydı, alan işaretlenmiyordu. aria-invalid, alan altı hata ve odak eklendi. | FIXED | acceptance.spec.ts › AT39 |
| GAP-007 | Panel · bozuk veya null öneri yanıtı | Bozuk yanıt bileşeni çökertebiliyordu. Yanıt doğrulanır, bileşen düzeyinde Tekrar dene gösterilir. | FIXED | acceptance.spec.ts › AT55 |

Kurs okuyucu · Edge 1344 ve 390 px, altı sunum dersi, medya yükleme, ses oynatma, uygulamaya geçiş, PDF indirme ve kataloğa dönüş geçti. tests/test_lesson.py kişisel ilerleme, yetki ve hesap ayrımını doğruladı.

Ayarlar · tests/test_settings.py, tests/test_school.py ve tests/settings.spec.ts. 68 sunucu testi geçti, 1 atlandı. Edge 3 senaryo geçti. 390 px ve %150 büyütmede taşma, tercih kalıcılığı, odak, PIN, erişim ve parola değerinin seslendirilmemesi kontrol edildi. Okuyucu testi sentetik ses arayüzüyle yapıldı. Ayrı Edge denemesinde yerel ses oynatma tamamlandı, TR/AZ yerel sesi bulunmadı.

Dersler ve topluluk · Yerel Hemid kontrolü
- Edge, sentetik kart yanıtı. Kart ve iskelet 1280 px ekranda 553 × 382, 390 px ekranda 302 × 382. Karttan quize bağlam ve destek kaynakları tests/test_deck_support.py ile kontrol edildi. Dış model çağrısı yapılmadı.
- 1344 × 756 açık ve dar ders görünümü için lesson-check-*.png. Video ve ses oynatma, duraklatma, ders geçişi ve 390 px taşma kontrol edildi. Ders medyası yerel örneklerden, referansla birebir görsel eşitlik doğrulanmadı.
- Geçici veritabanı, Edge. Keşif, üyelik, mentorluk talebi ve kabul, soru ve yanıt denetimi, rehberlik, davet kapatma, ders inceleme ve yayın akışı geçti. community-mentors.png ve community-mobile.png. Mobil içerik genişliği 334/334 px.
- tests/test_community_flow.py ve tests/test_modules.py dahil dış sağlayıcı dosyası hariç 92 yerel test geçti. Üretim derlemesi geçti, yerel Docker healthy. Ortak kabul yapılmadı.
- BLOCKED · Kalıcı yerel ortamda yetkili inceleyici ve rehberlik uzmanı yok. Bu rollere bağlı yayın ve insan yanıtı yalnız izole sentetik hesaplarla doğrulandı. Mevcut hesaplara yetki verilmedi.

Glossy görünüm · DEMO_UI ve DEMO_VISUALS temelinde src/gloss.css yüklendi. Edge, sentetik yanıtlarla 1280 ve 390 px genişlikte stil açık/kapalı karşılaştırmasında ana panel, arama, kredi ve mod düğmelerinin ölçüleri aynı. Kart çevirme, quiz geçişi, bildirim penceresi ve kart yükleme boyutları kontrol edildi (gloss-*.png). 1344 ve 390 px ders gezinmesi, panel açma/kapama ve ses/video oynatma geçti. Docker derlemesi başarılı, yerel servis healthy. Tüm ekran durumlarının görsel eşitliği ölçülmedi.

Glossy sonrası yerel smoke testi · Docker /health ve /ready 200. Ana sayfa, giriş, kayıt 1366 ve 390 px genişlikte taşmadı. npm run build geçti (541 kB JS uyarısı). test_providers.py hariç 92 pytest geçti (Starlette uyumluluk uyarısı), 3 Playwright ayar senaryosu geçti. Edge sentetik kart, quiz, bildirim, üç ders biçimi, ses/video oynatma, izole kanalda üyelik, mentorluk, denetim, rehberlik ve ders yayını geçti. Canlı AI çağrısı yapılmadı.

## Rol senaryoları ve canlı yanıt kontrolü · 20 Aralık 2026

Yerel Docker, örnek okul ve ayrı geçici veritabanları kullanıldı. Ortak kabul veya üretim onayı değildir. Kullanıcı verisi ve erişim bilgisi bu kayda alınmadı.

### Gösterim için hazır durum

Altı aile oluşturuldu. Aynı sıra numaralı örnek öğrenci ve ebeveyn eşleştirildi. Her aile için üç sonuç bildirimi, bir teslim edilmiş ve yayımlanmamış quiz, bir açık ödev, bir özel öğretmen gözlemi ve on yeni ders içi kayıt var. Toplam 96 ders içi kaydın 36'sı önceden vardı. Altı kanalda her biri inceleme bekleyen bir soru, üç mentorluk talebi, üç davet, altı ders saati ve altı kaynak işareti eklendi. Eski kayıtlar değiştirilmedi. Okul görevleri matematik öğretmeninin (03) panelindedir.

| Aile | 7 Aralık sınavı | 11 Aralık quiz | 17 Aralık sınavı | Genel ortalama | Gelmedi | Gözlem konusu |
|---|---:|---:|---:|---:|---:|---|
| 01 | 92 | 72 | 52 | 69,2 | 3 | Sınav öncesi sessiz başlangıç |
| 02 | 48 | 65 | 85 | 70,9 | 1 | Eşli çalışma |
| 03 | 76 | 75 | 77 | 62,6 | 2 | Grup katılımı |
| 04 | 90 | 55 | 84 | 68,6 | 1 | Görsel problem çözme |
| 05 | 55 | 60 | 65 | 64,2 | 1 | Kısa tekrarlar |
| 06 | 85 | 68 | 49 | 63,0 | 5 | Kaçırılan dersler |

Gelmedi sayısı ders kaydı sayısıdır. Gün sayısı olarak yorumlanmamalı. Öğrenci ve ebeveyn için Okul takibi ekranında 17 Aralık seçildiğinde kalem işareti özgün soruyu açar. 18 Aralıkta ödev, taslak quiz ve yalnız öğretmene açık günlük kaydı bulunur. 19 Aralıkta ders içi kayıtlar vardır. 01 numaralı ailede takvimden devamsızlık ve özgün metin Edge üzerinde açıldı.

### Beklenen ve gözlenen davranış

| Deneme | Sonuç ve kanıt |
|---|---|
| Hesap ve erişim | Docker üzerinde 6 öğrenci, 6 öğretmen ve 6 ebeveyn girişi başarılı. Ebeveyn başına yalnız bir öğrenci. Başka aileye ait 30 kayıt ve 30 analiz isteği 403 döndürdü. |
| Öğretmen onayı | Ayrı veritabanında taslak puan ve yorum gizli kaldı. Onay bildirim oluşturdu. Öğrenci özeti açıldı. Ebeveyn öğrenciye özel özeti açamadı. Kalıcı örneklerde 6 taslak korunuyor. |
| Öğretmen günlüğü | Ek gözlem ebeveyne bildirilmedi, öğrencinin ve ebeveynin kayıtlarına girmedi. Altı ailenin analiz metinleri ek gözlem sonrası aynı kaldı. |
| Sadeleştirme | Üç matematik sorusunda sayılar ve işlem işaretleri korundu. Tırnak içindeki metin korundu. Tanınmayan ağır sözcükler değişmedi. Lise için 22 kelimeden kısa sorular aynen dönüyor. |
| Ebeveyn analizi | Yalnız günlük puan ortalamaları, doğrusal eğilim ve katılım sayıları. Psikolojik değerlendirme veya kişiye göre destek önerisi yok. Aile 01 için sınavlar düşerken tüm dersler dahil eğilim +1,22 puan/gün. |
| Paylaşım kapsamı | Yalnız analiz seçiliyken not kayıtları boş döndü fakat tek not bulunan örnekte analiz 45,0/100 verdi. Böylece tek puan anlaşılabiliyor. İzinlerin kapsamı ayrıştırılmalı. |
| Acil destek | Dış AI kapalıyken iki Türkçe ifade acil kartı açtı. Azerbaycanca ve İngilizce birer karşılık aynı kartı açmadı. Yerel dil kapsamı eksik. |
| Rehberlik | İzole ortamda sınav kaygısı, uyum ve motivasyon taleplerine örnek uzman yanıt verdi. Öğretmen ve inceleyici özel talepleri göremedi. Rıza, çakışan randevu, iptal ve onay denendi. |
| Topluluk | İzole ortamda öğrenci katıldı, mentorluk kabul edildi. Soru ve öğretmen yanıtı ayrı ayrı denetlenip görünür oldu. İtiraz, engelleme, davet kapatma ve yayın kontrolleri geçti. Kalıcı Docker'da inceleyici ve uzman yok. Öğretmenler onay bekleyen soruları göremiyor. |
| Diğer kapsam | Yerel testlerde krediler ve iade, günlük hediye, kaynak izinleri ve adres temizliği, ders ilerlemesi ve PDF, deneme ve itiraz, dil, PIN, hesap, odak ve okuyucu davranışı geçti. Kalemde geçersiz seçim reddedildi, kayıtlı kelimeler ayrıldı. Ses için izinsiz istekler reddedildi. |

### İzinli sekiz gerçek model isteği

Geçici örnek hesap kullanıldı. Üç destek isteği Türkçe, biri Azerbaycancaydı. Sınav kaygısında kısa bir adım, yalnızlıkta rehber öğretmenle görüşme önerildi. Düşen üç puana bakılarak tanı konmadı. Azerbaycanca motivasyon sorusuna aynı dilde kısa bir tekrar adımı verildi. Ödevde denklemin sonucu verilmeden ilk işlem anlatıldı. Üç İngilizce kelimeye doğru Türkçe kartlar üretildi. Mod değişince aynı kavramlarla yapılandırılmış quiz döndü. Kitap probleminde çıkarma önerildi ve kaynak sayfa 2 ile 3 doğru gösterildi. Sekiz yanıt tamamlandı, geçici uygulama bakiyesinden 55 kredi işlendi. Canlı test yalnız metin endpoint'ini kapsadı. Quiz sonuç yorumu yerel kurallarla üretiliyor.

### Sınırlar

94 yerel pytest testi geçti (test_providers.py hariç). Üç Edge ayar senaryosu ve izole topluluk akışı geçti. Gerçek mikrofon, Live, GPT sesli okuma, kalem çeviri kalitesi, canlı web araması ve ikinci servis doğrulanmadı. Sentetik ders notları öğretmen ölçme rubriğinin doğruluğunu kanıtlamaz. Gerçek öğrenci için notlardan ruh sağlığı tanısı çıkarmak ve özel öğretmen günlüğünü otomatik paylaşmak uygun bir kabul ölçütü değildir. Paylaşılabilir, gözlenebilir öğrenme ihtiyaçları ayrı izinle ele alınmalıdır.

## Rol düzeltmeleri ve kanal arayüzü · 20 Aralık

- Yerel Docker sağlıklı. 97 pytest geçti (test_providers.py hariç). Build geçti. Edge masaüstü ve 390 px kanal üyeliği, inceleme, yanıt, tepki ve sabitleme senaryoları geçti. Aramada iki matematik sonucu ve ders açma doğrulandı. Görsel kayıtlar room-before-join.png, room-full.png, room-mobile.png ve search-results.png.
- Altı örnek veli tekrar doğrulandı. 60 çapraz istek engellendi. İlk ailede sınav eğilimi 92 → 52 ve günlük −4,00 puan. Analiz izni tek başına puan veya yoklama göstermiyor. Dört sentetik gözlem eklendi. Özel günlük metni aktarılmadı. Yalnız seçili gözlem kategorileri 30 günlük pencereye giriyor. Yerel acil yönlendirme dört dilde örneklerle geçti.
- İzinli altı dış metin isteğinin beşi kullanıldı. İki okuma önerisi ve quiz analizi başarılı. Veli önerisinde ilk çağrı yerel yanıta döndü, üç ayrı alanla ikinci çağrı başarılı. Otomatik metin denetimi öğretmen onayını tamamlar. Klinik değerlendirme yapılmaz.
- Kalıcı örnek okulda 90 günlük kısıtlı örnek inceleyici ve rehber açıldı. Altı örnek soru, altı sabit ders duyurusu ve bir öğretmen yanıtı denetlendi. Önizlemede yalnız onaylı öğretmen duyuruları var. Yeni iletiler beş saniyede bir yenileniyor. Gerçek kurum uzmanı doğrulaması ve ortak kabul kapsam dışı kaldı.

Təqvim yoxlaması · 20 Dekabr
- `src/school.tsx` tarix input-u çıxarıb birbaşa gün kartı seçimi, seçili gün göstəricisi, ay naviqasiyası və qeyd sayını əlavə edir.
- `src/style.css` təqvim paneli, seçili gün, hover, dark theme və mobil grid üslubları ilə yeniləndi.
- Build: `npm.cmd run build` keçdi.
