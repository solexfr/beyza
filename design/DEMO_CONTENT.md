# soru.ai | Turkish interface and complete local lessons

Use only the [five Markdown guides](DEMO_UI.md) and eight sticker PNGs. The original code, other assets and server are unavailable. Any screenshots are optional. Use these strings verbatim. Keep Turkish characters, capitalization, punctuation, the centered dot and the single English overview sentence. Braces denote values to substitute. The [UI guide](DEMO_UI.md) supplies the shortcut list, model rows, colors, sizes and navigation. The [motion guide](DEMO_MOTION.md) supplies every delay.

## Persistent controls

| Location | Visible content and accessible names |
|---|---|
| Center | Region `Öğrenmeye başla`. In dark mode the theme action is `Açık temaya geç`. In light mode it is `Koyu temaya geç`. These two names are screen-reader labels only. Balance `{credits} kredi` is a polite live region. Use `Günlük ödül` then `+10 kredi alındı`. |
| Left | Region and title `Kaynaklar`. Close `Kaynakları kapat`. Opener `Kaynaklar` named `Kaynakları aç`. Buttons `Kaynak` and `Not`. |
| Empty left | File icon, bold `Kaynaklarınız burada görünecek`, paragraph `Dosya veya not ekleyin. Kaynaklarınızla ilgili sorular sorun ya da yeni içerikler oluşturun.`, then `Dosyaları buraya bırakın veya kaynak ekleyin.` Underline and activate only `kaynak ekleyin`. |
| Right | Region and title `Kısayollar`. Close `Kısayolları kapat`. Opener `Kısayollar` named `Kısayolları aç`. Use each tool's visible label as its tooltip. Mobile veil name `Paneli kapat`. |
| Empty right | Wand, bold `Oluşturduğunuz içerikler burada görünecek`, paragraph `Kaynak ekledikten sonra sesli özet, çalışma rehberi, zihin haritası ve daha fazlasını oluşturabilirsiniz.` Keep this below the tools even after creating a lesson. |

## Attachments and speech

- Accept multiple .pdf, .png, .jpg, .jpeg, .txt and .md files. Validate each actual MIME type against `application/pdf`, `image/png`, `image/jpeg`, `text/plain` and `text/markdown`. Reject the whole incoming batch on any failure in the order below. Append accepted files in selection order and clear the notice. Reset the file picker so reselecting a file works. Clear the drag highlight on drop or when leaving the panel itself.
- Replace the empty left state with one row per file. Show file icon, original filename, and a close button named `{filename} dosyasını kaldır`. Remove just that row. Restore the empty state when the list is empty.
- Modal name `Yeni not`. Autofocus the required textarea named `Not` with placeholder `Notunuzu yazın`. `İptal` closes without saving. Disable `Kaydet` for whitespace or ten files. Save the original text as `Not {N}.txt` with MIME `text/plain` where N equals current total plus one. Clear the draft after saving.
- Starting dictation closes the menu. Recognize one utterance with Turkish locale, no continuous listening and no interim results. From the first changed result onward, trim each final top transcript, discard empty pieces, join with a space. Insert a space before the appended text only if the existing topic ends in a non-space character. Clear the notice on success. Reset listening on error or end.
- Show notices in small status text under the resource area and under the subject form when present. Navigation clears notices. Subject submission immediately enters the next screen and marks pending attachments accepted asynchronously in memory. Track each file object once per session. An upload failure leaves it pending for the next submission. No simulation needs a remote service.

| Condition | Exact status |
|---|---|
| Unsupported MIME type | PDF, PNG, JPG, TXT ve MD dosyaları ekleyebilirsiniz. |
| Any file over 20 × 1024 × 1024 bytes | Dosya başına sınır 20 MB. |
| More than 10 files including existing ones | En fazla 10 dosya ekleyebilirsiniz. |
| Upload failure | Dosyalar yüklenemedi. |
| Speech API unavailable | Bu tarayıcı sesle yazmayı desteklemiyor. |
| Listening | Dinliyorum… |
| Permission denied | Mikrofon izni verilmedi. |
| Other recognition error | Sesle yazarken bir hata oluştu. |
| Start failed | Sesle yazma başlatılamadı. |

## Center screens in reading order

1. Home enters as `Beyza` and settles to `Bugün ne öğrenelim?`. Then `Öğrenme modu` and `Değerlendirme modu`. A new mode or shortcut clears the topic, closes the mobile drawer, resets the attempt and starts the seven-second wait. Only leaving home triggers a sticker fall.
2. Thinking status has a sparkle and `Beyza düşünüyor`. The subject screen has a small mode name, replaced by `Bilgi kartları` or `Özet` for the corresponding direct shortcut. Heading `Hangi konuyu öğrenelim?` for learning or `Hangi konuda test hazırlayalım?` for assessment. Left button `Konu ayarları` announces expanded state. Input name `Konu adı`, placeholder `Konu adını yazın`, submit name `Devam et`. Settings begin with `Sesle yaz` or `Dinlemeyi durdur`, then `Yapay zekâ modeli` and the [four rows](DEMO_UI.md#state-and-interactions). Default `Otomatik`. Selecting a model closes the menu and persists through in-page navigation.
3. Formats use the trimmed topic as heading and three rows in order, `Bilgi kartları`, `Özet`, `Önemli noktalar`. Summary and key points use a small format name above the topic heading. Summary uses the matching paragraph below. Key points use all three question-answer pairs as bullets, each with a bold question followed by a space and plain answer.
4. Cards show `{topic} · {position} / {count}` starting at 1. Show the question above `Yanıtı görmek için tıklayın`. On the reverse show the answer above `Soruyu görmek için tekrar tıklayın`. Name the button `{question} Yanıtı göster` or `{answer}. Soruyu göster`. Set pressed when flipped. `Önceki` is disabled on the first card. `Sonraki` becomes `Başa dön` on the last and wraps to 1.
5. Matched assessment shows `{topic} · Test` and `{position}. {question}`. Use the answer order below. On selection lock choices, outline the correct option green, and outline a selected wrong option red. Status reads `Doğru!` or `Doğru yanıt: {answer}`. Continue with `Sonraki soru` or `Sonucu gör` on the last.
6. Unmatched assessment uses `{topic} · Öz değerlendirme` and the same question numbering. Textarea name `Yanıt`, placeholder `Yanıtınızı yazın`. Enable `Yanıtı değerlendir` after a nonblank response. On submission disable the field, hide that button and show the answer rubric as status. Both `Bildim` and `Tekrar çalışmalıyım` advance or finish. Only the first adds a point.
7. Completion replaces the quiz with `Beyza düşünüyor`, a skeleton named `Beyza düşünüyor` followed by `AI overview demo text is happening in this screen` and the `Tekrar çöz` button. Keep the label through streaming. The score is stored privately in the element's `data-score` attribute and never printed. Retry starts question 1 at zero immediately.
8. Outside the activity, thinking and subject show only `Ana sayfa`. Formats and test including completion show `Konuyu değiştir` then `Ana sayfa`. Results and cards show `Seçeneklere dön` then `Ana sayfa`. Changing the topic keeps its previous text editable. Returning home clears it. Navigation resets score, item index, answer, written response, tilt and flip.

## Ordered lesson bank

Use the first group whose pattern occurs anywhere in the trimmed topic lowercased with locale `tr-TR`. In `istanbul.*fet` the middle wildcard means any intervening characters. Keep the original spelling on screen. Use rows in order. For a three-question test display the options in the following order. Award one point per correct answer.

| Question | First option | Second option | Third option |
|---|---|---|---|
| 1 | Distractor 1 | Answer | Distractor 2 |
| 2 | Distractor 1 | Distractor 2 | Answer |
| 3 | Answer | Distractor 1 | Distractor 2 |

### 1. Kesirler

Match any of `kesir`, `kesr`, `fraction`.

Kesir, bir bütünün eş parçalarından kaçının alındığını ifade eder. Örneğin dört eş dilimin üçü 3/4 olarak yazılır.

| Question | Answer | Distractor 1 | Distractor 2 |
|---|---|---|---|
| 3/4 kesrinde pay neyi gösterir? | Alınan üç parçayı | Dört eş parçanın tamamını | Kalan bir parçayı |
| 1/5 + 2/5 kaçtır? | 3/5 | 3/10 | 2/25 |
| Hangi kesir 1/2 ile eş değerdir? | 4/8 | 2/3 | 3/8 |

### 2. Fotosentez

Match any of `fotosentez`, `photosynthesis`.

Bitkiler fotosentez sırasında ışık enerjisini kullanarak su ve karbondioksitten şeker üretir. Bu süreçte oksijen açığa çıkar.

| Question | Answer | Distractor 1 | Distractor 2 |
|---|---|---|---|
| Fotosentezin enerji kaynağı nedir? | Işık | Toprak | Oksijen |
| Bitki fotosentez için havadan hangi gazı alır? | Karbondioksit | Oksijen | Azot |
| Bitki hücresinde fotosentez nerede gerçekleşir? | Kloroplastta | Çekirdekte | Ribozomda |

### 3. Matematik

Match any of `denklem`, `cebir`, `algebra`, `matematik`.

Bir denklemi çözerken eşitliğin iki tarafına da aynı işlemi uygulayarak bilinmeyeni yalnız bırakırız. Bulduğumuz değeri yerine yazarak sonucu kontrol edebiliriz.

| Question | Answer | Distractor 1 | Distractor 2 |
|---|---|---|---|
| x + 7 = 15 ise x kaçtır? | 8 | 22 | 7 |
| 3x = 18 denkleminde x nasıl yalnız bırakılır? | İki tarafı 3’e bölerek | İki taraftan 3 çıkararak | İki tarafı 3 ile çarparak |
| 2x − 4 = 10 ise x kaçtır? | 7 | 3 | 14 |

### 4. Hücre

Match any of `hücre`, `mitoz`, `biyoloji`.

Hücre canlıların temel yapı birimidir. Hücre zarı madde alışverişini düzenler. Ökaryot hücrelerde çekirdek, kalıtsal bilginin büyük kısmını taşır.

| Question | Answer | Distractor 1 | Distractor 2 |
|---|---|---|---|
| Hücreye madde giriş çıkışını ne düzenler? | Hücre zarı | Ribozom | Çekirdek |
| Protein sentezi nerede gerçekleşir? | Ribozomda | Kofulda | Hücre duvarında |
| Mitoz ve sitoplazma bölünmesi sonunda kaç hücre oluşur? | 2 | 4 | 8 |

### 5. Gezegenler

Match any of `güneş sistemi`, `gezegen`, `solar system`.

Güneş Sistemi, Güneş ve onun çevresinde dolanan gök cisimlerinden oluşur. Sekiz gezegenden Güneş’e en yakın olanı Merkür, en uzak olanı Neptün’dür.

| Question | Answer | Distractor 1 | Distractor 2 |
|---|---|---|---|
| Güneş’e en yakın gezegen hangisidir? | Merkür | Venüs | Mars |
| Güneş Sistemi’nin en büyük gezegeni hangisidir? | Jüpiter | Satürn | Dünya |
| Dünya’nın doğal uydusu hangisidir? | Ay | Güneş | Venüs |

### 6. Osmanlı

Match any of `osmanlı`, `istanbul.*fet`, `tarih`.

Osmanlı Beyliği, Osman Bey döneminde Anadolu’nun kuzeybatısında ortaya çıktı. Bursa ve Edirne’den sonra İstanbul, 1453’teki fetihle devletin merkezi oldu.

| Question | Answer | Distractor 1 | Distractor 2 |
|---|---|---|---|
| Osmanlı Beyliği adını kimden alır? | Osman Bey | Orhan Bey | Yıldırım Bayezid |
| İstanbul hangi yıl fethedildi? | 1453 | 1071 | 1517 |
| İstanbul’u fetheden padişah kimdir? | II. Mehmet | II. Murat | I. Selim |

### 7. All other topics

“{topic}” için kendi özetinizi oluşturun. Önce konuyu bir cümleyle tanımlayın. Ardından iki temel kavramı ilişkilendirin ve bir örnekle tamamlayın.

| Question | Answer or self-assessment rubric |
|---|---|
| “{topic}” konusunu tek cümleyle nasıl tanımlarsınız? | Tanımınızı kontrol edin. Konunun ait olduğu alanı ve onu benzerlerinden ayıran bir özelliği belirtin. |
| Bu konuyla ilgili iki temel kavram nasıl bağlantılıdır? | İki kavramı ayrı ayrı açıklayın ve aralarındaki ilişkiyi bir örnekle gösterin. |
| Bu konuyu günlük hayatta nerede kullanabilirsiniz? | Somut bir durum seçin. Öğrendiğiniz bilgiyi nasıl uyguladığınızı ve sonucu açıklayın. |
