import {randomUUID,randomBytes,createHash,scrypt,timingSafeEqual} from 'node:crypto'
import {promisify} from 'node:util'
import {check,label} from '../accounting/ledger.js'
export const derive=promisify(scrypt)
export const digest=x=>createHash('sha256').update(x).digest('hex')
const random=()=>randomBytes(32).toString('base64url')
export const owner=t=>({id:'owner',name:t.data.owner,role:'owner',active:true,email:t.email,salt:t.salt,hash:t.hash})
export function emailOf(value){
  const email=label(value).toLowerCase()
  check(/^\S+@\S+\.\S+$|^\+\d{8,15}$/.test(email),'Email ama telefoonka hubi.')
  return email
}
export async function password(value){
  check(typeof value==='string'&&value.length>=8&&value.length<=128,'Password ugu yaraan 8 xaraf.')
  const salt=randomBytes(16).toString('hex')
  return {salt,hash:(await derive(value,salt,64)).toString('hex')}
}
export function issue(t,s){
  const access=random(),refresh=random()
  Object.assign(s,{access:digest(access),refresh:digest(refresh),expires:Date.now()+15*60000})
  return {token:t._id+'.'+access,refresh:t._id+'.'+refresh}
}
export function normalize(t){
  t.users??=[];t.sessions??=[];t.branches??=[];t.plan??='Free';t.usage??={}
  t.sessions=t.sessions.filter(x=>x.until>Date.now())
  return t
}
