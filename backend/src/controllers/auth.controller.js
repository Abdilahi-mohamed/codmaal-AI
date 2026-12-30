import {log} from '../modules/mobile.js'
import {randomUUID} from 'node:crypto'
import {check,fail,fresh,label,day,summary,apply} from '../modules/accounting/ledger.js'
import {owner,normalize,emailOf,password,issue,derive,digest} from '../modules/auth/credentials.js'
import {timingSafeEqual} from 'node:crypto'
export async function signIn({store,path,body}){
      const email=emailOf(body.email)
      let t=await store.login(email),u
      if(path==='register'){
        check(!t,'Account hore ayuu u jiraa.',409)
        const data=fresh(label(body.business),label(body.owner))
        data.currency=label(body.currency||'USD')
        check(/^[A-Z]{3,5}$/.test(data.currency))
        t={_id:randomUUID(),email,logins:[email],data,version:0,created:new Date().toISOString(),...await password(body.password)}
        u=owner(t)
      }else{
        check(t&&typeof body.password==='string'&&body.password.length<=128,'Login sax ma aha.',401)
        u=email===t.email?owner(t):t.users?.find(x=>x.email===email)
        check(u?.active&&timingSafeEqual(await derive(body.password,u.salt,64),Buffer.from(u.hash,'hex')),'Login sax ma aha.',401)
      }
      normalize(t);check(!t.suspended,'Account waa la hakiyey.',403)
      const s={id:randomUUID(),uid:u.id,device:label(body.device||'Web'),branchId:u.branchId||'main',until:Date.now()+(body.remember?30:1)*86400000}
      t.sessions.push(s);t.sessions=t.sessions.slice(-100)
      log(t,u.id,path)
      const result=issue(t,s)
      await store.save(t,path==='register')
      return result
    }

export async function session({path,body,s,t,u,save}){
 const refresh=path==='refresh'
    if(refresh)return save(issue(t,s))
    if(path==='logout'||path==='revoke'){
      const target=path==='logout'?s.id:body.id
      t.sessions=t.sessions.filter(x=>x.uid!==u.id||x.id!==target)
      return save({ok:true})
    }
}
