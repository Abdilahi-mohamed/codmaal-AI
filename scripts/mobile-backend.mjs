import {networkInterfaces} from 'node:os'
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {once} from 'node:events'
import {readFile,writeFile} from 'node:fs/promises'
import {interpret} from '../backend/src/modules/ai/openrouter.js'

const env=process.env
const mobileEnv={...env}
for(const name of Object.keys(mobileEnv)){
  if(/^(OPENROUTER_|MONGODB_|PLATFORM_ADMIN_TOKEN$)/i.test(name))delete mobileEnv[name]
}
process.loadEnvFile(fileURLToPath(new URL('../backend/.env',import.meta.url)))
const ips=Object.values(networkInterfaces()).flat().filter(n=>n.family==='IPv4'&&!n.internal&&
  /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address)).map(n=>n.address)
const host=ips.includes(env.CODMAAL_LAN_IP)?env.CODMAAL_LAN_IP:ips.length===1?ips[0]:null
if(!host||env.NODE_ENV!=='development'||!env.MONGODB_URI||!env.OPENROUTER_API_KEY){
  console.error('Check private Wi-Fi, NODE_ENV=development, MONGODB_URI and OPENROUTER_API_KEY.')
  process.exit(1)
}
env.HOST=host
env.ALLOW_MEMORY='false'
const file=new URL('../frontend/.env.development.local',import.meta.url)
const base='http://'+host+':'+(env.PORT||4000)+'/api'
async function checkAI(){
  try{
    const result=await interpret('Kharash 10 koronto',{inventory:[],customers:[],suppliers:[]},['expense'])
    console.log(result.action==='expense'&&result.amount===10?'OpenRouter: OK':'OpenRouter: unexpected response')
  }catch(e){console.error('OpenRouter:',e.message)}
}
try{
  console.log('Connecting to MongoDB...')
  const probe=checkAI()
  const {server}=await import('../backend/src/index.js')
  if(!server.listening)await once(server,'listening')
  const health=await (await fetch(base+'/health',{signal:AbortSignal.timeout(5000)})).json()
  if(!health.ok||!health.persistent)throw Error('Health check failed')
  const old=await readFile(file,'utf8').catch(e=>{if(e.code==='ENOENT')return '';throw e})
  const line='EXPO_PUBLIC_API_URL='+base
  const updated=/^EXPO_PUBLIC_API_URL=/m.test(old)?old.replace(/^EXPO_PUBLIC_API_URL=.*$/m,line):old.trimEnd()+'\n'+line+'\n'
  if(updated!==old)await writeFile(file,updated)
  console.log('Mobile API:',base,'- Reload Expo Go. Use test data only on HTTP.')
  if(process.argv.includes('--ios')&&process.platform==='win32'){
    const ios=spawn('cmd.exe',['/d','/c','START-CODMAAL-IOS.cmd'],{
      cwd:fileURLToPath(new URL('../',import.meta.url)),stdio:'inherit',
      env:{...mobileEnv,EXPO_PUBLIC_API_URL:base}
    })
    ios.on('error',()=>console.error('Expo failed to start. The backend is still running.'))
  }
  await probe
}catch(e){
  console.error('Backend startup failed:',e.code||e.name,'Check MongoDB, Wi-Fi and port availability.')
  process.exit(1)
}
