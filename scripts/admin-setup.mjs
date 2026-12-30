import {randomBytes,scryptSync} from 'node:crypto'
import {readFileSync,existsSync,writeFileSync} from 'node:fs'
import {parseEnv} from 'node:util'
const file=new URL('../backend/.env',import.meta.url)
const env=readFileSync(existsSync(file)?file:new URL('../backend/.env.example',import.meta.url),'utf8')
const username=process.env.CODMAAL_SETUP_USERNAME?.trim()
const password=process.env.CODMAAL_SETUP_PASSWORD
if(username||password){
 if(!/^[a-zA-Z0-9_.-]{1,150}$/.test(username||'')||!password||password.length>128)throw Error('Invalid admin username or password.')
 const salt=randomBytes(16).toString('hex')
 const hash=scryptSync(password,salt,64).toString('hex')
 const clean=env.replace(/^\s*(?:export\s+)?PLATFORM_ADMIN_(?:TOKEN|USERNAME|PASSWORD_SALT|PASSWORD_HASH)\s*=.*$/gm,'').trimEnd()
 writeFileSync(file,[clean,'PLATFORM_ADMIN_USERNAME='+username,'PLATFORM_ADMIN_PASSWORD_SALT='+salt,'PLATFORM_ADMIN_PASSWORD_HASH='+hash,''].join('\n'),{mode:0o600})
 delete process.env.CODMAAL_SETUP_PASSWORD
 console.log('Admin credentials updated.')
}else{
 const config=parseEnv(env)
 if(!config.PLATFORM_ADMIN_PASSWORD_HASH)console.warn('Set CODMAAL_SETUP_USERNAME and CODMAAL_SETUP_PASSWORD and run npm run setup:admin.')
}
