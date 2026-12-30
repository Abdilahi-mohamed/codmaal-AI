import {defineConfig,loadEnv} from 'vite'
import {networkInterfaces} from 'node:os'
import {fileURLToPath} from 'node:url'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import {VitePWA} from 'vite-plugin-pwa'
// Use the mobile backend only when its address belongs to this machine.
const frontend=fileURLToPath(new URL('../frontend/',import.meta.url))
const api=loadEnv('development',frontend,'EXPO_PUBLIC_API_URL').EXPO_PUBLIC_API_URL
const local=Object.values(networkInterfaces()).flat().filter(i=>i.family==='IPv4'&&!i.internal)
const target=local.some(i=>api==='http://'+i.address+':4000/api')?api.slice(0,-4):'http://127.0.0.1:4000'

export default defineConfig({plugins:[react(),tailwind(),VitePWA({
  registerType:'autoUpdate',manifest:{name:'Codmaal AI Admin',short_name:'Admin',display:'standalone',start_url:'/',theme_color:'#0a0a0a',background_color:'#0a0a0a',
    icons:[{src:'/mark.svg',sizes:'any',type:'image/svg+xml'}]},
  workbox:{globPatterns:['**/*.{js,css,html,woff2,svg}'],navigateFallbackDenylist:[/^\/api\//]}
})],server:{proxy:{'/api':target}}})
