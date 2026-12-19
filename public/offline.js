const content=document.querySelector('article')
function put(tag,s){const el=document.createElement(tag);el.textContent=s;content.append(el);return el}
function render(){
 content.replaceChildren()
 try{
 const p=JSON.parse(localStorage.getItem('beyza-package'))
 if(!p||p.owner!==localStorage.getItem('beyza-owner'))return put('p','Bu cihaz için paket hazırlanmadı.')
 if(p.expires*1000<=Date.now())return put('p','Paketin süresi doldu. Çevrimiçi yenile.')
 put('h2',p.title)
 for(const s of p.pages)put('p',s)
 put('h2','Çevrimdışı açıklama')
 put('p',p.glossary)
 put('p',p.exercise)
 if(p.done||p.pending)put('p',p.done?'Eşitlendi':'İlerleme cihazda bekliyor.')
 else put('button','Etkinliği tamamla').onclick=()=>{
 try{if(localStorage.getItem('beyza-owner')!==p.owner||JSON.parse(localStorage.getItem('beyza-package'))?.id!==p.id)return render()
 localStorage.setItem('beyza-package',JSON.stringify({...p,pending:crypto.randomUUID()}));render()}catch{put('p','Kayıt doğrulanamadı.')}}
 put('button','Paketi kaldır').onclick=()=>{if(confirm('Bekleyen ilerleme de silinecek. Emin misin?')){localStorage.removeItem('beyza-package');render()}}
 }catch{content.textContent='Paket okunamadı. Bağlantı kurulduğunda tekrar hazırla.'}
}
render()
window.addEventListener('storage',render)
window.addEventListener('online',()=>location.replace('/offline'))
