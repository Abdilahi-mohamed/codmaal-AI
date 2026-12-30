import {readFileSync,appendFileSync,existsSync} from 'node:fs'
import {parseEnv} from 'node:util'
const base=new URL('../backend/',import.meta.url)
const defaults=parseEnv(readFileSync(new URL('voice.defaults',base),'utf8'))
for(const name of ['.env','.env.example']){
 const file=new URL(name,base)
 const current=existsSync(file)?readFileSync(file,'utf8'):''
 const keys=parseEnv(current)
 const missing=['STT_MODEL','TTS_MODEL'].filter(key=>!Object.hasOwn(keys,key))
 if(missing.length)appendFileSync(file,'\n'+missing.map(key=>key+'='+defaults[key]).join('\n')+'\n',{mode:0o600})
}
