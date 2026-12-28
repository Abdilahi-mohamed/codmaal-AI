import test from 'node:test'
import assert from 'node:assert/strict'
import {service} from '../src/routes/dispatch.js'
import {openStore} from '../src/repositories/workspaces.js'
test('owner-only transfer checks both branch revisions, carries cost and cannot be replayed',async()=>{
 const request=service(await openStore({ALLOW_MEMORY:'true'}))
 const {token}=await request('register',{email:'owner@example.com',password:'test-only',business:'Borama',owner:'owner'})
 const call=(p,b)=>request(p,b,token)
 const approve=p=>call('transactions',{...p,confirmed:true})
 const branchId=(await call('branch',{name:'Hargeysa',confirmed:true})).branches[1].id
 const command={action:'product',name:'Kabo',sku:'K1',price:10,cost:5,stock:8}
 const first=await approve(await call('prepare',{branchId:'main',command}))
 await call('branch/select',{id:branchId})
 await approve(await call('prepare',{branchId,command:{...command,cost:3,stock:2}}))
 await call('branch/select',{id:'main'})
 const p=await call('prepare',{branchId:'main',command:{action:'transfer',destination:branchId,productId:first.record.id,qty:2}})
 assert.equal(p.record.party,'Hargeysa')
 assert.equal((await approve(p)).summary.stock,6)
 assert.equal((await approve(p)).duplicate,true)
 const other=await call('branch/select',{id:branchId})
 assert.equal(other.summary.stock,4)
 assert.equal(other.summary.value,16)
 assert.equal(other.data.inventory[0].cost,4)
})
