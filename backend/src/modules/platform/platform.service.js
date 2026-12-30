import {signIn} from '../../controllers/auth.controller.js'
import {password,emailOf} from '../auth/credentials.js'
import {createHash,timingSafeEqual,randomUUID} from 'node:crypto'
import {check,label} from '../accounting/ledger.js'
import {capabilities} from '../ai/openrouter.js'
const hash=x=>createHash('sha256').update(x).digest()
export const plans=['Free','Basic','Pro','Enterprise']
export async function platform(store,path,body,token){
 const secret=process.env.PLATFORM_ADMIN_TOKEN
 check(secret?.length>=40&&timingSafeEqual(hash(secret),hash(token)),'Admin access denied.',403)
 if(path==='admin/create'){
   check(body.confirmed===true)
   await signIn({store,path:'register',body:{...body,owner:body.name}})
 }else if(path!=='admin/list'&&path!=='admin/people'){
   check(body.confirmed===true&&typeof body.id==='string'&&Number.isInteger(body.version))
   const t=await store.get(body.id)
   check(t,'Account lama helin.',404)
   check(t.version===body.version,'Account changed. Refresh and try again.',409)
   const entry={id:randomUUID(),date:new Date().toISOString(),action:path}
   if(path==='admin/person'){
     const owner=body.uid==='owner'
     const user=owner?t:t.users?.find(x=>x.id===body.uid)
     check(user)
     const email=emailOf(body.email)
     check(user.email===email||!t.logins.includes(email),'Login hore ayuu u jiraa.',409)
     t.logins=t.logins.map(x=>x===user.email?email:x)
     user.email=email
     if(owner)t.data.owner=label(body.name)
     else user.name=label(body.name)
     if(body.password)Object.assign(user,await password(body.password))
     t.sessions=(t.sessions||[]).filter(x=>x.uid!==body.uid)
     entry.uid=body.uid
   }else if(path==='admin/update'){
     check(typeof body.suspended==='boolean'&&plans.includes(body.plan))
     Object.assign(entry,{previous:t.plan||'Free',plan:body.plan,suspended:body.suspended})
     t.suspended=body.suspended;t.plan=body.plan
     if(t.suspended)t.sessions=[]
   }else if(path==='admin/message'){
     const message=label(body.message)
     ;(t.announcements??=[]).push({date:entry.date,message})
     entry.message=message
   }else if(path==='admin/ticket'){
     const ticket=t.tickets?.find(x=>x.id===body.ticketId)
     check(ticket&&!ticket.closed)
     ticket.reply=label(body.reply);ticket.closed=true
     entry.ticketId=ticket.id
   }else if(path==='admin/limit'){
     check(body.monthlyLimit===null||Number.isSafeInteger(body.monthlyLimit)&&body.monthlyLimit>=0&&body.monthlyLimit<=1000000)
     entry.monthlyLimit=t.monthlyLimit=body.monthlyLimit
   }else throw Object.assign(Error('Not found'),{status:404})
   ;(t.adminLog??=[]).push(entry)
   await store.save(t)
 }
 return {...(['admin/create','admin/person','admin/people'].includes(path)?{people:await store.people()}:{}),businesses:await store.list(),system:{...capabilities(),persistent:store.persistent,uptime:Math.floor(process.uptime()),time:new Date().toISOString()}}
}
