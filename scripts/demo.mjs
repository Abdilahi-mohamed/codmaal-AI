import {openStore} from '../backend/src/repositories/workspaces.js'
import {service} from '../backend/src/routes/dispatch.js'
import {randomUUID} from 'node:crypto'
import {command,describe,report} from '../frontend/src/modules/transactions/forms.js'
// This isolated demonstration has no external providers and ignores local secrets.
delete process.env.OPENROUTER_API_KEY
const api=service(await openStore({ALLOW_MEMORY:'true'}))
const {token}=await api('register',{email:'merchant@example.org',password:randomUUID(),business:'Demo · Borama',owner:'Test'})
const call=(p,b)=>api(p,b,token)
async function demo(action,values){
 const cmd=command(action,values)
 const p=await call('prepare',{command:cmd,branchId:'main'})
 console.log(describe(p.record,'USD'))
 return call('transactions',{...p,confirmed:true})
}
console.log('DEMO · no real data or payments')
const w=await demo('product',{name:'Kabo',stock:18,cost:12,price:20})
await demo('sale',{productId:w.record.id,qty:5,price:20})
const result=await demo('expense',{name:'Gaadiid',amount:15})
console.log(report(result),'Kayd',result.summary.stock)
