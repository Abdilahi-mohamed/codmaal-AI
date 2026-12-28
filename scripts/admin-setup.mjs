import {randomBytes} from 'node:crypto'
import {readFileSync,existsSync,writeFileSync} from 'node:fs'
const file=new URL('../backend/.env',import.meta.url)
const env=readFileSync(existsSync(file)?file:new URL('../backend/.env.example',import.meta.url),'utf8')
if(!/^PLATFORM_ADMIN_TOKEN=\S+/m.test(env)){
 const secret=randomBytes(48).toString('base64url')
 writeFileSync(file,env.replace(/^PLATFORM_ADMIN_TOKEN=.*$/gm,'').trimEnd()+'\nPLATFORM_ADMIN_TOKEN='+secret+'\n',{mode:0o600})
 console.log('Admin key created in backend/.env. It is never printed.')
}else console.log('Admin key already configured.')
