import {check,summary,fresh} from '../accounting/ledger.js'
import {roles,finance} from '../auth/permissions.js'
export function branch(t,id){
  const b=id==='main'?{data:t.data}:t.branches.find(x=>x.id===id)
  check(b,'Laan lama helin.',404)
  return b.data
}
export function publicData(d,u){
  const data={...fresh(d.business,d.owner),...structuredClone(d)}
  if(finance(u))return data
  const inventory=u.role==='inventory',cash=u.role==='cashier'
  return {...fresh(d.business,''),inventory:data.inventory.map(({id,name,sku,stock,minimum,price,cost,category,batch,expiry,unit,image,archived})=>
    ({id,name,sku,stock,minimum,price,category,batch,expiry,unit,image,archived,cost:inventory?cost:undefined})),
    customers:cash?data.customers:[],suppliers:inventory?data.suppliers:[],purchases:inventory?data.purchases:[],
    movements:inventory?data.movements:[],sales:cash?data.sales.filter(x=>x.actor===u.id).map(({basis,items,...sale})=>
      ({...sale,items:items.map(({basis,...i})=>i)})):[]}
}
export function visibleRecord(r,u){
  if(finance(u)||u.role==='inventory')return r
  const {basis,items,...rest}=r
  return {...rest,items:items?.map(({basis,...i})=>i)}
}
export function view(t,s,u,d,query={}){
  const financial=finance(u)
  const data=publicData(d,u)
  const report=summary(d,query.from,query.to)
  const totals=financial?report:{stock:report.stock,alerts:data.inventory.filter(p=>!p.archived&&p.stock<=(p.minimum??5)).map(p=>p.name+' · '+p.stock)}
  return {data,summary:totals,financial,role:u.role,allowed:roles[u.role],user:u.name,tenant:t._id,uid:u.id,
    currency:t.data.currency||'USD',plan:t.plan,branchId:s.branchId,branches:[{id:'main',name:t.data.business},...t.branches.map(x=>({id:x.id,name:x.data.business}))].filter(x=>!u.branchId||x.id===u.branchId),
    employees:u.role==='owner'?t.users.map(({id,name,email,active,role,branchId})=>({id,name,email,active,role,branchId})):[],
    devices:t.sessions.filter(x=>x.uid===u.id).map(x=>({id:x.id,current:s.id===x.id,device:x.device,until:x.until})),
    seen:s.seen??[],announcements:t.announcements??[],tickets:(t.tickets??[]).filter(x=>x.uid===u.id),revision:d.audit.length}
}
