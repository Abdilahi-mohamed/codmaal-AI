import {randomUUID} from 'node:crypto'
import {check,cents} from '../accounting/ledger.js'
export function transfer(source,target,c,actor){
 const a=structuredClone(source),b=structuredClone(target)
 const out=a.inventory.find(x=>x.id===c.productId&&!x.archived)
 check(out?.sku,'U samee SKU labada laamood.')
 const into=b.inventory.find(x=>x.sku===out.sku&&!x.archived)
 check(into&&into.unit===out.unit&&into.name===out.name,'Magaca, SKU iyo halbeegga labada laamood waa inay is waafaqaan.')
 check(Number.isSafeInteger(c.qty)&&c.qty>0&&c.qty<=out.stock&&into.stock+c.qty<=1e8,'Tirada hubi.')
 const total=out.valueCents??cents(out.cost)*out.stock
 const value=Math.round(total*(c.qty/out.stock))
 const record={id:randomUUID(),action:'transfer',name:out.name,qty:c.qty,party:b.business,date:new Date().toISOString(),actor}
 function post(d,p,qty,change,debit,credit){
   p.valueCents=(p.valueCents??cents(p.cost)*p.stock)+change
   check(Number.isSafeInteger(p.valueCents)&&p.valueCents<=9e14)
   p.stock+=qty
   if(p.stock)p.cost=Math.round(p.valueCents/p.stock)/100
   ;(d.movements??=[]).push({id:randomUUID(),date:record.date,recordId:record.id,action:'transfer',productId:p.id,name:p.name,qty,balance:p.stock,value:change/100})
   ;(d.journal??=[]).push({date:record.date,recordId:record.id,debit,credit,cents:value})
   d.audit.push({...record,id:randomUUID(),recordId:record.id,qty})
 }
 post(a,out,-c.qty,-value,'Interbranch','Inventory')
 post(b,into,c.qty,value,'Inventory','Interbranch')
 return {data:a,other:b,record}
}
