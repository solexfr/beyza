import {defineConfig} from '@playwright/test'
// BEYZA_URL verilirse (ör. Docker: http://127.0.0.1:8000) testler çalışan sunucuya gider, yerel sunucu başlatılmaz.
const external=process.env.BEYZA_URL
// Yerel sunucunun veri dizini; testler rol atamak için okur.
const data=process.env.BEYZA_DATA||(process.env.BEYZA_DATA='.local/browser-'+Date.now())
export default defineConfig({
 testDir:'./tests',testMatch:'*.spec.ts',workers:1,timeout:45000,expect:{timeout:8000},
 use:{baseURL:external||'http://127.0.0.1:8180',channel:process.env.BEYZA_BROWSER||'msedge',locale:'tr-TR'},
 webServer:external?undefined:{command:(process.platform==='win32'?'.venv\\Scripts\\python.exe':'.venv/bin/python')+' -m uvicorn server.main:app --port 8180 --no-access-log',url:'http://127.0.0.1:8180/ready',env:{BEYZA_ORIGIN:'http://127.0.0.1:8180',DATA_DIR:data,OPENAI_API_KEY:'',ANTHROPIC_API_KEY:'',SUPPORT_AI:'false'}}
})
