"""Local, provider-independent routing for urgent messages."""
import re
import unicodedata

def urgent(text):
    t = unicodedata.normalize('NFKD', text.casefold()).translate(str.maketrans("ıə","ie"))
    t = "".join(ch for ch in t if not unicodedata.combining(ch))
    t = re.sub(r"[^\w]+"," ",t)
    return bool(re.search(
        r"kendime zarar|intihar|olmek istiy|acil tehlike|hayatim tehlikede|beni oldur|"
        r"ozume (?:zerer|qesd|xesaret)|ozumu oldur|olmek istey|heyatim tehlukede|meni oldur|"
        r"\b(?:suicid\w*|self harm|(?:hurt|harm|kill|cut) myself|want to die|end my life|in immediate danger)\b|"
        r"انتحار|اذي نفسي|اقتل نفسي|اريد الموت|حياتي في خطر",t))

def card(language):
    return {
        "Azərbaycanca":"Təhlükədəsənsə, dərhal yerli təcili yardım xidmətinə müraciət et. İndi etibar etdiyin bir böyüyə xəbər ver və tək qalma. Bu söhbət təcili yardım xidməti deyil.",
        "İngilizce":"If you are in danger, contact local emergency services now. Tell a trusted adult immediately and stay with someone. This chat is not an emergency service.",
        "Arapça":"إذا كنت في خطر فاتصل بالطوارئ المحلية الآن. أخبر شخصًا بالغًا تثق به فورًا ولا تبق وحدك. هذه المحادثة ليست خدمة طوارئ.",
    }.get(language,"Şu anda acil bir tehlike varsa Türkiye’de 112’yi ara. Güvendiğin bir yetişkinden hemen yardım iste. Bu kutu acil yardım hattı değildir.")
