import {test,expect,Page,Browser} from '@playwright/test'
import {DatabaseSync} from 'node:sqlite'
// Hemid yerel ürün kontrolleri · kısmi kalan AT59, AT66, AT67, AT71, AT72, AT81 koşulları. Sentetik hesaplar.
test.beforeEach(async({page})=>page.setDefaultTimeout(6500))
const button=(p:Page,name:string)=>p.getByRole('button',{name,exact:true})
const link=(p:Page,name:string)=>p.getByRole('link',{name,exact:true})
async function submitSignup(p:Page){
 for(let i=0;i<3;i++){
  await p.getByRole('button',{name:'Hesap oluştur',exact:true}).click()
  const done=p.getByRole('button',{name:'Kodu sakladım',exact:true}),limit=p.getByRole('alert').filter({hasText:/sn\.$/})
  await expect(done.or(limit)).toBeVisible()
  if(await done.isVisible()){await done.click();return}
  test.info().setTimeout(test.info().timeout+70000)
  await p.waitForTimeout((Number((await limit.innerText()).match(/(\d+) sn/)?.[1])||10)*1000+500)
 }
 throw Error('Kayıt sınırı aşılmadı')
}
async function signup(p:Page,name='Deneme'){
 const email=crypto.randomUUID()+'@example.invalid'
 await link(p,'Hesap oluştur').click()
 await p.getByLabel('Görünen ad').fill(name)
 await p.getByLabel('E-posta').fill(email)
 await p.locator('input[name=password]').fill('Test12345')
 await submitSignup(p)
 return email
}
// Yalnız yerel test sunucusunun sentetik verisinde rol verir.
function promote(email:string,role:string,institution='Örnek Okul'){
 const db=new DatabaseSync(process.env.BEYZA_DATA+'/beyza.sqlite')
 db.prepare('UPDATE users SET role=?,until=?,institution=? WHERE email=?').run(role,Math.floor(Date.now()/1000)+900,institution,email)
 db.close()
}
async function member(browser:Browser,path:string,role?:string){
 const ctx=await browser.newContext({locale:'tr-TR'}),p=await ctx.newPage()
 p.setDefaultTimeout(6500)
 await p.goto(path)
 const email=await signup(p,role||'Öğrenci')
 if(role){promote(email,role);await p.reload()}
 return p
}
async function startExam(p:Page){
 await p.goto('/exams')
 await p.getByRole('combobox',{name:'Soru sayısı'}).selectOption('2')
 await button(p,'Başla').click()
 await expect(p).toHaveURL(/\/exams\?id=/)
}

test('AT59 studio upload, review queue and appeal prompts work end to end',async({browser})=>{
 const t=await member(browser,'/studio','teacher')
 await expect(t.getByRole('heading',{name:'Eğitimci stüdyosu'})).toBeVisible()
 await t.getByRole('combobox',{name:'Tür'}).selectOption('Makale')
 await t.getByLabel('Başlık').fill('Oranlar')
 await t.getByLabel('Ders',{exact:true}).fill('Matematik')
 await t.getByLabel(/Dosyadan metin ekle/).setInputFiles({name:'oran.txt',mimeType:'text/plain',buffer:Buffer.from('Oran iki çokluğun karşılaştırmasıdır.')})
 await expect(t.getByText('Metni kontrol et.')).toBeVisible()
 await expect(t.getByLabel(/Metin · bölümleri/)).toHaveValue('Oran iki çokluğun karşılaştırmasıdır.')
 await t.getByLabel('Yazar, kaynak ve hak dayanağı').fill('Özgün çalışma')
 await t.getByLabel('Görüntüleme').check()
 await button(t,'İncelemeye gönder').click()
 await expect(t.getByText('İncelemeye gönderildi.')).toBeVisible()
 await expect(t.getByText('Oranlar · İncelemede · v1')).toBeVisible()
 const r=await member(browser,'/studio','reviewer')
 r.on('dialog',d=>d.accept('Hak ve doğruluk kontrol edildi'))
 const card=r.locator('article').filter({hasText:'Oranlar · İncelemede'})
 await card.getByRole('button',{name:'Onayla'}).click()
 await expect(r.getByText('Oranlar · Yayında · v1')).toBeVisible()
 await t.reload()
 await expect(t.getByText('Oranlar · Yayında · v1')).toBeVisible()
 const s=await member(browser,'/exams')
 s.on('dialog',d=>d.accept('Seçenekler belirsiz'))
 await startExam(s)
 await button(s,'Teslim et').click()
 await button(s,'Onayla').click()
 await expect(s.getByText(/doğru · \d+ yanlış · \d+ boş/)).toBeVisible()
 await s.getByRole('button',{name:'İtiraz et'}).first().click()
 await expect(s.getByText('İncelemede').first()).toBeVisible()
 await r.goto('/exams')
 await expect(r.getByText('İtiraz · Seçenekler belirsiz')).toBeVisible()
 for(const p of [t,r,s])await p.context().close()
})

test('AT66 touch selection opens the selected text',async({browser})=>{
 const ctx=await browser.newContext({locale:'tr-TR',hasTouch:true,viewport:{width:390,height:800}}),p=await ctx.newPage()
 await p.goto('/resources/RK01')
 await signup(p)
 const reading=p.locator('.reading')
 await reading.evaluate(e=>{const r=document.createRange(),n=e.firstChild!;r.setStart(n,0);r.setEnd(n,10);const s=getSelection()!;s.removeAllRanges();s.addRange(r)})
 await reading.dispatchEvent('touchend')
 await expect(p.getByLabel('Metin seç veya kaynağa soru sor')).toHaveValue(/\S/)
 await ctx.close()
})

test('AT67 Turkish as the studied language with English explanations',async({page:p})=>{
 await p.goto('/languages')
 await signup(p)
 await p.getByRole('combobox',{name:'Öğrenilen dil'}).selectOption('Türkçe')
 await p.getByRole('combobox',{name:'Açıklama dili'}).selectOption('İngilizce')
 await expect(p.locator('.flash span[dir=auto]')).toHaveText('kitap')
 await p.getByRole('combobox',{name:'Etkinlik'}).selectOption('Boşluk doldurma')
 await p.getByLabel('Yanıt').fill('Bir')
 await button(p,'Kontrol et').click()
 await expect(p.getByRole('status').filter({hasText:'Doğru!'})).toBeVisible()
 await expect(p.locator('.tile')).toHaveCount(1)
})

test('AT71 AT72 exam answers survive a network cut and a reload; results offer next steps',async({page:p,context})=>{
 await p.goto('/exams')
 await signup(p)
 await startExam(p)
 const first=p.locator('.glass').filter({has:p.locator('h2')}).first()
 await context.setOffline(true)
 await first.locator('button.choice').first().click()
 await expect(p.getByRole('alert')).toContainText('Bağlantı kesildi')
 await expect(button(p,'Kayıtlı yanıtları kontrol et')).toBeVisible()
 await context.setOffline(false)
 await button(p,'Kayıtlı yanıtları kontrol et').click()
 await expect(first.locator('button.choice[aria-pressed=true]')).toHaveCount(0)
 await first.locator('button.choice').first().click()
 await expect(first.locator('button.choice[aria-pressed=true]')).toHaveCount(1)
 await p.reload()
 await expect(p.locator('.glass').filter({has:p.locator('h2')}).first().locator('button.choice[aria-pressed=true]')).toHaveCount(1)
 await expect(p.locator('.choice.right')).toHaveCount(0)
 await button(p,'Teslim et').click()
 await button(p,'Onayla').click()
 await expect(p.getByText(/\d+ doğru · \d+ yanlış · 1 boş/)).toBeVisible()
 await expect(p.getByText(/Doğru yanıt ·/).first()).toBeVisible()
 await expect(link(p,'Alternatif kaynaklara bak')).toBeVisible()
 await button(p,'Yeni deneme').click()
 await expect(p.getByRole('heading',{name:'Ücretsiz sınavlar'})).toBeVisible()
 await expect(p.getByRole('button',{name:/Sonuç · \d+ doğru/})).toBeVisible()
})

test('AT81 expired package and full storage are shown separately',async({page:p})=>{
 await p.goto('/resources/RK01')
 await signup(p)
 await p.evaluate(()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k:string,v:string){if(k==='beyza-package')throw new DOMException('dolu','QuotaExceededError');return o.call(this,k,v)}})
 await button(p,'Çevrimdışı çalışmaya hazırla').click()
 await button(p,'Cihaza kaydet').click()
 await expect(p.getByText('Cihazda yeterli alan yok.')).toBeVisible()
 await p.reload()
 await button(p,'Çevrimdışı çalışmaya hazırla').click()
 await button(p,'Cihaza kaydet').click()
 await expect(p.getByText('Paket hazır.')).toBeVisible()
 await p.evaluate(()=>{const x=JSON.parse(localStorage.getItem('beyza-package')!);x.expires=1;localStorage.setItem('beyza-package',JSON.stringify(x))})
 await p.goto('/offline')
 await expect(p.getByText('Paketin süresi doldu. Yeniden hazırla.')).toBeVisible()
 await button(p,'Paketi kaldır').click()
 await button(p,'Onayla').click()
 await expect(p.getByText('Bu cihazda sana ait paket yok.',{exact:false})).toBeVisible()
})
