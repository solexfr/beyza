# Hemid · Yerel ürün kontrolleri

Run: Beyza-R9-01
Revision: NONE
Inventory: work/Hemid/INVENTORY.md
Open required: UNKNOWN

Adayın gerçek sürümünü DELIVERY.md ile eşleştir. Inventory alanına kendi ekran ve kontrol envanterinin sabit yolunu yaz. Sonuçlar NOT RUN, FAIL veya PASS olabilir. Her denemede gerçek sonucu ve kanıtı gir. Open required alanına keşfettiğin çözülmemiş zorunlu eksik sayısını yaz. Kayıtların hepsi kanıtlandıysa ve açık zorunlu iş sıfırsa yerel kontrol kapanır. Bu kayıtlar QA kabulü vermez.

| ID | Alan | Durum | Gözlenen sonuç | Kanıt yolu veya test adı |
|---|---|---|---|---|
| AT37 | Ayarlar girişi | PASS | Misafir doğrudan ayarlardan girişe yönlendirildi. Üyelik ve yenileme sonrası panel, kurs ve sohbetten mobil klavyeyle ayarlara girip aynı rotaya dönüldü. | mobile keyboard opens settings |
| AT38 | Ayar kalıcılığı | PASS | Ad, hedef, düzey ve süre bir sürüm değişikliğiyle saklandı. Yeniden giriş ve panel önerisi doğrulandı. İkinci üyenin tercihleri ayrı kaldı. | course, test_profile_persists_for_only_its_owner |
| AT39 | Form doğrulama | NOT RUN | — | — |
| AT40 | Vazgeçme | PASS | Kirli formda kal, vazgeç ve güvenli ayrıl yolları Edge üzerinde çalıştı. | settings conflicts |
| AT41 | Kayıt kaybı | PASS | Oturum/profil yüklemesi kesilince yeniden yükleme çalıştı. PATCH sunucuda işlendi, yanıt kaybından sonra taslak korundu ve aynı ayarlar uzlaştırıldı. | profile read failure |
| AT42 | İki sekme | PASS | İkinci sekmenin eski sürümü 409 aldı. Taslak incelemesinden vazgeçince ilk sekmenin kaydı geri geldi. | settings conflicts |
| AT43 | Hedefi sıfırlama | NOT RUN | — | — |
| AT44 | Hareket tercihi | NOT RUN | — | — |
| AT45 | Hesap erişimi | PASS | Şifre değişiminde diğer oturum sonlandı. Kurtarma kodu bir kez çalıştı ve yeni şifreyle giriş doğrulandı. | test_password_change_preserves_only_current_session, test_recovery |
| AT46 | Yardım ve gizlilik | NOT RUN | — | — |
| AT47 | Sohbeti silme | NOT RUN | — | — |
| AT48 | Silme hatası ve yarış | NOT RUN | — | — |
| AT49 | Oturum değişimi | NOT RUN | — | — |
| AT50 | Kayıp sayfa | NOT RUN | — | — |
| AT51 | Bağlantı yok | NOT RUN | — | — |
| AT52 | Yanıt kaybı | NOT RUN | — | — |
| AT53 | Gecikme ve sıra | NOT RUN | — | — |
| AT54 | Kota ve uzun mesaj | NOT RUN | — | — |
| AT55 | Kısmi kesinti | NOT RUN | — | — |
| AT56 | Boş ve tamamlanmış durum | NOT RUN | — | — |
| AT57 | Görünüm bozulması | NOT RUN | — | — |
| AT58 | Beklenmeyen hata | NOT RUN | — | — |
| AT59 | Tüm etkileşimler | NOT RUN | — | — |
| AT60 | Eksiklerin son taraması | NOT RUN | — | — |
| AT61 | İki giriş ve arama | NOT RUN | — | — |
| AT62 | Üç sohbet bölümü | NOT RUN | — | — |
| AT63 | Farklı düzeylerde ölçme | NOT RUN | — | — |
| AT64 | Tercih ve yol haritası | NOT RUN | — | — |
| AT65 | Kaynakla soru cevap | NOT RUN | — | — |
| AT66 | Metin seçimi ve OCR | NOT RUN | — | — |
| AT67 | Dil dersleri ve sınavlar | NOT RUN | — | — |
| AT68 | Yükleme ve içerik yönetimi | NOT RUN | — | — |
| AT70 | Deneme oluşturma | NOT RUN | — | — |
| AT71 | Sınavda kesinti | NOT RUN | Yanıt yeniden okunabildi. Süre sunucuda dolduğunda tekrar teslim puanı çoğaltmadı. | test_exam |
| AT72 | Sonuç, itiraz ve tekrar | NOT RUN | — | — |
| AT73 | Farklı kurumlar ve mentorluk | NOT RUN | — | — |
| AT74 | Kanal ve moderasyon | NOT RUN | — | — |
| AT75 | Öğrenci iletişim talebi | NOT RUN | — | — |
| AT76 | Davet ve otomatik karşılama | NOT RUN | — | — |
| AT77 | Çocuk ve belirsiz yaş | PASS | Yaşı belirsiz ve çocuk hesaplarında üç teklif türünde kabulden önce ve sonra kişisel kart açılmadı. Geri çekme, ayrılma veya rol bitişinde erişim kapandı. | test_offers |
| AT78 | Gelen kutusu | NOT RUN | — | — |
| AT79 | Sosyal destek ve uzman | NOT RUN | — | — |
| AT80 | Kariyer ve acil durum | NOT RUN | — | — |
| AT81 | Düşük veri ve çevrimdışı paket | NOT RUN | — | — |
| AT82 | Eşitleme ve ortak cihaz | NOT RUN | — | — |
| AT83 | İçerik koruma ve filigran | NOT RUN | — | — |
| AT84 | Yeni modüllerin bütünlüğü | NOT RUN | — | — |

## Ek bulgular

Her yeni bulgu için ayrı satır ekle. Bir kusur çözüldüğünde onu silme, kanıtı ve sonucu yaz. Zorunlu durumlar OPEN veya FIXED, yeni kapsam fikirleri LATER. Hiç ek kusur bulmadıysan gerçekten hangi yolları taradığını Inventory içinde göster. `FIXED` satırı için yeniden deneme kanıtı gerekir.

| Kimlik | Ekran ve koşul | Ürün davranışı veya düzeltme | Durum | Tekrar kanıtı |
|---|---|---|---|---|

Kimlik biçimi GAP-001, GAP-002. Uygulama iyileştirmesini yalnız bitmiş adayda işaretle. Her sürüm değişiminde etkilenen satırları yeniden çalıştır.
19.12.2026 · Hemid kararıyla canlı ders (UI17 ve AT69) kapsam dışı. Kabul edilmiş sonuç değildir.
| GAP-001 | Sunucu HTTP başlığı | Canlı ders çıkarılınca CSP sonundaki boşluk HTTP yanıtını engelledi. Boşluk temizlendi. | FIXED | landing |
| GAP-002 | Üyelik sonrası rota | Panelin yönlendirme yarışı. Tek dönüş kullan. | FIXED | course, chat |
| GAP-003 | 360 ekran | Kalem logoyu örtüyor, başlık sözcükleri birleşiyor. | FIXED | landing |

