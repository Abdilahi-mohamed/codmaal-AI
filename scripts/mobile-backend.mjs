import {networkInterfaces} from 'node:os'
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {once} from 'node:events'
import {readFile,writeFile} from 'node:fs/promises'

const env=process.env
const mobileEnv={...env}
for(const name of Object.keys(mobileEnv)){
  if(/^(JWT_SECRET$|OPENROUTER_|MONGODB_|PLATFORM_ADMIN_)/i.test(name))delete mobileEnv[name]
}
process.loadEnvFile(fileURLToPath(new URL('../backend/.env',import.meta.url)))
const ips=Object.values(networkInterfaces()).flat().filter(n=>n.family==='IPv4'&&!n.internal&&
  /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address)).map(n=>n.address)
const host=ips.includes(env.CODMAAL_LAN_IP)?env.CODMAAL_LAN_IP:ips.length===1?ips[0]:null
if(!host||env.NODE_ENV==='production'||!env.MONGODB_URI){
  console.error('Check private Wi-Fi and MONGODB_URI. Use development mode.')
  process.exit(1)
}
env.HOST=host
env.ALLOW_MEMORY='false'
const file=new URL('../frontend/.env.development.local',import.meta.url)
const base='http://'+host+':'+(env.PORT||4000)+'/api'
try{
  console.log('Connecting to MongoDB...')
  const {server,app}=await import('../backend/src/index.js')
  if(!server.listening)await once(server,'listening')
  const health=await (await fetch(base+'/health',{signal:AbortSignal.timeout(5000)})).json()
  if(!health.ok||!health.persistent)throw Error('Health check failed')
  const port=server.address().port
  const admin=app.listen(port,'127.0.0.1')
  admin.on('error',error=>console.warn('Loopback listener:',error.code,'Use the MongoDB admin panel at',base.slice(0,-4)))
  admin.on('listening',()=>console.log('Admin: http://127.0.0.1:'+port))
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
  console.log('Capabilities:',{openrouter:health.ai,stt:health.stt,tts:health.tts})
}catch(e){
  const codes=new Set([...e.reason?.servers?.values()??[]]
    .map(({error})=>error?.cause?.code||error?.code||error?.name).filter(Boolean))
  console.error('Backend startup failed:',e.syscall||e.name,e.code,...codes,'Check MongoDB, Wi-Fi and port availability.')
  process.exit(1)
}
