import {createServer} from 'node:http'
import {randomBytes,createHash} from 'node:crypto'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
const file=new URL('../backend/.env',import.meta.url)
const env=()=>readFileSync(existsSync(file)?file:new URL('../backend/.env.example',import.meta.url),'utf8')
if(/^OPENROUTER_API_KEY=\S+/m.test(env())) throw Error('Already configured. Clear the key first to change it.')
const verifier=randomBytes(48).toString('base64url')
const path='/'+randomBytes(24).toString('hex')
const server=createServer(async(req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1')
  const code=url.searchParams.get('code')
  if(req.method!=='GET'||url.pathname!==path||!code||!server.listening)return res.writeHead(404).end()
  server.close()
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  try{
    const response=await fetch('https://openrouter.ai/api/v1/auth/keys',{method:'POST',
      headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(20000),
      body:JSON.stringify({code,code_verifier:verifier,code_challenge_method:'S256'})})
    const {key}=await response.json()
    if(!response.ok||!/^sk-or-[\w-]+$/.test(key))throw Error()
    const current=env()
    if(/^OPENROUTER_API_KEY=\S+/m.test(current))throw Error()
    writeFileSync(file,current.replace(/^OPENROUTER_API_KEY=.*$/gm,'').trimEnd()+'\nOPENROUTER_API_KEY='+key+'\n',{mode:0o600})
    res.end('Codmaal AI connected. Restart the API.')
  }catch{res.writeHead(502).end('Could not connect. Check network and run setup again.')}
})
server.listen(0,'127.0.0.1',()=>{
  const params=new URLSearchParams({callback_url:'http://127.0.0.1:'+server.address().port+path,
    code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256',key_label:'Codmaal AI'})
  console.log('https://openrouter.ai/auth?'+params)
})
setTimeout(()=>server.close(),600000).unref()
