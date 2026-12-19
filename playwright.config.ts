import {defineConfig} from '@playwright/test'
export default defineConfig({
 testDir:'./tests',testMatch:'*.spec.ts',workers:1,timeout:45000,expect:{timeout:8000},
 use:{baseURL:'http://127.0.0.1:8180',channel:process.env.BEYZA_BROWSER||'msedge',locale:'tr-TR'},
 webServer:{command:(process.platform==='win32'?'.venv\\Scripts\\python.exe':'.venv/bin/python')+' -m uvicorn server.main:app --port 8180 --no-access-log',url:'http://127.0.0.1:8180/ready',env:{BEYZA_ORIGIN:'http://127.0.0.1:8180',DATA_DIR:'.local/browser-'+Date.now(),OPENAI_API_KEY:'',ANTHROPIC_API_KEY:'',SUPPORT_AI:'false'}}
})

