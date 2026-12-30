import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'

const run=promisify(execFile)
export async function parts(url,out,size,hash,unit=4*1024*1024){
 if(fs.existsSync(out))return
 fs.mkdirSync(out+'.chunks',{recursive:true})
 let next=0
 async function worker(){
  while(next*unit<size){
   const i=next++,a=i*unit,b=Math.min(size,a+unit)-1,name=out+'.chunks/'+i
   if(fs.existsSync(name)&&fs.statSync(name).size===b-a+1)continue
   const partial=name+'.part', tail=name+'.tail', length=b-a+1
   let written=fs.existsSync(partial)?fs.statSync(partial).size:0
   if(written>length){
    fs.truncateSync(partial,0)
    written=0
   }
   let failures=0
   while(written<length){
    if(fs.existsSync(tail))fs.unlinkSync(tail)
    const start=a+written
    const result=await run('curl.exe',['--fail','--silent','--show-error','--location','--connect-timeout','20',
     '--max-time','120','--range',start+'-'+b,'--output',tail,
     '--write-out','%{http_code} %header{content-range}',url]).catch(error=>error)
    const valid=result.stdout?.trim()==='206 bytes '+start+'-'+b+'/'+size
    const data=valid&&fs.existsSync(tail)?fs.readFileSync(tail):null
    if(fs.existsSync(tail))fs.unlinkSync(tail)
    if(data?.length&&data.length<=length-written){
     fs.appendFileSync(partial,data)
     written+=data.length
     failures=0
    }else if(++failures===5){
     throw Error('Could not download '+out+' at byte '+start+': '+(result.stderr?.trim()||'byte range unavailable'))
    }
   }
   fs.renameSync(partial,name)
   if(i%10===0)console.log(out,i)
  }
 }
 await Promise.all(Array.from({length:5},worker))
 const h=createHash('sha256'),fd=fs.openSync(out+'.tmp','w')
 try{for(let i=0;i*unit<size;i++){const d=fs.readFileSync(out+'.chunks/'+i);h.update(d);fs.writeFileSync(fd,d)}}finally{fs.closeSync(fd)}
 if(hash&&hash!==h.digest('hex'))throw Error('Invalid checksum')
 if(!fs.existsSync(out))fs.renameSync(out+'.tmp',out)
 for(let i=0;i*unit<size;i++)fs.unlinkSync(out+'.chunks/'+i)
 fs.rmdirSync(out+'.chunks')
}
