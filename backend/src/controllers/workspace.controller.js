import {randomUUID} from 'node:crypto'
import {check,fail,fresh,label,day,summary,apply} from '../modules/accounting/ledger.js'
import {owner,normalize,emailOf,password,issue,derive,digest} from '../modules/auth/credentials.js'
import {roles,finance} from '../modules/auth/permissions.js'
import {branch,view,publicData,visibleRecord} from '../modules/workspace/workspace.js'
export async function workspaceController({path,body,query,s,t,u,d,save,snapshot}){
    if(path==='workspace')return view(t,s,u,d,query)
    if(path==='branch/select'){
      check(!u.branchId||body.id===u.branchId,'Forbidden',403)
      branch(t,body.id);s.branchId=body.id;s.pending=null;s.seen=[]
      return save(snapshot())
    }
    if(path==='ticket'){check(body.confirmed===true);(t.tickets??=[]).push({id:randomUUID(),uid:u.id,message:label(body.message),date:new Date().toISOString(),closed:false});return save(snapshot())}
    if(path==='seen'){s.seen=summary(d).alerts;return save(snapshot())}
    if(['employee','employee/status','branch','profile'].includes(path)){
      check(u.role==='owner'&&body.confirmed===true,'Forbidden',403)
      if(path==='branch')t.branches.push({id:randomUUID(),data:fresh(label(body.name),u.name)})
      if(path==='profile'){d.business=label(body.name);d.contact=label(body.contact,true);d.address=label(body.address,true)}
      if(path==='employee'){
        const email=emailOf(body.email)
        check(!t.logins.includes(email)&&Object.keys(roles).includes(body.role)&&body.role!=='owner')
        branch(t,body.branchId)
        t.users.push({id:randomUUID(),name:label(body.name),email,role:body.role,branchId:body.branchId,active:true,...await password(body.password)})
        t.logins.push(email)
      }
      if(path==='employee/status'){
        const user=t.users.find(x=>x.id===body.id)
        check(user&&typeof body.active==='boolean')
        user.active=body.active
        t.sessions=t.sessions.filter(x=>x.uid!==user.id)
      }
      d.audit.push({id:randomUUID(),action:path,actor:u.id,date:new Date().toISOString(),name:body.name||body.id})
      return save(snapshot())
    }
}
