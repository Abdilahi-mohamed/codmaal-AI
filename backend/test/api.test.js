import {test} from 'node:test'
import assert from 'node:assert/strict'
import {service} from '../src/routes/dispatch.js'
import {openStore} from '../src/repositories/workspaces.js'
const account={email:'a@example.org',owner:'A',business:'Suuq',password:'test-only-1234'}
const product={action:'product',name:'Kabo',stock:5,cost:10,price:21}
async function setup(){
  const request=service(await openStore({ALLOW_MEMORY:'true'}))
  const creds=await request('register',account)
  const call=(path,body,token=creds.token)=>request(path,body,token)
  const prepare=(command,key)=>call('prepare',{command,key,branchId:'main'})
  const approve=p=>call('transactions',{...p,confirmed:true})
  return {call,creds,prepare,approve}
}
test('tenant isolation, approval binding, replay, refresh rotation and logout',async()=>{
  const {call,creds,prepare,approve}=await setup()
  const other=await call('register',{...account,email:'b@example.org'})
  const p=await prepare(product)
  await assert.rejects(call('transactions',p))
  await assert.rejects(call('transactions',{...p,confirmed:true},other.token))
  const saved=await approve({...p,command:{...product,stock:500}})
  assert.equal(saved.summary.stock,5)
  assert.equal((await approve(p)).duplicate,true)
  assert.equal((await call('workspace',{},other.token)).summary.stock,0)
  const next=await call('refresh',{},creds.refresh)
  await assert.rejects(call('refresh',{},creds.refresh))
  await assert.rejects(call('workspace'))
  await call('logout',{},next.token)
  await assert.rejects(call('workspace',{},next.token))
})
test('voice correction invalidates original, explicit cancel and stale reviews',async()=>{
  delete process.env.OPENROUTER_API_KEY
  const {call,prepare,approve}=await setup()
  await approve(await prepare(product))
  const first=await call('ai/interpret',{text:'Iibiyey shan kabo midkiiba labaatan'})
  const corrected=await call('ai/interpret',{text:'Tirada ka dhig saddex'})
  await assert.rejects(approve(first))
  assert.equal((await approve(corrected)).summary.revenue,60)
  const p=await prepare({action:'expense',amount:3,name:'test'})
  await call('cancel',{})
  await assert.rejects(approve(p))
  const next=await prepare({action:'expense',amount:3,name:'test'})
  const other=await call('login',account)
  const pending=await call('prepare',{command:product,branchId:'main'},other.token).catch(()=>null)
  assert.equal(pending,null)
  await call('branch',{confirmed:true,name:'Hargeysa'},other.token)
  await assert.rejects(approve(next))
})
test('employee permissions, branch isolation and revocation',async()=>{
  const {call,prepare,approve}=await setup()
  await approve(await prepare(product))
  const b=await call('branch',{confirmed:true,name:'Borama'})
  const emp={...account,name:'B',email:'cash@example.org',branchId:b.branches[1].id,role:'cashier',confirmed:true}
  const result=await call('employee',emp)
  const {token}=await call('login',emp)
  const workspace=await call('workspace',{},token)
  assert.equal(workspace.summary.stock,0)
  assert.equal(workspace.summary.profit,undefined)
  await assert.rejects(call('branch/select',{id:'main'},token))
  await assert.rejects(call('prepare',{branchId:emp.branchId,command:product},token))
  await call('employee/status',{id:result.employees[0].id,active:false,confirmed:true})
  await assert.rejects(call('workspace',{},token))
})
test('retries and concurrent checkouts only apply once',async()=>{
  const {call,prepare,approve}=await setup()
  const key='offline-draft-001'
  const p=await prepare(product,key)
  const results=await Promise.allSettled([approve(p),approve(p)])
  assert.equal(results.filter(x=>x.status==='fulfilled').length,1)
  assert.equal((await prepare(product,key)).duplicate,true)
  assert.equal((await call('workspace')).data.audit.length,1)
})
test('production refuses temporary storage',async()=>{
  await assert.rejects(openStore({NODE_ENV:'production',ALLOW_MEMORY:'true'}))
})
