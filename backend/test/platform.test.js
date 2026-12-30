import {test} from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes,scryptSync} from 'node:crypto'
import {openStore} from '../src/repositories/workspaces.js'
import {service} from '../src/routes/dispatch.js'
import {createClient} from '../../frontend/src/services/api.js'
import {navigation,voiceRoute} from '../../frontend/src/routes/navigation.js'
import {command,describe} from '../../frontend/src/modules/transactions/forms.js'
import {readFileSync,readdirSync} from 'node:fs'
const account={email:'+252630000001',business:'Test store',owner:'Private owner',password:'test-only-1234'}
async function setup(){
 const request=service(await openStore({ALLOW_MEMORY:'true'}))
 const {token}=await request('register',account)
 const salt=randomBytes(16).toString('hex')
 Object.assign(process.env,{PLATFORM_ADMIN_USERNAME:'fixture',PLATFORM_ADMIN_PASSWORD_SALT:salt,PLATFORM_ADMIN_PASSWORD_HASH:scryptSync('fixture-password',salt,64).toString('hex')})
 const key=(await request('admin/login',{username:'fixture',password:'fixture-password'})).token
 const admin=(path='list',body={})=>request('admin/'+path,body,key)
 return {request,admin,token,key}
}
test('admin-only web bundle has no merchant modules, registration or shared transaction client',()=>{
 for(const file of readdirSync('admin-panel/src',{recursive:true}).filter(x=>/\.jsx?$/.test(x))){
  const text=readFileSync('admin-panel/src/'+file,'utf8')
  assert.doesNotMatch(text,/frontend\/|\/register|\/workspace|\/transactions|\/prepare|\/ai\/|OPENROUTER_API_KEY|MONGODB_URI/)
 }
})
test('separate credentials, no financial fields, ticket reply, stale edits, suspension and recovery',async()=>{
 const {request,admin,token,key}=await setup()
 await assert.rejects(request('admin/list',{},token),{status:403})
 await assert.rejects(request('workspace',{},key),{status:401})
 const p=await request('prepare',{branchId:'main',command:{action:'expense',name:'Private rent',amount:100}},token)
 await request('transactions',{...p,confirmed:true},token)
 await request('ticket',{message:'Test support',confirmed:true},token)
 const current=(await admin()).businesses[0]
 assert.doesNotMatch(JSON.stringify(current),/Private|expenses|sales|hash|salt|logins|inventory|sessions|password|252630/)
 const update={id:current.id,version:current.version,confirmed:true}
 const reply=await admin('ticket',{...update,ticketId:current.tickets[0].id,reply:'Thanks'})
 assert.equal((await request('workspace',{},token)).tickets[0].reply,'Thanks')
 await assert.rejects(admin('update',{...update,plan:'Pro',suspended:true}),{status:409})
 const change=await admin('update',{...update,version:reply.businesses[0].version,plan:'Pro',suspended:true})
 await assert.rejects(request('workspace',{},token))
 await assert.rejects(request('login',account))
 await admin('update',{...update,version:change.businesses[0].version,plan:'Basic',suspended:false})
 await assert.rejects(request('workspace',{},token))
 const login=await request('login',account)
 assert.equal((await request('workspace',{},login.token)).summary.expenses,100)
})
test('monthly AI cap and app announcement',async()=>{
 const {request,admin,token}=await setup()
 const {id,version}=(await admin()).businesses[0]
 const notice=await admin('message',{id,version,message:'Welcome',confirmed:true})
 assert.equal((await request('workspace',{},token)).announcements[0].message,'Welcome')
 await admin('limit',{id,version:notice.businesses[0].version,monthlyLimit:0,confirmed:true})
 process.env.OPENROUTER_API_KEY='test-only'
 try{await assert.rejects(request('ai/interpret',{text:'x'},token),{status:429})}
 finally{delete process.env.OPENROUTER_API_KEY}
})
test('mobile client contract, review, logout, role navigation',async t=>{
 const request=service(await openStore({ALLOW_MEMORY:'true'}))
 t.mock.method(globalThis,'fetch',async(url,init)=>{
  try{return Response.json(await request(url.slice(5),init.body?JSON.parse(init.body):{},init.headers.Authorization?.slice(7)))}
  catch(e){return Response.json({error:e.message},{status:e.status||500})}
 })
 let session
 const api=createClient('/api',{read:()=>session,write:v=>{session=v}})
 await api.login(true,account)
 const w=await api.call('workspace')
 assert.ok(navigation(w).includes('Team'))
 assert.equal(voiceRoute('I tus kaydka.'),'Inventory')
 const p=await api.call('prepare',{command:command('expense',{name:'test',amount:'2.20'}),branchId:w.branchId})
 assert.match(describe(p.record,w.currency),/2.2 USD/)
 const saved=await api.approve(p)
 assert.equal(saved.summary.expenses,2.2)
 await api.logout()
 assert.equal(session,null)
})

test('mobile restores saved credentials and does not repeat an uncertain sale',async t=>{
 const session={token:'saved.token',refresh:'saved.refresh'}
 const api=createClient('/api',{read:()=>session,write:()=>{}})
 let writes=0
 t.mock.method(globalThis,'fetch',async(url,init)=>{
   assert.equal(init.headers.Authorization,'Bearer saved.token')
   if(url.endsWith('/save')){writes++;throw TypeError('offline')}
   return Response.json({rows:[]})
 })
 assert.equal(await api.start(),true)
 assert.deepEqual(await api.call('mobile/day'),{rows:[]})
 await assert.rejects(api.call('mobile/save',{}),/Hubi diiwaanka/)
 assert.equal(writes,1)
})
