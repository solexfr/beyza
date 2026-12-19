# R9 · Yeni modüllerin unutulabilecek parçaları

Aşağıdaki her satır işlevsel teslimdir. Ayar, API, geri alma, veri saklama, yetki, yerelleştirme ve kurtarmayı ekranla birlikte tamamla. İşin sonuna toplu hata ekranı eklemek yeterli olmaz. Hedef son teslimden önce tüm davranışların aynı sürümde kapanmasıdır.

| Grup | Kullanıcının yönetebileceği kontrol | Özellikle bozarak dene | Kurtarma |
|---|---|---|---|
| UI11 · Keşif ve kaynaklar | Düzey, ücretsiz, dil ve tür filtrelerini temizle | Boş arama ve kaldırılmış kaynak | Son seçimi kaybetmeden katalog |
| UI12 · Üç sohbet ve ölçüm | Bölüm, geçmiş izni, ölçümü atla | Kopma ve eski yanıt | İlgili bölümde tek tur |
| UI13 · Öğrenme yolu | Konuyu gizle, geri al, süre ve biçim | Uygun plan yok, silinen adım | Alternatif al veya elle seç |
| UI14 · Okuyucu ve OCR | Yazı ölçeği, açıklama dili, seçimi kapat | OCR düşük güven, izinsiz sayfa | Konumu koru, yetkili metne dön |
| UI15 · Dil çalışması | Hedef dil, açıklama dili, tekrar ve sıfırlama | Boş liste, RTL, yinelenen sözcük | Örnek seç, tekil kayda dön |
| UI16 · Stüdyo ve inceleme | Taslak, haklar, görünürlük ve geri çekme | Kesilen yükleme veya reddedilme | Düzelt ve aynı taslağı sürdür |
| UI17 · Canlı sınıf | Saat dilimi, hatırlatma, iptal | Dolu sınıf, mikrofon izni yok, bağlantı koptu | Sessiz giriş, yeniden katıl veya notlara dön |
| UI18 · Sınav ve sonuç | Süre, tür, soru sayısı, itiraz | Süre bitti, ağ kesildi, çifte teslim | Girişimi sunucudan uzlaştır |
| UI19 · Kanal ve mentorluk | Üyelik, engel, bildirim ve şikâyet | Kanal kapandı, rol askıda | Erişimi kapat, alternatif göster |
| UI20 · Gelen kutusu ve teklifler | İzin alanları, otomatik davet, sessiz ve toplu okuma | Boş kutu, geri çekilmiş davet | Sayacı yenile, geçersiz karta bilgi verme |
| UI21 · Destek ve kariyer | Özel oturumu bitir, paylaşım önizlemesi, talebi iptal et | Uzman yok, gecikme, AI kesintisi | Kurum yolu ve doğrulanmış yardım bilgisi |
| UI22 · Kesinti ve çıktılar | Veri tasarrufu, paket boyutu, kaldır, çıktı türü | Kota, yarım eşitleme, filigran hatası | Paket onarımı, güvenli yeniden deneme |

## Ayarlar, gezinme ve gizlilik

- Öğrenci Ayarlar’ına öğrenme tercihi, reddedilen konu listesi, dil çifti, yazı boyutu, hareket ve veri tasarrufu, yerel paket yönetimi, geçmiş ve gizlilik, duyuru ve davet tercihleri ekle. Kayıt sonrası panel ve açık ekranlar aynı anda güncellensin. Görünmeyen ayar için neden ve düzeltme yolu ver.
- Eğitmen Ayarları’na görünür uzmanlık, kurum, kanal, ders takvimi, otomatik karşılama, paylaşılacak izinli iletişim alanları ve teklifi iptal etme ekle. Uzman hesabında müsaitlik, başvuru kabulü ve kurumsal yönlendirme ayrı. Görünüm seçimi rol yetkisini değiştirmez.
- Mobil ve masaüstünde Kaynaklar, Yolum, Beyza, Dil, Sınav, Mentorlar, Gelen kutusu ve Ayarlar erişilebilir. Stüdyo ve uzman kuyruğu rollere bağlıdır. Kullanıcıyı gereksiz sekmelere boğma. Ana menü, bağlamsal işlemler ve “Diğer” grubu tasarım belgelerine göre düzenlenir.
- Uygulama içi duyuru ile temas daveti ayrı tercih. Gelen kutusu filtreleri, okunmadı sayısı, toplu okuma, sessize alma ve geçersiz kayıt gösterimi doğru hesaba bağlıdır. Hassas içerik önizlemeye, e-postaya veya bildirime yazılmaz.
- “Kaydet”, “Vazgeç”, “Geri”, “Tekrar dene”, “Vazgeç ve çık”, geri alma ve zarar verici işlem onayı tutarlı olmalı. Hesap silme veya veri talebi sunuluyorsa gerçek işlem ve durumu olmalı. Sahte başarı gösterme. İzinli bir etkinlik sonradan yasaklandıysa eski önbelleğe de erişimi kes.

## Her yeni ekran için ortak test matrisi

1. İlk geliş, geri dönüş, boş veri, kısmi veri ve geçersiz eski bağlantıyı ayrı sınayın.
2. Geçersiz giriş, hiç yanıt alamama ve **kayıt başarılı olduğu halde yanıtın kaybolması** durumlarını ayrı sınayın. Aynı işlem iki kez gerçekleşmemeli.
3. Yavaş istekle sekme değiştir, aynı işlemi iki cihazdan başlat, onayla iptali çakıştır. Güncel kullanıcı, hak ve kayıt sürümü son kararı verir.
4. Bağlantı dönüşü, sağlayıcı kesintisi, rol düşmesi, eksik belge, kapasite dolması ve hesabın değişmesini kontrol et. İptal edilmiş kaydı arka işlemle geri getirme.
5. 360/768/1440 ekran, %200 yakınlaştırma, klavye, ekran okuyucu etiketi, Türkçe karakter ve Arapça sağdan sola içerikle dene. Görsel iletiyi yalnız renkle anlatma.
6. Her kontrolü gerçekten kullan. Menüdeki işlevin hedefi yoksa, hata çıkmaz bir yola gidiyorsa veya başarısız işlem kaydedildi görünüyorsa GAP aç. Düzeltmeyi ve tekrar sonucunu kaydet. Yeni zorunlu bir parçayı LATER ile erteleme.

## Devir kanıtı

Hemid `work/Hemid/INVENTORY.md` içinde UI01–UI22 ve bulduğu ek ekranları, `PRODUCT_CHECKS.md` içinde AT37–AT84 ile ek kusurları son sürüme bağlar. Gözlem örneği “Ders iptal edildiğinde eski sekmeden katılım kapandı. Takvimde yeni saat göründü.” gibi somut olmalı. “Çalıştı” tek başına kanıt sayılmaz. Sadihh ortak aşamada aynı koşulu bağımsız şekilde yeniden üretir. Bu evraklarda gerçek çocuk, psikolojik başvuru veya iletişim bilgisi yer almaz.
