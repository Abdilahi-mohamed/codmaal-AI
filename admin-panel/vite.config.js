import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import {VitePWA} from 'vite-plugin-pwa'
export default defineConfig({plugins:[react(),tailwind(),VitePWA({
  registerType:'autoUpdate',manifest:{name:'Codmaal AI Admin',short_name:'Admin',display:'standalone',start_url:'/',theme_color:'#0a0a0a',background_color:'#0a0a0a',
    icons:[{src:'/mark.svg',sizes:'any',type:'image/svg+xml'}]},
  workbox:{globPatterns:['**/*.{js,css,html,woff2,svg}'],navigateFallbackDenylist:[/^\/api\//]}
})],server:{proxy:{'/api':'http://localhost:4000'}}})
