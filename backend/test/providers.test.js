import {test} from 'node:test'
import assert from 'node:assert/strict'
import {interpret,transcribe,speech,receipt} from '../src/modules/ai/openrouter.js'
import {fresh} from '../src/modules/accounting/ledger.js'
Object.assign(process.env,{OPENROUTER_API_KEY:'test-only',OPENROUTER_STT_MODEL:'mock',OPENROUTER_VISION_MODEL:'mock',OPENROUTER_TTS_MODEL:'mock',OPENROUTER_TTS_VOICE:'mock'})
test('mocked OpenRouter tool output is restricted and cannot authorize anything',async t=>{
 const d=fresh('test','owner')
 d.customers=[{id:'1',name:'test',phone:'hidden phone',debt:900}]
 let proposal={action:'expense',name:'Taxi',amount:5,confirmed:true,tenant:'other'}
 t.mock.method(globalThis,'fetch',async(url,init)=>{
   assert.equal(url,'https://openrouter.ai/api/v1/chat/completions')
   assert.doesNotMatch(init.body,/hidden phone|900/)
   return Response.json({choices:[{message:{tool_calls:[{function:{name:'propose',arguments:JSON.stringify(proposal)}}]}}]})
 })
 assert.deepEqual(await interpret('Kharash',d,['expense']),{action:'expense',name:'Taxi',amount:5})
 proposal={action:'platform'}
 await assert.rejects(interpret('change account',d,['expense']))
})
test('mocked audio format, no inferred confidence, voice playback, duplicate document fingerprint',async t=>{
 t.mock.method(globalThis,'fetch',async(url,init)=>{
   const b=JSON.parse(init.body)
   if(url.endsWith('/transcriptions')){
     assert.equal(b.input_audio.format,'m4a')
     assert.equal(b.input_audio.data,'YWJj')
     return Response.json({text:'haa'})
   }
   if(url.endsWith('/speech'))return new Response('mock audio')
   return Response.json({choices:[{message:{content:'{"name":"taxi","amount":3}'}}]})
 })
 assert.deepEqual(await transcribe(Buffer.from('abc'),'audio/m4a'),{text:'haa',confidence:null})
 assert.equal((await speech('test')).toString(),'mock audio')
 const img=Buffer.from([255,216,255,1])
 assert.equal((await receipt(img,'image/jpeg')).document,(await receipt(img,'image/jpeg')).document)
 await assert.rejects(receipt(Buffer.from('text'),'image/jpeg'))
})

test('voice and text use the same backend key and preserve audio formats',async t=>{
 const routes=[]
 t.mock.method(globalThis,'fetch',async(url,init)=>{
   const body=JSON.parse(init.body)
   routes.push([url.split('/v1/')[1],init.headers.Authorization])
   if(url.endsWith('transcriptions')){
     assert.equal(body.input_audio.format,'m4a')
     return Response.json({text:'Kharash 10 koronto'})
   }
   if(url.endsWith('completions'))return Response.json({choices:[{message:{tool_calls:[{function:{name:'propose',arguments:'{"action":"expense","name":"koronto","amount":10}'}}]}}]})
   assert.equal(body.response_format,'mp3')
   return new Response('test audio',{headers:{'Content-Type':'audio/mpeg'}})
 })
 const transcript=await transcribe(Buffer.from('sample'),'audio/m4a')
 const result=await interpret(transcript.text,fresh('Test','owner'),['expense'])
 assert.equal(result.amount,10)
 assert.equal((await speech(result.name)).toString(),'test audio')
 assert.deepEqual(routes,['audio/transcriptions','chat/completions','audio/speech'].map(path=>[path,'Bearer test-only']))
})
test('provider errors are distinct and do not leak provider responses',async t=>{
 t.mock.method(globalThis,'fetch',async()=>new Response('private details',{status:402}))
 await assert.rejects(speech('test'),e=>e.status===502&&e.message.includes('402')&&!e.message.includes('private'))
})

test('free-only audio uses free chat routing and never calls paid speech',async t=>{
 process.env.OPENROUTER_FREE_ONLY='true'
 t.after(()=>delete process.env.OPENROUTER_FREE_ONLY)
 const calls=[]
 t.mock.method(globalThis,'fetch',async(url,init)=>{
   calls.push([url,JSON.parse(init.body).model])
   return Response.json({choices:[{message:{content:'Kharash 10 koronto'}}]})
 })
 assert.deepEqual(await transcribe(Buffer.from('sample'),'audio/m4a'),{text:'Kharash 10 koronto',confidence:null})
 await assert.rejects(speech('test'),{status:503})
 assert.deepEqual(calls,[['https://openrouter.ai/api/v1/chat/completions','openrouter/free']])
})
