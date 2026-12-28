import test from 'node:test'
import assert from 'node:assert/strict'
import {openStore} from '../src/repositories/workspaces.js'
import {service} from '../src/routes/dispatch.js'
import {randomUUID} from 'node:crypto'
// Explicitly opt in with an isolated database ending in _test.
test('MongoDB persistence and conflicting writes',{skip:!process.env.CODMAAL_TEST_URI},async t=>{
 const uri=process.env.CODMAAL_TEST_URI
 assert.match(new URL(uri).pathname,/^\/codmaal[\w]*_test$/)
 const store=await openStore({MONGODB_URI:uri})
 const {default:mongoose}=await import('mongoose')
 t.after(()=>mongoose.disconnect())
 const api=service(store)
 const account={email:randomUUID()+'@example.org',business:'Integration test',owner:'Test',password:randomUUID()}
 const {token}=await api('register',account)
 const id=token.split('.')[0]
 const first=await store.get(id),second=await store.get(id)
 assert.equal(first.data.business,'Integration test')
 await store.save(first)
 await assert.rejects(store.save(second),{status:409})
 assert.equal((await api('workspace',{},token)).tenant,id)
})
