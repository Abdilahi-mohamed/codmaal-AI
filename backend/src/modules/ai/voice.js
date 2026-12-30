import {readFileSync,existsSync} from 'node:fs'
import {parseEnv} from 'node:util'
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {check,fail} from '../accounting/ledger.js'

const root=new URL('../../../',import.meta.url)
const defaults=parseEnv(readFileSync(new URL('voice.defaults',root),'utf8'))
const runtime=fileURLToPath(new URL('.voice-runtime/',root))
const python=runtime+'py/python.exe'
const modelPath=(kind,id)=>runtime+kind+'/'+id
const pythonModule=name=>existsSync(runtime+'py/Lib/site-packages/'+name+'/__init__.py')
export function settings(env=process.env){
 const c={}
 for(const [key,def] of Object.entries(defaults)){
   const v=env[key]??def
   if(['true','false'].includes(def)){
     check(['true','false'].includes(v),'Invalid '+key,500)
     c[key]=v==='true'
   }else if(def&&Number.isFinite(+def)){
     check(v.trim()&&Number.isFinite(+v),'Invalid '+key,500)
     c[key]=+v
   }else c[key]=v
 }
 for(const key of ['VOICE_SAVE_AUDIO','VOICE_SAVE_TRANSCRIPTS','VOICE_DATABASE_STORAGE'])
   check(!c[key],'Voice persistence is disabled: '+key,500)
 for(const key of ['VOICE_RECORDER','STT_PROVIDER','TTS_PROVIDER'])
   check(c[key]===defaults[key],'Unsupported '+key,500)
 check(['auto','text','speech'].includes(c.VOICE_RESPONSE_MODE),'Invalid response mode',500)
 check(c.VOICE_MAX_DURATION_SECONDS>0&&c.VOICE_MAX_DURATION_SECONDS<=120&&c.VOICE_SILENCE_TIMEOUT_MS>0,'Invalid duration',500)
 check(c.TTS_RATE>0&&c.TTS_RATE<=2&&c.TTS_PITCH>=0.5&&c.TTS_PITCH<=2&&c.TTS_VOLUME>=0&&c.TTS_VOLUME<=1,'Invalid TTS settings',500)
 check(c.TTS_MODEL==='facebook/mms-tts-som','Invalid TTS model',500)
 check(c.STT_MODEL==='hamaada/whisper-finetuned-somali-stt','Invalid local model name',500)
 return c
}
export function publicVoice(){
 const c=settings()
 return Object.fromEntries(Object.entries(c).filter(([k])=>/^(VOICE_|TTS_|STT_ENABLED$)/.test(k)))
}
export function ready(c=settings()){
 const path=modelPath('stt',c.STT_MODEL)
 return c.VOICE_ENABLED&&c.STT_ENABLED&&existsSync(python)&&
  ['torch','transformers','av'].every(pythonModule)&&
  ['config.json','preprocessor_config.json','tokenizer_config.json','model.safetensors'].every(file=>existsSync(path+'/'+file))
}
export function speechReady(c=settings()){
 return c.VOICE_ENABLED&&c.TTS_ENABLED&&existsSync(python)&&
  ['torch','transformers'].every(pythonModule)&&
  ['config.json','model.safetensors','vocab.json'].every(file=>existsSync(modelPath('tts',c.TTS_MODEL)+'/'+file))
}
// One warm process per model. Discard idle workers to release memory.
const pool=new Map()
function worker(kind,args){
 let w=pool.get(kind)
 if(!w){
  const p=spawn(python,[fileURLToPath(new URL('worker.py',import.meta.url)),...args,kind],{
   windowsHide:true,stdio:['pipe','pipe','ignore'],
   env:{SystemRoot:process.env.SystemRoot,PATH:process.env.PATH,TEMP:process.env.TEMP,PYTHONUTF8:'1',HF_HUB_OFFLINE:'1'}})
  w={p}
  pool.set(kind,w)
  w.close=()=>{
   if(pool.get(kind)!==w)return
   pool.delete(kind)
   clearTimeout(w.timer)
   p.kill()
   w.reject?.(fail('Adeegga codka dib u tijaabi.',503))
  }
  p.on('error',w.close).on('close',w.close)
  p.stdin.on('error',w.close)
  p.stdout.setEncoding('ascii').on('data',chunk=>w.receive?.(chunk))
 }
 return w
}
const sttArgs=c=>[modelPath('stt',c.STT_MODEL),String(c.VOICE_MAX_DURATION_SECONDS)]
export function warmTranscript(){
 const c=settings()
 if(!ready(c)||busy)return
 const w=worker('stt',sttArgs(c))
 clearTimeout(w.timer)
 w.timer=setTimeout(w.close,900000)
}
function infer(kind,args,data){
 const w=worker(kind,args)
 clearTimeout(w.timer)
 return new Promise((resolve,reject)=>{
  let result=''
  w.reject=reject
  w.timer=setTimeout(w.close,kind==='tts'?120000:240000)
  w.receive=chunk=>{
   result+=chunk
   if(!result.endsWith('\n'))return
   w.receive=w.reject=null
   clearTimeout(w.timer)
   w.timer=setTimeout(w.close,kind==='stt'?900000:300000)
   resolve(Buffer.from(result.trim(),'base64'))
  }
  w.p.stdin.write(Buffer.from(data).toString('base64')+'\n')
 })
}
export function closeVoice(){for(const w of pool.values())w.close()}
let speaking=false
export async function localSpeech(text){
 const c=settings()
 check(speechReady(c),'Local TTS is unavailable.',503)
 check(!speaking,'TTS is busy. Try again.',429)
 speaking=true
 try{
  const audio=await infer('tts',[modelPath('tts',c.TTS_MODEL)],text)
  check(audio.toString('ascii',0,4)==='RIFF','TTS could not generate audio.',502)
  return audio
 }finally{speaking=false}
}
let busy=false
export async function localTranscript(buffer,mime){
 const c=settings()
 check(ready(c),'Local Whisper is unavailable.',503)
 check(Buffer.isBuffer(buffer)&&buffer.length&&/^(audio\/(m4a|mp4|mpeg|wav|ogg|webm)|video\/webm)$/.test(mime),'Invalid audio')
 check(!busy,'Whisper is busy. Try again.',429)
 busy=true
 try{
  const out=await infer('stt',sttArgs(c),buffer)
  const text=out.toString('utf8').trim()
  check(text&&text.length<=1000,'Ku celi amar gaaban.',422)
  return {text,confidence:null}
 }finally{busy=false}
}
