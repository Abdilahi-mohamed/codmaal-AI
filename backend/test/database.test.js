import test from 'node:test'
import assert from 'node:assert/strict'
import {connectAtlas} from '../src/config/database.js'

test('retry temporary Atlas DNS errors before connecting',async()=>{
  const delays=[]
  let calls=0
  await connectAtlas('fixture',{async connect(){
    if(++calls<3)throw {syscall:'querySrv',code:'ECONNREFUSED'}
  }},ms=>delays.push(ms))
  assert.deepEqual(delays,[1000,2000])
  assert.equal(calls,3)
})
test('stop after three DNS failures and never retry rejected credentials',async()=>{
  for(const [error,expected] of [[{syscall:'queryTxt',code:'ETIMEOUT'},3],[{code:18},1]]){
    let calls=0
    await assert.rejects(connectAtlas('fixture',{async connect(){calls++;throw error}},()=>{}),{code:error.code})
    assert.equal(calls,expected)
  }
})
