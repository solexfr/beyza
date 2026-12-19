# R9 · Ürün kabul senaryoları

Bağımsız aşamada yalnız senaryoları hazırla. Dört teslim doğrulandıktan ve koordinasyon açıldıktan sonra Sadihh her satırı gerçek aday sürümde ve sentetik üyelerle bağımsız sınar. Aynı satırda birden çok koşul varsa tamamı gerekir. Sonuç kayıt yeri `TEST_RESULTS.md`. Bu tanımlar test çalıştırmaz. R5 sonuçları taşınamaz. Harici girdi yoksa NOT RUN ve eksik bağımlılık. Hata gözlenirse FAIL. Onaysız N/A yok. Canlı model, özgün GIF ve tasarım uyumu ayrı kanıt ister.

Hazırlık: G misafir, A okul hedefli üye, B üniversite hedefli üye, C tercihsiz yeni üye. K01–K03 için AI_R9.md örnekleri, ayrıca bir kapalı kurs, bir boş katalog ve sürümlü profil. Gerçek erişim bilgisi rapora girmez.

| ID | Uygulama ve beklenen sonuç |
|---|---|
| AT01 | G ile ana alanı aç. Tanıtım gelir. A ile aynı adresi aç. Tanıtım yanıp sönmeden doğrudan panel gelir. Oturum denetimi hata verirse yanlış ekran yerine tekrar deneme görünür. |
| AT02 | G olarak kayıt ve normal giriş yap. Hatalı bilgi, yeniden deneme ve başarılı dönüşü karşılaştır. Bekleyen hedef yoksa panel açılır. Çıkış sonrası özel görünüm önbellekten geri gelmez. |
| AT03 | G ile “Kursları keşfet” seç. Aynı sayfadaki öne çıkanlar başlığına inilir ve klavye odağı taşınır. Bu adımda giriş ekranı görünmez. |
| AT04 | En az üç öne çıkan kartın hepsi kilitli ama seçilebilir. Seçilen K02 girişe gider. Açık yanıtta özel ders içeriği yoktur. |
| AT05 | K02 seçimi sonrası önce hatalı giriş, sonra başarı ve ayrı turda yeni üyelik dene. İkisinde de K02 açılır. Artık bulunmayan kursta açıklamalı panele dönülür. |
| AT06 | Tanıtımda örnek sayıların yanındaki “Örnek veriler” etiketini oku. Canlı ayarda doğrulanmamış sayılar görünmez. |
| AT07 | Üst AI düğmesi süzülür. Basma hedefi sabittir. Fare ve klavye aynı mesaj kutusunu açar. |
| AT08 | Özgün maskot GIF’i oynar. Üstündeki balon “Merhaba ben Beyza, başlayalımmı?” metnini kelime kelime blur-in ve fade-in ile gösterir. Animasyon sırasında da tıklanabilir. |
| AT09 | Düğmeye ve balona farklı noktalardan bas. İmlecin yanında bir kapsül bulunur. Sağda dairesel gönder düğmesi vardır. İkinci tetik taslağı koruyarak aynı kutuyu taşır. |
| AT10 | Ekran köşeleri, kaydırma, klavye, sanal klavye, yakınlaştırma ve yeniden boyutlandırma dene. Kutu kesilmez. Escape odağı geri verir. Boşluk gönderilmez. |
| AT11 | G olarak bir mesaj gönder. Giriş açılır, henüz model çağrısı veya geçmiş kaydı yoktur. Aynı sekmede giriş veya kayıt sonunda tam sohbette tam bir kullanıcı mesajı oluşur. Yenileme ve çift tıklama çoğaltmaz. |
| AT12 | Giriş iptali, zaman aşımı, hesap değişimi ve sekmede tam yeniden yükleme dene. Eski taslak kendiliğinden gönderilmez. Başka kullanıcıya sızmaz. Mesaj URL’de görünmez. |
| AT13 | A ile panelden soru gönder. Küçük alan yerine tam sohbet açılır. Yetkili gerçek sağlayıcı soruya Türkçe yanıt verir. Takip sorusunda aynı konuşma bağlamı korunur. Simülasyon bu satırı geçirmez. |
| AT14 | A ile iki konuşma aç, yenile ve eskiyi seç. Masaüstünde geçmiş sağda, güncel görüşme üstte, başlık ve içerik doğru. Mobilde sağ çekmece kullanılabilir. |
| AT15 | A’dan çıkıp B’ye geç. B’nin geçmişinde, mesajlarında, öneri veya ilerlemesinde A bilgisi bulunmaz. Hemid’in sahiplik kontrollerini kapsayan otomatik test kanıtını da doğrula. |
| AT16 | Sağlayıcı gecikmesi, bağlantı kesintisi ve tekrar denemeyi kontrollü fixture ile incele. Yarım yanıt tamamlanmış sayılmaz. Tek tur korunur. Eski yanıt yeni konuşmaya akmaz. |
| AT17 | C ile hedef sorularını geç. Genel seçki ve netleştirme sorusu görünür. Boş katalogda sahte kurs veya kişisel iddia çıkmaz. |
| AT18 | Geniş panelde ana alanda kurslar, sağda Beyza önerisi, nedeni ve ilk adım vardır. Dar görünümde ikisine de erişilir. Sağ alan sohbet geçmişiyle karışmaz. |
| AT19 | A ve B aynı katalogda farklı hedefler seçer. A’ya K01, B’ye K03 ilk sırada gelir. Eşit puan tekrarı kararlıdır. Kaynak kodları gerçek girdilerle tutarlıdır. |
| AT20 | Sohbette farklı bir hedef dile getir, reddet ve sonra onayla. Profil yalnız onay sonrası değişir. Eski sürümden gecikmiş yanıt yeni öneriyi ezmez. |
| AT21 | Model kapalı, geçersiz aday veya eksik adım durumunu kullan. Var olmayan kurs bağlantısı görünmez. Kurallı sonuç “Katalog önerisi” taşır. Canlı yanıt taklidi yoktur. |
| AT22 | Üye bir kurs açar, gerçekten yapılabilir görevi görür, aynı adımı iki kez tamamlar. Tek sonuç kaydolur. Yenileme ve yeniden girişte ilerleme korunur. |
| AT23 | Yarım kalan kursa devam et ve bitir. Doğru sonraki adım görünür. Bitmiş kurs yeni önerilerden çıkar. Önkoşul ve erişim kontrolü korunur. |
| AT24 | A hazır bir yardım başlığı açar. B aynı kursta onaylı bir ipucu seçer. A yanıtı görüp yararlı işaretler. Gerçek iki oturumda kalıcı sonuç görünür. |
| AT25 | Yalnız kursa bağlı onaylı başlık ve ipucu seçilebilir. Kullanıcı adı, serbest metin, özel sohbet ve profil paylaşılmaz. Sunucu doğrulama testi kanıtı vardır. |
| AT26 | Kendi isteğini yanıtlama ve yinelenen yanıt engellenir. İstek sahibinin kapattığı kayıt listeden kalkar, ek yanıt almaz. |
| AT27 | Sağlanan bütün tasarım Markdown dosyalarını ve sürümlerini envanterle eşleştir. Tüm ekranlarda yazı, renk, boşluk, ikon, bileşen ve durumlar belgelerle uyuşur. Kaynak yoksa PASS yok. |
| AT28 | Mevcut ve gerekiyorsa türetilen bileşenleri kaynaklarıyla karşılaştır. Eksik bileşende en yakın kaynak ve gerekçe vardır. Gereksiz özgün stil veya kütüphane eklenmemiştir. Türetme yoksa mevcut eşleşmeyi kanıtla. |
| AT29 | 360, 768, 1440 genişlikleri, gerçek kırılımlar, %200 yakınlaştırma ve klavye ile tüm akışları kontrol et. Odak görünür, kontroller etiketli, yatay kırpma yok. |
| AT30 | Hareket azaltma açıkken süzülme, GIF hareketi ve kelime gecikmesi durur. Tam metin, iki giriş ve kurs geçişi çalışır. Normal modda animasyon durdurulabilir. |
| AT31 | Açık ekranlar, üye ekranları, hatalar, AI, boş durum ve erişilebilir isimler tr-TR. Seçilen açıklama dili ve dil egzersizleri bu dil kuralının istisnasıdır. Marka ve verilen balon dizesi korunur. Türkçe karakterler bozulmaz. |
| AT32 | Sağlayıcıya giden asgari alan listesini ve redakte tanılama kayıtlarını incele. Gizli anahtar, parola, taslak, başka üye verisi ve ham konuşma loga veya istemci paketine girmez. |
| AT33 | Üyeliğe özel sayfa, doğrudan bağlantı, geçersiz dönüş, süre sonu ve çıkışta sunucu oturumu belirleyicidir. Dış URL’ye otomatik yönlendirme ve özel veri önbelleği yoktur. |
| AT34 | İzinli sunum ortamında ana alan adı, statik GIF ve font, derin bağlantı yenilemesi, API, sağlık ve hazır olma doğru hizmete gider. API hatası HTML uygulama sayfasına dönüşmez. |
| AT35 | Alper ile aynı sürümde sohbet iletimini, servis yeniden başlatmayı, sentetik kalıcılığı ve geri dönüş provasını doğrula. Akış kullanılıyorsa ilk parça zamanında ulaşır. |
| AT36 | Baştan sona A için kurs yolu, B için ilk mesaj ve hedef yolu, iki hesap arasında katalogdan yardım ve tekrar giriş göster. Gerçek, örnek ve kapalı işlevler açıkça ayrılır. Aynı aday sürümü ve QA kanıtlarını kaydet. |
| AT37 | **Ayarlar girişi.** Panel, kurs ve sohbetten Ayarlar’ı aç. Mobil ve klavyede eriş. Doğrudan /settings adresini misafirde ve üyede dene. Giriş dönüşü, yenileme ve güvenli geri dönüş çalışır. |
| AT38 | **Ayar kalıcılığı.** A görünen adı, hedefi, düzeyi ve süreyi günceller. Tek kayıt olur. Panel, yenileme ve yeniden giriş aynı değerleri gösterir. B kendi değerlerini görür. |
| AT39 | **Form doğrulama.** Boşluk, üst sınırı aşan ad ve geçersiz süre gir. İlgili alan işaretlenir, ilk hataya odak gelir. Geçerli alanlar kalır. Düzeltilince tek kayıt olur. |
| AT40 | **Vazgeçme.** Değişiklik yap, sayfadan çıkmayı dene. Düzenlemeye devam et ve vazgeç yollarını ayrı çalıştır. Önizleme ve kayıtlı değerler tutarlıdır. |
| AT41 | **Kayıt kaybı.** Ayar okumasını ve ardından kayıt yanıtını ayrı ayrı başarısız yap. İlkinde varsayılanlar eski veriyi ezmez. İkincisinde taslak kalır ve sahte başarı görünmez. Tekrar deneme çalışır. |
| AT42 | **İki sekme.** Aynı profilin iki sekmesinden farklı güncelleme yap. Eski sürüm 409 verir. Karşılaştırma ve yeniden onay olmadan yeni kayıt ezilmez. |
| AT43 | **Hedefi sıfırlama.** Sıfırlamayı önce iptal et, sonra onayla. Tercihler temizlenir, genel başlangıç döner. Önceki ilerleme ve sohbetler korunur. |
| AT44 | **Hareket tercihi.** Hareketi azaltmayı aç, yeniden yükle ve sistem tercihine dön. Efektler doğru uygulanır, diğer üye etkilenmez. Sistem azaltma açıkken uygulama zorla hareket başlatmaz. |
| AT45 | **Hesap erişimi.** Etkin kimlik yönteminde parola değiştirme ve kurtarma yolunu sınayarak gerçek geri dönüşü doğrula. İletim kanalı olmayan yerel demoda kısıt ve girişe dönüş gösterilir. Gönderilmemiş e-posta için başarı iddiası yok. |
| AT46 | **Yardım ve gizlilik.** Yardım ve veri açıklamalarını gerçek davranışla karşılaştır. Öneri, kaydetme ve AI kesintisi yardım bağlantıları çalışır. Sahte destek eylemi yok. |
| AT47 | **Sohbeti silme.** İki görüşmeyle önce silmeyi iptal et, sonra birini sil. Açık ekran ve geçmiş güncellenir. Yenilemede silinen kayıt geri gelmez. Diğer görüşme korunur. |
| AT48 | **Silme hatası ve yarış.** Silme isteğini başarısız yap. Kayıt kaybolmaz, tekrar denenebilir. Başarılı silmeden sonra geç gelen AI cevabı konuşmayı geri getirmez. |
| AT49 | **Oturum değişimi.** Düzenleme veya mesaj sırasında oturumu sona erdir. İkinci sekmede çıkış ve başka hesapta giriş yap. Eski taslak, yanıt ve ayarlar taşınmaz. Sonsuz giriş döngüsü yok. |
| AT50 | **Kayıp sayfa.** Bilinmeyen rota, yetkisiz özel içerik ve kaldırılmış kurs için güvenli hata ve geri dönüş dene. Özel kayıt varlığı, teknik ayrıntı veya boş ekran görünmez. |
| AT51 | **Bağlantı yok.** Sunucuya ulaşmadan ağı kes. Taslak aynı oturumda korunur. İşlem kaydedilmiş sayılmaz. Ağ döndükten sonra bir kez tamamlanır. |
| AT52 | **Yanıt kaybı.** Sunucu kayıt yaptıktan sonra yanıtın kaybını benzet. Tekrar denemede güncel durum doğrulanır. Mesaj, kurs tamamlaması ve ipucu için her eylemin tek kalıcı kaydı vardır. |
| AT53 | **Gecikme ve sıra.** Yavaş ve ters sıradaki cevaplarla aynı eylemi çift tıkla veya Enter ile aynı anda çalıştır. Geç cevap güncel ekranı ezmez. Bekleme sınırlıdır. İptal ve dönüş çalışır. |
| AT54 | **Kota ve uzun mesaj.** 413 ve 429 koşullarında düzenlenebilir girdi, açıklayıcı mesaj ve mümkün olduğunda tekrar deneme sunulur. Kontrolsüz tekrar isteği yok. |
| AT55 | **Kısmi kesinti.** Öneri servisini zaman aşımı, 5xx, boş veya bozuk yanıtla dene. Paneldeki çalışan kurslara ulaşılır. Bileşen düzeyinde tekrar denenir. Boş veri ile kesinti ayrılır. |
| AT56 | **Boş ve tamamlanmış durum.** Yeni üyede geçmişsiz sohbet, kurs bulunmaması, isteksiz yardım alanı ve tüm dersler bitti durumlarını dene. Her birinde uygun sonraki eylem çalışır. |
| AT57 | **Görünüm bozulması.** Eksik GIF, font, uzun metin, dar ekran, büyütme ve sanal klavyeyi dene. Hedefler ve hatalar görünürdür. GIF yedeği gerçek görsel kabulü yerine geçmez. |
| AT58 | **Beklenmeyen hata.** Sentetik bileşen istisnası, kullanılamayan tarayıcı deposu ve null alanları ayrı dene. Beyaz sayfa oluşmaz. Kurtarma eylemi çalışır. Teknik veya özel veri açığa çıkmaz. |
| AT59 | **Tüm etkileşimler.** Gerçek rotalar ile kontrol envanterini karşılaştır. Her görünür eylemi, menüyü, modalı, odağı ve geri/ileri yolunu çalıştır. İşlevsiz düğme ve çıkışsız görünüm kalmaz. |
| AT60 | **Eksiklerin son taraması.** Yeni ve geri dönen iki sentetik üyeyle üç ana yolu tekrar et. Bulunan ek kusurların düzeltme ve tekrar kanıtlarını incele. Açık zorunlu boşluk veya kanıtsız tamamlama varsa geçmez. |
| AT61 | **İki giriş ve arama.** Misafir kurs ve kaynak sekmelerini arar, filtreler ve seçer. Boş sonuç filtreyi temizlemeye izin verir. Giriş veya kayıttan sonra doğru sürüm, seçilen ders ve konum açılır. Yetki kalkmışsa alternatif görünür. |
| AT62 | **Üç sohbet bölümü.** Üç görünür bölüm arasında geçiş yap. Yanlış sekmeye geciken cevap veya hassas geçmiş eklenmez. Misafir ilk mesajı bir kez teslim edilir. Destek oturumunu kapatınca kayda izin verilmemiş metin kalmaz. |
| AT63 | **Farklı düzeylerde ölçme.** İlkokul, LGS, YKS ve üniversite için seviyeye uygun farklı görevler dene. Destekli, boş ve çelişkili yanıtta kesin seviye atanmaz. Yarım ölçümden dön ve atla. |
| AT64 | **Tercih ve yol haritası.** Bir konuyu ve videoyu reddet. Onaylı planda görünmezler. Bir adımı değiştir, ertele, bitir, geri al ve yeniden aç. İptal edilmiş bir kaynakta yol korunur, uygun alternatif önerilir. |
| AT65 | **Kaynakla soru cevap.** Kitap, makale, test, ders notu ve izinli video metninde ilgili sayfa, paragraf, soru veya zamana git. Belgenin uzak bölümünden sor. Erişim kaybında atıf ve önbellek geçersizleşir. Asılsız referans gösterilmez. |
| AT66 | **Metin seçimi ve OCR.** Çift tıkla, dokunarak seç ve klavyeyle aynı sözcük veya cümleyi aç. Açıklama dili değişir, okuma konumu kalır. Taranmış örnekte OCR çalışır. Belirsiz veya izinsiz metin uydurulmaz. |
| AT67 | **Dil dersleri ve sınavlar.** Türkçe, İngilizce ve Arapçada ders, sözcük listesi, farklı alıştırmalar ve ünite sınavını çalıştır. Sağdan sola yazı ve ayrı ilerleme korunur. Çift ekleme sözcüğü çoğaltmaz. |
| AT68 | **Yükleme ve içerik yönetimi.** Eğitmen kaynak ekler, öğrenci sınav taslağı yollar. Yarım yükleme, uyumsuz dosya, eksik hak, inceleme ve düzeltme yollarını dene. Aynı kişi kendini onaylayamaz. Geri çekme sonrası erişim kapanır. |
| AT69 | **Ücretsiz çevrimiçi ders.** Gerçek hizmette eğitmen oturumu açar, öğrenci platformdan katılır. Son kontenjan çakışması, zaman dilimi, ders değişikliği, kesinti, geri giriş ve iptal doğru işlenir. Özel toplantı adresi açığa çıkmaz. |
| AT70 | **Deneme oluşturma.** LGS, TYT, AYT ve ders denemelerinde izinli orijinal, benzer beceri ve yeni AI sorularını ayrı doğrula. Belirsiz anahtar, kopya ve havuz yetersizliği engellenir. Ücretsiz giriş çalışır. |
| AT71 | **Sınavda kesinti.** Öğrenci sınav ortasında yeniler, ağ kesilir ve süre dolarken iki kez teslim eder. Kayıtlı cevaplar korunur. Aynı girişim bir defa değerlendirilir. Gönderimden önce çözüm gösterilmez. |
| AT72 | **Sonuç, itiraz ve tekrar.** Soru düzeyinde gerekçe, yanlış/boş ayrımı, yeni alıştırma ve kaynak çalışır. İtiraz sonucu anahtar değişirse etkilenen sonuç yeni sürümle bir kez düzelir. Önceki değer izlenebilir. |
| AT73 | **Farklı kurumlar ve mentorluk.** İki kurumdan doğrulanmış eğitimciyi bul, kanallarına katıl, kaynak karşılaştır ve mentorluk iste. Öğretmen de kaynak kaydeder. Onaysız veya süresi biten rol ayrıcalık kazanmaz. |
| AT74 | **Kanal ve moderasyon.** Üye soru sorar, eğitimci cevaplar, inceleme ve yayımlama çalışır. İletişim bilgisi içeren gönderi genel alana çıkmaz. Silme, engelleme, şikâyet ve kapanan üst ileti görünürlüğü doğrulanır. |
| AT75 | **Öğrenci iletişim talebi.** Talep et, reddet, aynı anda iptal ve onayı dene. Sadece geçerli tek sonuç çıkmalı. Doğrulanmış yetişkinde açık kabulden sonra yalnız seçilmiş kart alanları açılır. |
| AT76 | **Davet ve otomatik karşılama.** Eğitmenin doğrudan davetini ve kanalın katılımda otomatik davetini ayrı çalıştır. Yeniden katılma bildirimi çoğaltmaz. Reddedilmiş veya kapatılmış davet yenilenmez. |
| AT77 | **Çocuk ve belirsiz yaş.** Üç iletişim yolunu hem çocuk hem yaşı belirsiz profilde çalıştır. Kişisel telefon, WhatsApp veya özel e-posta sunucudan dönmez. Yalnız denetimli kurumsal yol kalır. Eski davetle erişim de kontrol edilir. |
| AT78 | **Gelen kutusu.** Okunmamış sayacı, ayrıntı, okunma, filtre, sessiz, engel ve geri çekmeyi dene. Kanal üyeliği veya eğitmen yetkisi kalktığında eski bildirim kişisel kart açmaz. Başka hesap verisi görünmez. |
| AT79 | **Sosyal destek ve uzman.** Gönüllü destek, uzman seçimi, mesaj önizlemesi, izin, teslim ve iptal işlenir. Uygun uzman yokken yanlış randevu oluşmaz. Hassas veri genel kanala, akademik profile ve loga düşmez. |
| AT80 | **Kariyer ve acil durum.** Kariyer seçeneğini reddet, alternatif iste. Öğrenciyi tek mesleğe zorlama. Sentetik acil yardım akışında, model kapalıyken dahi doğru ülke bağlamında yardım kartı açılır. Bildirim gönderildi iddiası yok. |
| AT81 | **Düşük veri ve çevrimdışı paket.** İzinli metin, sözlük ve alıştırmayı hazırla. Ağı kapatıp yeniden aç. Paket yok, alan yetersiz ve süresi geçmiş haller ayrı gösterilir. YouTube veya yalnız izleme kaynağı pakete girmez. |
| AT82 | **Eşitleme ve ortak cihaz.** Çevrimdışı etkinliği iki kez eşitle. Tek ilerleme oluşur. Hesap değişimi, sürüm çakışması ve çıkışta yetkisiz erişim veya sessiz veri kaybı yaşanmaz. Paket silme çalışır. |
| AT83 | **İçerik koruma ve filigran.** Yalnız izleme kaynağı özgün dosya sunmaz. İzinli indirmeyi ayrı okuyucuda aç, her sayfada Beyza bandı ve kişisel bilgi içermeyen kopya kodunu kontrol et. Filigran üretimi bozulursa çıplak çıktı gitmez. |
| AT84 | **Yeni modüllerin bütünlüğü.** 12 ekran grubunda ayarlar, boş durum, hata, kurtarma, yetki ve mobil kanıtını doğrula. Yeni bulunan boşlukların tamamı giderildi. Gerçek sağlayıcı, canlı ders ve kullanıcı akışları için simülasyon veya yer tutucu yok. |

## Kanıt biçimi

Her çalışmada build, zaman, rol, ortam, sentetik senaryo, beklenen ve görülen sonuç, redakte kanıt yolu bulunur. Değişiklikten sonra etkilenen satırlara yeni kanıt gerekir. Tam kapsamda 84 satır da PASS olmadan tam kabul yok. Yeni işlevlerde simülasyon yeterli değildir. Herhangi bir açık zorunlu sonuçta tam teslim onaylanmaz. Güvenlik ve erişim başarısızlığını N/A ile gizleme.
