import {defineConfig} from 'vite'
export default defineConfig({server:{host:'127.0.0.1',proxy:Object.fromEntries(['/api','/health','/ready'].map(p=>[p,{target:'http://127.0.0.1:8000',headers:{origin:'http://127.0.0.1:8000'}}]))}})
