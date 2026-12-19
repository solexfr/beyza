const fs=require('node:fs')
const path=require('node:path')
const {createWorker}=require('tesseract.js')
async function main(){
 const langs=['tur','eng','ara']
 const folder=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'beyza-ocr-'))
 let worker
 try{
 for(const code of langs){
 const dir=path.dirname(require.resolve('@tesseract.js-data/'+code))
 const file=code+'.traineddata.gz'
 fs.copyFileSync(path.join(dir,'4.0.0_best_int',file),path.join(folder,file))
 }
 const chunks=[]
 for await(const chunk of process.stdin)chunks.push(chunk)
 worker=await createWorker(langs.join('+'),1,{langPath:folder,cacheMethod:'none'})
 const {data:{text,confidence}}=await worker.recognize(Buffer.concat(chunks))
 process.stdout.write(JSON.stringify({text,confidence}))
 }finally{
 await worker?.terminate()
 for(const code of langs){const f=path.join(folder,code+'.traineddata.gz');if(fs.existsSync(f))fs.unlinkSync(f)}
 fs.rmdirSync(folder)
 }
}
main().catch(()=>process.exit(1))
