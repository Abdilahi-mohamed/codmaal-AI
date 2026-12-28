import {randomUUID} from 'node:crypto'
import {check,fail,fresh,label,day,summary,apply} from '../accounting/ledger.js'
import {roles,finance} from '../auth/permissions.js'
import {branch,view,publicData,visibleRecord} from '../workspace/workspace.js'
import {transfer} from '../inventory/transfers.js'
function hasReceipt(d,key,uid){return d.audit.find(x=>x.key===key&&x.actor===uid)}
export function review({s,t,u,d}){
    const allowed=roles[u.role]
    const authorize=c=>check(allowed.includes(c?.action),'Oggolaansho ma haysatid.',403)
    function prepare(command,key=randomUUID()){
      authorize(command)
      check(typeof key==='string'&&/^[\w-]{12,100}$/.test(key))
      if(hasReceipt(d,key,u.id))return {duplicate:true}
      const target=command.action==='transfer'?branch(t,command.destination):null
      check(target!==d,'Dooro laan kale.')
      const {record}=target?transfer(d,target,command,u.id):apply(d,command,u.id)
      const p={id:randomUUID(),key,branchId:s.branchId,expires:Date.now()+300000,revision:d.audit.length}
      s.pending={...p,command,otherRevision:target?.audit.length}
      return {...p,record:visibleRecord(record,u)}
    }
return {allowed,authorize,prepare}
}
export function commit({body,s,t,u,d,save,snapshot,authorize}){
      const p=s.pending
      check(body.confirmed===true&&typeof body.id==='string'&&typeof body.key==='string'&&body.branchId===s.branchId,'Xaqiiji xogta.')
      if(hasReceipt(d,body.key,u.id))return {...snapshot(),duplicate:true}
      check(p&&p.id===body.id&&p.key===body.key&&p.expires>Date.now()&&p.revision===d.audit.length,'Xogtu way isbeddashay ama waqtigii wuu dhammaaday. Dib u hubi.',409)
      authorize(p.command)
      const target=p.command.action==='transfer'?branch(t,p.command.destination):null
      if(target)check(target.audit.length===p.otherRevision,'Xogta laanta kale way isbeddashay.',409)
      const {data,record,other}=target?transfer(d,target,p.command,u.id):apply(d,p.command,u.id)
      if(target)Object.assign(target,other)
      data.audit.at(-1).key=p.key
      Object.assign(d,data);s.pending=null
      return save({...snapshot(),record:visibleRecord(record,u)})
    }
