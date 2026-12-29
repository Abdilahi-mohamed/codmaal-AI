// Local one-time setup. Run with "atlas" or "openrouter". Never serve through the public API.
import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
const mode=process.argv[2]
if(!['atlas','openrouter'].includes(mode)) throw Error('Select atlas or openrouter')
const db=mode==='atlas'
const key=db?'MONGODB_URI':'OPENROUTER_API_KEY'
const file=new URL('../backend/.env',import.meta.url)
const read=()=>readFileSync(existsSync(file)?file:new URL('../backend/.env.example',import.meta.url),'utf8')
const field=new RegExp('^'+key+'=.*$','m')
const configured=env=>env.match(field)?.[0].slice(key.length+1).trim()
const previous=configured(read())
if(previous&&!process.argv.includes('--replace'))throw Error(key+' already configured')
const path='/setup/'+randomBytes(32).toString('hex')
let origin
const server=createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Security-Policy',"default-src 'none'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'")
  res.setHeader('Referrer-Policy','same-origin')
  if('http://'+req.headers.host!==origin||req.url!==path||!server.listening)return res.writeHead(404).end()
  if(req.method==='GET'){
    res.setHeader('Content-Type','text/html; charset=utf-8')
    return res.end('<title>Codmaal private setup</title><h1>Codmaal AI · '+mode+'</h1><form autocomplete="off" method="post">'+
      (db?'<p><label>Atlas host <input name="host" required placeholder="cluster.example.mongodb.net"></label></p><p><label>Database user <input name="username" required value="codmaal_app"></label></p>':'')+
      '<p><label for="secret">'+(db?'Database password':'OpenRouter key')+'</label> <input id="secret" name="secret" type="password" autocomplete="new-password" required></p><button>Save to backend</button></form>')
  }
  if(req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/x-www-form-urlencoded')return res.writeHead(403).end()
  try{
    let body=''
    for await(const chunk of req){body+=chunk;if(body.length>4096)throw Error()}
    const form=new URLSearchParams(body)
    const password=form.get('secret'),host=form.get('host'),username=form.get('username')
    if(!password||password.length<12||/[\r\n]/.test(password))throw Error()
    if(db&&(!/^[a-z0-9-]+\.[a-z0-9-]+\.mongodb\.net$/i.test(host)||username!=='codmaal_app'))throw Error()
    if(!db&&!/^sk-or-[\w-]{20,}$/.test(password))throw Error()
    const value=db?'mongodb+srv://'+username+':'+encodeURIComponent(password).replaceAll("'",'%27')+'@'+host+'/codmaal?retryWrites=true&w=majority&appName=Codmaal':password
    const env=read()
    if(configured(env)!==previous)throw Error()
    writeFileSync(file,env.replace(field,'').trimEnd()+'\n'+key+'='+value+'\n',{mode:0o600})
    res.end('Saved '+key+' in backend/.env. Connection test still required.')
    server.close()
  }catch{res.writeHead(400).end('Setup not saved. Check the account, hostname and credential.')}
})
server.listen(0,'127.0.0.1',()=>{
  origin='http://127.0.0.1:'+server.address().port
  console.log(origin+path)
})
setTimeout(()=>server.close(),900000).unref()

