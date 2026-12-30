import test from 'node:test'
import assert from 'node:assert/strict'
import {platformRequest} from '../../admin-panel/src/services/platform.js'

test('admin sign in waits for readiness and sends credentials only once',async t=>{
 const calls=[]
 t.mock.method(globalThis,'fetch',async(url,init)=>{
   calls.push(url)
   if(url==='/api/health'){
     assert.equal(init.body,undefined)
     return calls.length===1?new Response('Gateway error',{status:502}):Response.json({ok:true})
   }
   return Response.json({error:'Admin login is not configured.'},{status:503})
 })
 const {res,next}=await platformRequest('login',{username:'fixture',password:'test'},'',new AbortController())
 assert.equal(res.status,503)
 assert.equal(next.error,'Admin login is not configured.')
 assert.deepEqual(calls,['/api/health','/api/health','/api/admin/login'])
})
