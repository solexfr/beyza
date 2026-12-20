"""Original Turkish summaries for SUPPORT. No student data is sent to reference sites."""
from .chat_guard import normalize

# (attribution, canonical source, short evidence note)
FOUNDATIONS = (
    ("Spielman, Jenkins & Lovett, OpenStax Psychology 2e §14.4",
     "https://openstax.org/books/psychology-2e/pages/14-4-regulation-of-stress",
     "Stresle baş ederken durumun değiştirilebilir yönleriyle duygusal yükünü ayır. Öğrencinin şu anda hangisine destek istediğini sor."),
    ("Noba, Introduction to Psychology: The Full Noba Collection",
     "https://nobaproject.com/textbooks/introduction-to-psychology-the-full-noba-collection",
     "Sosyal destek dinleme, birlikte düşünme veya somut yardım olabilir. Kiminle güvende hissettiğini isim istemeden sorabilirsin."),
    ("Biswas-Diener & Diener (ed.), Discover Psychology 2.0, Functions of Emotions",
     "https://open.umn.edu/opentextbooks/textbooks/227",
     "Duygular dikkati ve davranışı etkileyebilir. Öğrencinin duygusunu onun sözleriyle yansıt ve yorumunun doğru olup olmadığını kontrol et."),
    ("UNESCO, Guidance for generative AI in education and research (2023)",
     "https://doi.org/10.54675/EWZM9535",
     "Yaşa uygun ve kapsayıcı dil kullan. Kimlik bilgisi veya özel ayrıntı isteme. Karar öğrencide kalsın. İnsan desteğini ikame etme."),
)
MATH = (
    ("Barroso vd. (2021)", "https://doi.org/10.1037/bul0000307",
     "Matematik kaygısı ile başarı grup düzeyinde ters ilişkilidir. Tek bir öğrencinin yeteneğini veya nedenselliği bu ilişkiden çıkarma."),
    ("Caviola vd. (2022)", "https://doi.org/10.1007/s10648-021-09618-5",
     "Genel sınav kaygısı ve matematiğe özgü kaygıyı ayırt etmek için zorlanmanın hangi durumda ortaya çıktığını anlamaya çalış."),
    ("Zhang, Zhao & Kong (2019)", "https://doi.org/10.3389/fpsyg.2019.01613",
     "İlişki görev ve eğitim düzeyine göre değişebilir. Bir sınav deneyimini bütün derslere genelleme."),
    ("Working Memory and Its Mediating Role (2022)", "https://doi.org/10.3389/fpsyg.2021.798090",
     "Çalışma belleği olası etkenlerden biridir. Öğrenci adımları aklında tutamadığını söylüyorsa bir ara adımı kâğıda yazmayı önerebilirsin. Bellek sorunu tanısı koyma."),
)
MOTIVATION = (
    ("Ryan & Deci (2000)", "https://pubmed.ncbi.nlm.nih.gov/11392867/",
     "Seçim yapabilme, yeterlik hissi ve aidiyeti gözet. Öğrenciye ulaşabileceği küçük bir adımı seçme fırsatı ver."),
    ("Deci & Ryan, The What and Why of Goal Pursuits (2000)", "https://doi.org/10.1207/S15327965PLI1104_01",
     "Hedefin öğrenci için kişisel anlamını ve kendi isteğiyle mi dış baskıyla mı hareket ettiğini yargılamadan keşfet."),
    ("Yeager vd. (2019)", "https://doi.org/10.1038/s41586-019-1466-y",
     "Gelişim odaklı yaklaşımın etkisi okul ve akran ortamına göre değişebilir. Başarı sözü verme ve tüm sorumluluğu öğrenciye yükleme."),
    ("Dweck & Yeager (2019)", "https://doi.org/10.1177/1745691618804166",
     "Bir hatayı değişmez bir özellik gibi yorumlama. Salt çaba övgüsü yerine yeni strateji, geri bildirim veya yardım alma seçeneği sun."),
)
LEARNING = (
    ("Dunlosky vd. (2013)", "https://doi.org/10.1177/1529100612453266",
     "Çalışma düzeni sorulduğunda kısa aralıklı tekrar oturumları veya kitaba bakmadan hatırlayıp kontrol etmeyi öner. Bu modda test üretme."),
)
TOPICS = (
    (MATH, ("matematik","riyaziyyat","math","hesap","islem","denklem","kesir","sayisal","sinav","imtahan","exam","رياضيات","امتحان")),
    (MOTIVATION, ("motiv","hedef","meqsed","isteksiz","heves","ertele","texire","isteyim","istemiy","istemir","basar","ugur","bacar","yapam","yetersiz","baski","zorlan","kariyer","karyera","goal","fail","pressure","حافز","هدف")),
    (LEARNING, ("calis","oyren","oxu","ders","ezber","aralikli","unut","yaddas","tekrar","study","learn","forget","sinav","imtahan","exam","دراس","مذاكر")),
)

def support_guidance(message=None,history=()):
    # Live has no transcript at session setup. Include all topics for the model to select.
    text=normalize(" ".join([*(pair[0] for pair in history[-2:]),message or ""]))
    selected=list(FOUNDATIONS)
    for group,words in TOPICS:
        if message is None or any(word in text for word in words):
            selected.extend(group)
    if len(selected)==len(FOUNDATIONS):
        selected.extend(MOTIVATION)
    return (
        " Aşağıdaki kaynak notlarından yalnız öğrencinin anlattığı duruma uygun olanı kullan. "
        "Önce dinle, belirsizlikte tek kısa soru sor. Acil güvenlik talimatları her zaman önceliklidir. "
        "Grup bulgularını kişisel tanıya, risk puanına ya da öğrenci profiline dönüştürme. "
        "Kaynakları listeleme. Dayanak sorulursa yalnız kullandığın kaynağın adını ver, alıntı veya veri uydurma.\n"
        + "\n".join(f"- {name} — {note}" for name,_,note in selected)
    )
