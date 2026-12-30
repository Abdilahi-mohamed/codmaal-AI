import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes,scryptSync} from 'node:crypto'
import {service} from '../src/routes/dispatch.js'
import {openStore} from '../src/repositories/workspaces.js'
import {recordEntry,totals,editText} from '../../frontend/src/modules/voice/sales.js'

test('mobile speech persists the measure, supports corrections and rejects a duplicate or stale entry',async()=>{
 const request=service(await openStore({ALLOW_MEMORY:'true'}))
 const {token}=await request('register',{owner:'Test',business:'Shop',email:'shop@example.org',password:'test-only'})
 const call=(path,body)=>request(path,body,token)
 const empty=await call('mobile/day')
 const text='waxan iibiyay 5 kisho bariisa mid walabana waa 5$'
 const first=await recordEntry(text,empty,null,call)
 assert.deepEqual(first.rows,[{name:'Bariis',quantity:5,measure:'kiish',unit:500}])
 await assert.rejects(recordEntry(text,empty,null,call),{status:409})
 const day=await call('mobile/day')
 assert.deepEqual(day,first)
 assert.equal(totals(day.rows).cents,2500)
 const fixed=await recordEntry(editText({...day.rows[0],measure:'kiilo'}),day,0,call)
 assert.equal(fixed.rows[0].measure,'kiilo')
 await assert.rejects(recordEntry('Bariis 5 kiish 6',day,0,call),{status:409})
 const single=await recordEntry('Bariis 4 3',fixed,0,call)
 assert.deepEqual(single.rows,[{name:'Bariis',quantity:4,unit:300}])
 await assert.rejects(call('mobile/save',{...single.rows[0],date:day.date,count:1,index:null,measure:'bad'}))
})
test('admin manages mobile login, isolated sales, activity and session revocation',async()=>{
 const call=service(await openStore({ALLOW_MEMORY:'true'}))
 const salt=randomBytes(16).toString('hex')
 Object.assign(process.env,{PLATFORM_ADMIN_USERNAME:'fixture',PLATFORM_ADMIN_PASSWORD_SALT:salt,PLATFORM_ADMIN_PASSWORD_HASH:scryptSync('fixture-password',salt,64).toString('hex')})
 const key=(await call('admin/login',{username:'fixture',password:'fixture-password'})).token
 const user={name:'Test',business:'Shop',email:'a@example.org',password:'only-test',confirmed:true}
 await assert.rejects(call('admin/create',user),{status:403})
 await call('admin/create',user,key)
 const {token}=await call('login',user)
 const {date}=await call('mobile/day',{},token)
 const row={date,count:0,index:null,name:'Bariis',quantity:3,unit:500}
 const {rows}=await call('mobile/save',row,token)
 assert.equal(rows[0].quantity,3)
 await assert.rejects(call('mobile/save',row,token),{status:409})
 const edited=await call('mobile/save',{...row,count:1,index:0,original:rows[0],unit:400},token)
 assert.equal(edited.rows[0].unit,400)
 const other=await call('register',{...user,owner:'Two',email:'b@example.org'})
 assert.equal((await call('mobile/day',{},other.token)).rows.length,0)
 const {people}=await call('admin/people',{},key)
 assert.equal(people.length,2)
 assert.equal(people[0].events[0].action,'Sixid')
 assert.doesNotMatch(JSON.stringify(people),/Bariis|salt|hash|only-test/)
 const changed={...people[0],confirmed:true,email:'new@example.org',password:'new-test-only'}
 await call('admin/person',changed,key)
 await assert.rejects(call('mobile/day',{},token),{status:401})
 const fresh=await call('login',changed)
 assert.equal((await call('mobile/day',{},fresh.token)).rows[0].unit,400)
})

test('a simultaneous result view and mobile sale both persist without duplicating the sale',async()=>{
 const request=service(await openStore({ALLOW_MEMORY:'true'}))
 const {token}=await request('register',{owner:'Test',business:'Shop',email:'shop@example.org',password:'test-only'})
 const call=(path,body)=>request(path,body,token)
 const day=await call('mobile/day')
 const sale=()=>recordEntry('Bariis 2 kiish 5',day,null,call)
 await Promise.all([call('mobile/event',{action:'Natiijada'}),sale()])
 await assert.rejects(sale(),{status:409})
 assert.equal(totals((await call('mobile/day')).rows).cents,1000)
})
