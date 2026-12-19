# Beyza · Ekran ve eylem envanteri

Bu satırları gerçek repoda bulduğun yollarla doldur. Her ek rota ve önemli kontrol için satır ekle. Başarı, başarısızlık ve başarısızlıktan dönüşü birlikte doğrula. Boş, çalışmayan veya unutulmuş parçayı PRODUCT_CHECKS.md içinde GAP olarak izle. Her satır için gerçek kanıt kaydet. Şablon kanıt sayılmaz.

| Kimlik | Alan | Gerçek yol ve kontroller | Hata ve kurtarma sonucu | Kanıt |
|---|---|---|---|---|
| UI01 | Tanıtım, maskot ve kapsül | / | Kapsül Escape ile kapanır ve taslak korunur | landing |
| UI02 | Kayıt, giriş, kurtarma ve çıkış | /login, /register | Tek kullanımlık kurtarma kodu yenilenir | test_recovery |
| UI03 | Menü, yönlendirme ve geri dönüş | /courses/K02 → /register → /courses/K02 | Kayıt sonrasında seçim korunur | course |
| UI04 | Panel ve kişiselleştirme | /dashboard | Profil hedefi güncellenince ilk öneri değişir | test_auth |
| UI05 | Ayarlar ve tercihler | /settings | Eski sürüm için karşılaştırma, taslağı koruma ve vazgeçme | settings conflicts |
| UI06 | Tam sohbet, geçmiş ve silme | /chat/:id | Silme iptali ve tekrar denemede tek mesaj | chat |
| UI07 | Kurs ve ilerleme | /courses/:id | Yinelenen tamamlamadan sonra tek ilerleme | test_progress_and_help |
| UI08 | Yardım isteği ve ipucu | /courses/:id · yardım | Kapalı isteğe ek ipucu reddedilir | test_progress_and_help |
| UI09 | Yardım, hesap ve gizlilik bilgisi | /settings/help | Kaydedilmemiş düzenlemeden güvenli çıkış | settings conflicts |
| UI10 | Yüklenme, boş, erişim ve hata ekranları | /login, /api/me/profile | Çıkış sonrası özel profil için 401 | test_auth |
| UI11 | Keşif ve kaynaklar | /resources | Kaldırılan kaynağa sunucu erişimi kapanır | test_resources |
| UI12 | Üç sohbet ve ölçüm | /chat?mode=LEVEL, SUPPORT, STUDY | Geçici destek görüşmesi kalıcı geçmiş oluşturmaz | test_chat |
| UI13 | Öğrenme yolu | /plan | Eski sürüm güncel planı değiştiremez | test_plan_languages |
| UI14 | Okuyucu ve OCR | /resources/:id | Sentetik taranmış sayfada metin tanındı | test_scan |
| UI15 | Dil çalışması | /languages | Ayrı dil çiftinin sözcükleri sıfırlamadan etkilenmez | test_plan_languages |
| UI16 | Stüdyo ve inceleme | /studio | Yazar kendi gönderisini yayımlayamaz | test_resources |
| UI18 | Sınav ve sonuç | /exams | Süre bitişi ve yinelenen teslim tek sonuç üretir | test_exam |
| UI19 | Kanal ve mentorluk | /mentors, /channels/:id | İletişim içeren genel paylaşım reddedilir | test_support_moderation |
| UI20 | Gelen kutusu ve teklifler | /inbox | Talep sahibinin toplu okuması karşı tarafın sayacını etkilemez | test_separate_inbox_read_state |
| UI21 | Destek ve kariyer | /support | İptal sonrası görevli kuyruğunda soru kalmaz | test_support_moderation |
| UI22 | Kesinti ve çıktılar | /offline | İnternetsiz yeni sekmede paket açıldı ve bağlantı dönünce eşitlendi | offline package survives |

Yeni kimlikleri UI23, UI24 şeklinde sürdür. Kişisel veri, erişim anahtarı ve ham sohbet ekleme. Kanıt, yerel test adı veya inceleme yolu olabilir.
H00 · Başlangıçta rota, veri, form ve menü yok. Yeni kontroller uygulandıkça yukarıda işlenecek. Ek riskler: çerez engeli, eski sekmede hesap değişikliği, dosya işleme sırasında yetki kaybı.
19.12.2026 · Hemid kararıyla canlı ders (UI17 ve AT69) kapsam dışı. Kabul edilmiş sonuç değildir.
19.12.2026 · UI01–UI22 kanıtları tests/acceptance.spec.ts, tests/modules.spec.ts ve tests/test_modules.py ile genişletildi. Docker konteyneri (compose.yaml) aynı rotaları http://127.0.0.1:8000 üzerinden sunar.
19.12.2026 20:30 · tests/partials.spec.ts stüdyo yükleme, inceleme kuyruğu, itiraz, dokunmatik seçim, sınav ağ kesintisi ve çevrimdışı paket hata durumlarını ekledi; 40 Edge ve 43 API testi aynı çalışma ağacında geçti.
