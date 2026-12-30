import {check,label} from './accounting/ledger.js'
import {warmTranscript} from './ai/voice.js'
import {localVoice} from './ai/openrouter.js'
const measures=['kiish','kiilo','litir','dhalo','kartoon','baakad','xirmo']
export function log(t,uid,action){
 t.activity=[...(t.activity||[]).slice(-499),{uid,action,date:new Date().toISOString()}]
}
export async function mobile({t,u,path,body,save}){
 const date=new Date(Date.now()+10800000).toISOString().slice(0,10)
 const rows=(t.mobile||[]).filter(x=>x.uid===u.id&&x.date===date)
 const result=()=>({account:t._id+'.'+u.id,date,rows:rows.map(({name,quantity,unit,measure})=>({name,quantity,unit,...(measure?{measure}:{})})),opening:0})
 if(path==='mobile/day')return result()
 if(path==='mobile/event'){
  check(['Baro','Shaqallo','Shibbanayaal','Isku xidh','Sheeko','Natiijada','Ku shaqee'].includes(body.action))
  if(body.action==='Ku shaqee'&&localVoice())warmTranscript()
  log(t,u.id,body.action)
  return save({ok:true})
 }
 const {index,quantity,unit,measure}=body
 check(measure===undefined||measures.includes(measure),'Hubi halbeegga.')
 check(body.date===date&&body.count===rows.length,'Xogtu way isbeddashay. Dib u fur diiwaanka.',409)
 check(Number.isSafeInteger(quantity)&&quantity>0&&Number.isSafeInteger(unit)&&unit>0&&quantity*unit<=1e12)
 const row={name:label(body.name),quantity,unit,date,uid:u.id,...(measure?{measure}:{})}
 if(index===null){
  (t.mobile??=[]).push(row)
  rows.push(row)
 }else{
  check(Number.isInteger(index)&&rows[index]&&['unit','name','quantity','measure'].every(k=>rows[index][k]===body.original?.[k]),'Diiwaanku wuu isbeddelay.',409)
  if(!measure)delete rows[index].measure
  Object.assign(rows[index],row)
 }
 check(Number.isSafeInteger(rows.reduce((n,r)=>n+r.quantity*r.unit,0)))
 log(t,u.id,index===null?'Iib cusub':'Sixid')
 return save(result())
}
