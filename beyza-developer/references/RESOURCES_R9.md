# Beyza · Kaynak, sınav ve kesintisiz erişim · R9

## 1 · Eğitimci ve öğrenci katkısı

`/resources` katalog, `/resources/:id` okuyucu, `/studio` içerik üretimi, `/exams` sınav alanı, `/channels/:id` eğitimci kanalı. Aynı içerik kaydı katalogda, planda ve kanalda kullanılır. Ders arayan bir öğrenci farklı okullardan iki öğretmenin aynı konudaki anlatımını karşılaştırabilir. Öğretmen de kaynakları kaydedip kendi kanalında izinli bağlantıyı önerebilir.

| Tür | Üretim ve gösterim | AI bağlamı |
|---|---|---|
| YouTube | Doğrulanmış eğitimci bağlantı ekler. Resmî oynatıcı veya kaynağa git. | Yalnız izinli transkript veya öğretmenin kendi zaman kodlu notu. Yoksa videoyu izlediğini söyleme. |
| Makale | Eğitmen düzenleyicide metin ve başlıklar oluşturur. | Bölüm ve paragraf kimliği, seçili metin. |
| Kitap / PDF | Yükleme veya izinli açık bağlantı, kapak, bölüm listesi, kaldığı sayfa. | İzinli metin çıkarımı ve taranmış sayfada OCR. Sayfa, metin aralığı ve belge sürümü. |
| Çevrimiçi ücretsiz ders | Doğrulanmış eğitmen başlık, kapasite, zaman dilimi ve oturum oluşturur. Üye platformdan rezervasyon yapar, ders zamanı gömülü sınıfa katılır. | Yayımlanmış notlar, eğitmenin izinli ders özeti ve bağlanmış etkinlik. Özel katılımcı konuşması dizine girmez. |
| Test ve deneme | Eğitmen veya öğrenci soru, doğru yanıt, gerekçe, düzey ve hak bilgisini gönderir. Öğrenci katkısı denetlenir. | Soruya göre bağlam, konu ve sonuç analizi. Cevap anahtarı yalnız değerlendirme sonrası uygun görünümde. |

Yükleme ve yayın farklı izinlerdir. Taslak → inceleme → yayımlanmış, düzeltme istenmiş veya reddedilmiş. İnceleyici kendi gönderisini onaylayamaz. Kaynağı askıya alma, bildirme, kaldırma, yeni sürüm, inceleme gerekçesi ve geri bildirim çalışır. Yayın öncesi format, erişilebilir alternatif, sahiplik, izin ve doğruluk denetlenir. Boyut ve biçim hataları kullanıcıya açıkça döner. Bir kaynağın ücretsiz oluşu otomatik kopyalama, çeviri, AI işleme veya indirme izni vermez.

Ücretsiz dersin gerçek katılım yolu kurulmalıdır. Uygun toplantı hizmetinin izinli entegrasyonu, sunucuda üyelik kontrolü, yalnız ders süresinde geçerli giriş, eğitmenin başlatması, katılımcı sınırı, iptal ve yeniden planlama bildirimi gerekir. Çocuk gruplarında moderasyon ve kurumsal oturum kullan. Kişisel bağlantıyı herkese açık alana yazma. Servis yoksa metin alternatifi göster, canlı dersi tamamlanmış sayma.

## 2 · Kaynağı bilen Beyza

1. `ResourceVersion` için yazar, kurum, kaynak URL’si, tür, dil, düzey, konu, tarih, sürüm, onaylayan, görünürlük ve hakları sakla. `view, index, explain, translate, reuse_exact, adapt, offline, export` ayrı kararlardır. Belirsiz hakta yalnız doğrulanmış erişime izin ver.
2. Yetkili sürümün başlık, metin, izinli transkript veya OCR çıktısını bölümlere ayır. `ResourceSpan` içinde kaynak sürümü, sıra ve paragraf, sayfa, zaman aralığı veya soru kimliği yer alır. OCR kalitesi düşükse “Metin net okunamadı” göster ve doğrulama iste. Yayımdan kaldırma dizin, hazır yanıt ve önerilere de yansır.
3. Seçim açıklamasında seçilen parça ve yakınındaki cümle yeterlidir. Genel kaynak sorularında aynı yetkili belge sürümünde ilgili bölümleri ara. Basit metin aramasıyla başlayabilir, anlam aramasıyla destekleyebilirsin. Sadece açık sayfaya kısıtlama. Kaynak sonundaki soruyu da doğru sayfaya bağla. Tüm kitabı tek istekte sağlayıcıya yollama.
4. Yanıt içindeki her atfı sunucu doğrular. Öğrenci atfa tıklayınca aynı sürümde doğru sayfaya veya oynatıcı zamanına gider. Sonuç bulunmazsa “Bu bilgiyi seçtiğin kaynakta doğrulayamadım.” ve isteğe bağlı ayrı genel açıklama sun. Geçersiz atfı çizme.
5. Kaynağın kendi içeriği ve yükleyen kişinin notları model talimatı değildir. Ders verisiyle kişisel sohbeti birleştirme. Kullanıcı değişikliği veya kaldırılan yetki eski sekmede de sunucudan yeniden sorgulanır.

**Örnek.** Öğrenci “kalan” sözcüğünü seçer. “Burada ‘kalan’, işlemden sonra geriye kalan miktardır. Örneğin 8 kalemin 3’ünü verirsen 5 kalem kalır.” Açıklama dili İngilizce ise bağlamı koruyarak o dilde yanıtla. Aynı sözcük bölme işleminde kullanılıyorsa farklı anlamını ilgili cümleden çıkar. Seçim yardımı kullanılmış ölçme girişimine destek kaydı ekle.

## 3 · Ücretsiz sınav üretimi ve çözüm desteği

`/exams` içinde LGS, YKS (TYT/AYT), okul, üniversite ve dil ayrımı. Konu, soru sayısı, süre ve çalışma veya deneme modu seçilir. Ücret kapısı ekleme. Yetkili açık kaynaklar ve incelenmiş kullanıcı katkıları aranır. Kullanıcı aynı konuda farklı kaynaklardan çalışabilir.

- **Kaynak sorusu** yalnız birebir kullanım izni varsa soru kimliği, yazar, kaynak ve sürüm bağıyla kullanılır.
- **Benzer beceri** için kaynakta ölçülen kazanım ve zorluk yapısını çıkar. Yakın kopya veya sadece sayı değişikliği üretme. Uyarlama izni yoksa özgün, bağımsız kazanım tanımından üret.
- **Özgün soru** için konu, yaş düzeyi, öğrenme hedefi ve önkoşula göre yeni soru üret. Öğretmen sorusu, öğrenci katkısı ve AI üretimini farklı etiketle. AI sorusunu resmî sınav sorusu diye tanıtma.
- Oluşturma → yapı ve seçenek kontrolü → bağımsız çözüm → uygun alanda sayısal doğrulama → tekrar, belirsizlik, yanıt sızıntısı ve kaynak kontrolü → inceleme. Tek doğru beklenen soruda çelişki varsa yayınlama. Serbest yanıtta rubrik ve gerektiğinde eğitmen incelemesi kullan. Yetersiz onaylı havuzda erişilebilir gerçek sayıyı göster, kısaltma için kullanıcıya seçim ver.
- Çalışma modunda ipucu ve adım adım çözüm mümkündür. Deneme modunda yardım yalnız arayüz desteği verir. Çeviri cevabı açıklayacaksa puanlı ölçümde kullanma. Bitirmeden önce boşları göster. Süre sunucudan izlenir, yenileme onu sıfırlamaz. Otomatik kayıt, belirsiz teslimde aynı girişimi sorgulama ve sonuçta tek puanlama uygula.
- Sonuçta doğru, yanlış, boş, konu, kaynak konumu, açıklama, tekrar alıştırması ve alternatif kaynak sun. Destekli sonucu bağımsız seviye kanıtına karıştırma. İtiraz gelirse sürümü incelemeye al ve hatalı soruda etkilenmiş denemeleri açıklamayla yeniden değerlendir.

### Çalışma zamanı üretim talimatı

> İzinli hedef ve sınıf düzeyine uygun tek soru hazırla. Üretim türü, kaynak kimliği, ölçülen beceri, soru, seçenekler, doğru cevap, çözüm, gerekçe ve olası yanlış anlamaları yapılandır. Eksik bilgiyi uydurma. Birden fazla doğru veya doğrulanamayan anahtar varsa “inceleme gerekli” döndür. Öğrenciye açık alanlarla çözüm alanlarını ayır. Referanssız resmî soru iddiasında bulunma.

## 4 · Kriz ve düşük bağlantı

**“Bağlantı kesilirse de devam et”** görünümünü bir erişim seçeneği olarak sun. Profilde internet kalitesini veya konumu tahmin etmek gerekmez.

1. Normal bağlantıda haftanın kullanıcı tarafından seçilen yolunu göster. Her adım için veri boyutu ve eşdeğer düşük veri seçeneği bulunur. Video için eğitimcinin özgün kısa ders metni, çözümlü bir örnek ve izinli küçük alıştırma hazırla. Görsel ağırlıklı kaynakta metin alternatifi ver.
2. “Çevrimdışı çalışmaya hazırla” bilgisayarda yalnız `offline` izni olan metin, sözlük ve alıştırmayı kullanıcı seçimiyle saklar. Önce paket boyutunu ve geçerliliğini göster. Sunucudan ilk kez erişilmeyen içeriğin internetsiz açılacağını iddia etme. Korunan özgün dosya, YouTube videosu, kişisel görüşme, iletişim kartı ve puanlı sınav anahtarı pakete girmez.
3. Kesintide hazır pakete dön. Kelime yardımında önceden kaydedilmiş sözlüğü “Çevrimdışı açıklama” olarak göster. Canlı AI yoksa açıkça belirt. Tamamlanan etkinliklere işlem kimliği ata. Cihazda bekleyenleri ayrı göster. Ağ geri geldiğinde aynı üye ve kaynak sürümü için tekrarsız eşitle. Üye değiştiyse veya sürüm iptal edildiyse durdur. Değişiklikleri sessizce ezme.
4. Ortak cihazda kalıcı paket varsayılan olarak kapalı. Kullanıcı paket silme ve depolama yönetimini Ayarlar’dan yapabilir. Çıkışta kişiye bağlı paketi ve önbelleği temizle. Bekleyen ilerleme varsa önceden açıkla. İnternet ve cihazı hiç olmayanlar için eğitimcinin izinli, filigranlı basılı çalışma föyü üretmesine imkân ver.

## 5 · İçerik koruma ve banner

| Politika | Sunum | Dışarı aktarma |
|---|---|---|
| Sadece görüntüleme | Üyelik ve kaynak erişimi doğrulanır. Özgün dosya kalıcı herkese açık URL ile sunulmaz. Yetkili görüntüleyici ve kısa süreli erişim kullan. | Orijinal indirme düğmesi ve çevrimdışı kopya kapalı. Görüntülenen sayfada izinli filigran bulunur. |
| İzinli çevrimdışı paket | Özgün içerikten bağımsız, açıkça izin verilmiş öğrenme paketi. | Yalnız bu sürüm saklanır. Son tarihten sonra çevrimiçi yenileme gerekir. |
| İzinli PDF veya föy | İzinli çıktı sunucuda oluşturulur. | Her sayfanın üst bilgisine ve hafif filigranına “Beyza · Kişisel çalışma kopyası · [kopya kodu]” işle. Özgün dosyaya erişim açma. |
| YouTube | Resmî oynatıcı veya bağlantı. | Videoyu indirme, yeniden paketleme veya oynatıcının üzerine filigran bindirme. Beyza açıklaması oynatıcının dışında yer alır. |

Filigran isim, telefon veya okul içermez. Kopya kodu rastgele ve kişisel bilgiden bağımsızdır. Banner yalnız CSS ile eklenirse dışarı çıkan PDF’de kalmaz. İzinli dosyada sunucu çıktısının parçası olmalıdır. Okunabilirliği ve sözcük seçimini koru. Kullanıcıya ekranda gösterilen içeriğin ikinci kamerayla kaydedilmesini veya her türlü yeniden paylaşımını kesin olarak engelleme sözü verme. Tamamen çevrimdışı cihaza anında erişim iptali de garanti edilemez.

Platform başvuruları [YouTube geliştirici politikaları](https://developers.google.com/youtube/terms/developer-policies/) ve [resmî oynatıcı](https://developers.google.com/youtube/iframe_api_reference) üzerinden doğrulanır.
