import {parts} from './voice-download.mjs'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {execFile,execFileSync,spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {promisify} from 'node:util'
const root=fileURLToPath(new URL('../backend/.voice-runtime/',import.meta.url))
if(process.platform!=='win32'||process.arch!=='x64')throw Error('This installer requires Windows x64.')
fs.mkdirSync(root,{recursive:true})
process.chdir(root)
const run=promisify(execFile)
const curl=['--fail','--silent','--show-error','--location','--retry','3','--connect-timeout','20','--max-time','180']
async function python(){
 await parts('https://www.python.org/ftp/python/3.12.10/python-3.12.10-embed-amd64.zip','python.zip',11133606)
 if(!fs.existsSync('py/python312.dll')){
  fs.mkdirSync('py',{recursive:true})
  execFileSync('tar.exe',['-xf','python.zip','-C','py'],{stdio:'inherit'})
 }
 fs.writeFileSync('py/python312._pth','python312.zip\n.\nLib/site-packages\nimport site\n')
 if(!fs.existsSync('py/Lib/site-packages/pip/__init__.py')){
  const {urls}=JSON.parse(execFileSync('curl.exe',[...curl,'https://pypi.org/pypi/pip/25.3/json'],{encoding:'utf8'}))
  const pip=urls.find(file=>file.filename.endsWith('.whl'))
  execFileSync('curl.exe',[...curl,'--output','pip.whl',pip.url],{stdio:'inherit'})
  if(createHash('sha256').update(fs.readFileSync('pip.whl')).digest('hex')!==pip.digests.sha256)throw Error('Checksum mismatch for pip')
  execFileSync(root+'py/python.exe',['-m','zipfile','-e','pip.whl','py/Lib/site-packages'])
 }
}
const executable=root+'py/python.exe'
const pip=['-m','pip','install','--disable-pip-version-check','--cache-dir','pip-cache','--timeout','60','--only-binary=:all:','--target','py/Lib/site-packages']
function install(args){
 return new Promise((resolve,reject)=>{
  const child=spawn(executable,[...pip,...args],{stdio:'inherit'})
  child.on('error',reject)
  child.on('close',code=>code===0?resolve():reject(Error('Installing speech dependencies failed.')))
 })
}
async function download(kind,repo){
 const folder=kind+'/'+repo
 fs.mkdirSync(folder,{recursive:true})
 const {stdout}=await run('curl.exe',[...curl,'https://huggingface.co/api/models/'+repo+'?blobs=true'])
 const {sha,siblings}=JSON.parse(stdout)
 const weights=siblings.find(file=>file.rfilename==='model.safetensors')
 if(!weights?.lfs?.sha256||!weights.size)throw Error('Missing model file metadata: '+repo)
 const base='https://huggingface.co/'+repo+'/resolve/'+sha+'/'
 const configs=siblings.filter(file=>/^[\w-]+\.(json|txt)$/.test(file.rfilename))
 await Promise.all([
  parts(base+weights.rfilename,folder+'/'+weights.rfilename,weights.size,weights.lfs.sha256,1024*1024),
  ...configs.map(async ({rfilename})=>{
   const target=folder+'/'+rfilename
   if(fs.existsSync(target))return
   await run('curl.exe',[...curl,'--output',target+'.part',base+rfilename])
   fs.renameSync(target+'.part',target)
  })
 ])
}
async function dependencies(){
 await python()
 if(!fs.existsSync('py/Lib/site-packages/torch/__init__.py')){
  const wheel='torch-2.16.0+cpu-cp312-cp312-win_amd64.whl'
  await parts('https://download.pytorch.org/whl/cpu/'+encodeURIComponent(wheel),wheel,132041201,
   '3ad05a0f6755d26f741ef6433f69e3ce22a7ccb8e2a8a9ec96d1900fa0c49be8',1024*1024)
  await install(['./'+wheel])
 }
 if(!fs.existsSync('py/Lib/site-packages/transformers/__init__.py')||!fs.existsSync('py/Lib/site-packages/av/__init__.py')){
  await install(['numpy==2.2.6','transformers==4.57.6','av==19.1.0'])
 }
}
const results=await Promise.allSettled([dependencies(),download('stt','hamaada/whisper-finetuned-somali-stt'),download('tts','facebook/mms-tts-som')])
for(const result of results)if(result.status==='rejected'){
 console.error(result.reason.message)
 process.exitCode=1
}
