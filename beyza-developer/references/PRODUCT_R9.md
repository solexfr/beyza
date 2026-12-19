# Beyza · Ürün sözleşmesi · R9

## Hangi problemi çözüyoruz?

**Alt Tema 2 · Her Öğrenciye Kendi Yolu** — “Öğrenci nasıl başarılı olur ve sistemden kopmaz?”

İlkokuldan üniversiteye farklı şehir ve okullardan öğrenciler doğru kaynağa, ücretsiz sınava ve birden çok eğitimciye ulaşır. Ne aradığını bilen doğrudan kaynağa gider. Diğer öğrenci Beyza ile başlayabilir. LGS ve YKS hazırlığı ile kariyer keşfi aynı yolun parçalarıdır.

Ürünün adı **Beyza**, maskot ve asistanın adı **Beyza**. Kullanıcıya gösterilen arayüz, uyarılar, erişilebilir adlar, kurslar, model yanıtları ve demo Türkiye Türkçesi. Kullanıcının belirttiği balon yazısını aynen koru. Kurum, başarı, kullanıcı sayısı veya destek etkisi hakkında doğrulanmamış iddia üretme.

| Alt Tema 2 bağlantısı | Demoda göstereceğimiz kanıt |
|---|---|
| Kişiselleştirilmiş Eğitim | Aynı katalogda iki hedef, farklı ilk kurslar ve gerekçeler. Hedef düzenlenince sıralama değişir. |
| Herkese Bir Mentor | Kullanıcı serbest metinle zorlandığı noktayı anlatır. Beyza bir ilk adım önerir. Başka bir üye konuyla ilgili ipucu paylaşabilir. |
| Mesleki ve Teknik Eğitim | Öğrencinin seçtiği alanda proje ve eğitmen önerisi. |
| Hayat Boyu Öğrenme | İlkokul, sınav hazırlığı, üniversite ve kariyer keşfi arasında değiştirilebilir hedefler. |

Devam etme kolaylığı gösterilebilir. Okul terkinin önlendiği ya da duygusal durumun ölçüldüğü iddia edilmez. Önceki öğretmen paneli, sınıf içi sınav, denklem bankası, aile raporu, duygu ve terk puanı bu sürümün kabul koşulları arasında yer almaz. Matematik örnek bir kurs olabilir. R5 geçmişi ayrı saklanır.

## Kullanıcı yolculukları

### A · Ana alan adı ve ziyaretçi

1. Ana alan adında `/` açılınca önce sunucudaki oturumu çöz. Beklerken nötr yükleme kullan. Geçerliyse doğrudan `/dashboard`, misafirse tanıtım sayfası. Sunucu hatasını çıkış gibi yorumlama. “Oturum kontrol edilemedi. Tekrar dene.” sun. İlk karede yanlış kişiye özel içerik veya tanıtım yanıp sönmez.
2. Üst alanda ayrı, yavaşça süzülen (levitation) bir yapay zekâ düğmesi bulunur. Erişilebilir adı “Beyza’ya sor”. Ana sahnede sağlanan maskot GIF’i ve üzerinde tıklanabilir düşünce balonu yer alır. Balon metni **“Merhaba ben Beyza, başlayalımmı?”**. Son noktalama dahil bu dizeyi otomatik düzeltme. Yardım dili ve alıştırmalar seçilen dilde olabilir. Sözcükler sırayla netleşir ve görünür olur (blur-in + fade-in). Bu görsel efekt ağ çağrısı başlatmaz.
3. Ne aradığını bilenler için birincil çağrı “Kursları keşfet”. Tıklama aynı sayfanın altındaki `#one-cikan-kurslar` bölümüne götürür, başlığa odak verir. Oturum açma, sayfa değişimi veya sohbet bu aşamada devreye girmez.
4. En az üç farklı alanı temsil eden öne çıkan kursu göster. Hepsinde kilit, başlık ve kısa amaç görünür. Kilit erişim durumunu anlatır. Kart fare, dokunma ve klavye ile çalışır. Örneğin erişilebilir ad “Sunum Becerileri, giriş yaparak aç”. Birini seçince `/login` açılır, seçimin kimliği korunur. Misafire ders gövdesi gönderilmez.
5. Örnek istatistik alanı ekle. Demo verisi kullanılırsa sayıların hemen yanında okunaklı “Örnek veriler” işareti bulunur. Örneğin “120 öğrenen · 36 paylaşılan ipucu · 8 öğrenme alanı”. Bunlar yalnızca örnek değerlerdir. Canlı ortamda doğrulanmış kaynağa bağla veya alanı gizle. Test hesabına ait sayıları platformun gerçek başarısı gibi gösterme.

### B · Her iki girişten aynı küçük mesaj kutusuna

Üstteki düğme ve balon tek bileşeni çağırır. Hangi hedefe basıldıysa kapsül şeklindeki alan o tıklamanın imleç koordinatının yanında açılır. Sağ ucunda dairesel gönder düğmesi vardır. Metin alanı hemen odaklanır. “Neyi geliştirmek istiyorsun?” örnek yer tutucudur. İkinci tetik mevcut kutuyu yeni konuma taşır, taslağı korur. Başka bir yere gelişigüzel tıklama yeni kutu açmaz. Dışarı tıklama ve Esc kapatır, boş olmayan taslağı aynı sayfada yeniden açılana kadar korur. Ayrıntılar DESIGN_R9.md içinde.

**Giriş anı için R9 varsayımı.** Misafirin küçük kutuyu görmesi serbesttir. İlk dolu mesajı gönderdiğinde giriş veya kayıt istenir. Giriş öncesi sohbet, geçmiş, model çağrısı ve kalıcı mesaj kaydı yoktur. Aynı sekmede başarıyla girişten sonra bekleyen tek mesajla tam sohbet açılır. Mesaj bir kez gönderilir. Kullanıcı daha önce oturum açtıysa ve oturum sona erdiyse taslak farklı hesaba taşınmaz. Giriş iptali taslağı siler. Oturum açıkken paneldeki yapay zekâ alanından aynı kutu açılabilir, gönderim doğrudan tam sohbete geçer.

### C · Üyelik ve geri dönüş

- `/login` sayfasında “Giriş yap” ve “Hesap oluştur” geçişleri bulunur. Kayıt, kullanıcının bekleyen kurs veya mesajını kaybetmeden aynı akışı sürdürür. İsteğe bağlı hedef soruları ilk isteği engellemez. Yükleme, eksik alan, hatalı giriş, tekrar deneme ve vazgeçme durumları tasarlanır.
- Başarılı dönüşün sırası tek bir geçerli bekleyen eyleme bağlıdır. Kurs → seçilen kurs. Mesaj → yeni sohbet. Doğrudan yetkili bağlantı → yalnız izinli ve erişilebilir hedef. Bekleyen eylem yoksa panel. Ana alan adındaki normal oturumlu ziyaret daima panele gider.
- Seçili kurs artık yoksa “Bu kurs şu anda kullanılamıyor.” ile panele dön. Bekleyen eylem bir kez tüketilir. Aynı sayfanın yenilenmesi ilk mesajı veya kaydı tekrarlamaz.
- Çıkıştan sonra özel görünüm, sağ geçmiş paneli ve önceki hesap önbelleği temizlenir. Geri tuşunda erişim yeniden kontrol edilir.

### D · Tam sohbet

Tam sayfa görüşme akışında başlık, “Yeni sohbet”, okunabilir mesaj alanı ve alt yazma alanı yer alır. **Masaüstünde geçmiş sohbetler sağdadır.** Kullanıcı en son güncellenenlerden başlayarak yalnız kendi görüşmelerini görür. Seçilen başlık doğru ileti dizisini açar. Dar görünümde geçmiş sağdan açılan erişilebilir panele taşınır. Tam sohbeti küçük kutunun içinde sıkıştırma. Başka bir markanın görsel kimliğini kopyalama.

İlk mesaj anında konuşmada görünür. Sunucu yanıtı bekliyorsa “Beyza yanıt hazırlıyor…” göster. Akış destekleniyorsa parçaları sırayla işle. Sonuç, soruya yanıt ve uygunsa gerçek bir kurs bağlantısı içerir. Takip sorusu aynı konuşmada kalır. Hata halinde mesajı kaybetmeden tekrar deneme sun. Boş geçmiş, yavaş bağlantı, kesinti, sohbet değiştirme ve sayfa yenilemeyi karşıla. Eski bir akış yeni sekmedeki görüşmeye eklenmez.

### E · Üye paneli ve kursa devam

- Ana bölümde “Sana önerilen kurslar”, masaüstünde **sağ sütunda “Beyza’nın önerileri”**. Sağ sütun kısa bir kişisel gerekçe, yapılabilir ilk adım, “Beyza’ya sor” ve “Hedefimi düzenle” sunar. Dar ekranda asistan özeti ile kurslar tek sütunda okunur. Sohbet geçmişi yalnız sohbet görünümüne aittir.
- Kayıt sonrasında isteğe bağlı hedef, zorlanılan konu, mevcut düzey, ayırabileceği süre ve yardım edebileceği konular sorulur. “Şimdilik geç” mümkündür. Soğuk başlangıçta hiç sinyal yoksa “Başlangıç için seçtiklerimiz” ve tek netleştirici soru sun. Yaş, okul, işveren veya özel hayat bilgisi isteme.
- Kurs seçimi → tanıtım, düzey, tahmini süre, “Başla” veya “Devam et” → en az bir gerçekten yapılabilir etkinlik → “Adımı tamamladım” → yenilemede korunan ilerleme, tamamlanan ders ve yeni öneri. Tekrar tıklama ilerlemeyi iki katına çıkarmaz. Kursu açmak başarı sayılmaz.
- Hedef değişince öneriler yenilenir. Kullanıcı isterse sohbetten önerilen hedefi inceleyip kaydeder. Onaysız konuşma metni kalıcı profile dönüştürülmez. Öneri, kursa erişim izni vermez veya başka kursları yasaklamaz.

### F · Başkalarına yardım

20 saatlik sürümde aynı kurs içinde önceden onaylanmış başlık ve ipuçları kullanılır. A “Yardım iste” ile “Nereden başlayacağımı bilmiyorum” gibi bir hazır başlık seçer. B kurs sayfasındaki isteği görür ve “İpucu paylaş” ile seçtiği uygun öneriyi gönderir. Örneğin “Önce sorunun son cümlesini oku ve arananı işaretle.” A sayfayı yenilediğinde ipucunu görebilir ve “Yararlı oldu” diyebilir. A ve B daha sonra rolleri değiştirebilir. Yazar kendi isteğini kapatabilir.

Hızlı akran yardımı yalnız hazır ipuçlarını kullanır. Genel eğitimci kanalı, incelenmiş paylaşımlar ve uzman talebi ayrı işlevlerdir. MENTOR_R9.md içindeki izin ve iletişim sınırlarını uygula.

## Katmanlar ve kapsam

A–G yolları ile LEARNING_R9.md, RESOURCES_R9.md, MENTOR_R9.md ve 15_URUN_TAMAMLAMA.md aynı 20 saatlik zorunlu kapsamdadır. Bu ekler daha dar örnek akışların önüne geçer. Tüm özellikleri gerçek işlemleriyle bitir. Koordinasyon öncesinde geliştirmeyi tamamla.

## G · Hesap ve ürün bütünlüğü

Profil menüsünden ulaşılabilir /settings sayfası, gizlilik ve yardım, sohbet silme, tercihi sıfırlama ve her ana yolun hata sonrası geri dönüşü P0 içindedir. COMPLETENESS_R9.md içindeki kullanıcı davranışları ve AT37–AT84 zorunludur. Zorunlu eksik bulunursa geliştirme aşamasında giderilir.
