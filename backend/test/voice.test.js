import test from 'node:test'
import assert from 'node:assert/strict'
import {publicVoice,settings} from '../src/modules/ai/voice.js'
import {capabilities,interpret} from '../src/modules/ai/openrouter.js'

test('local defaults and privacy',()=>{
 const c=settings({})
 assert.equal(c.STT_MODEL,'hamaada/whisper-finetuned-somali-stt')
 assert.equal(c.TTS_MODEL,'facebook/mms-tts-som')
 assert.equal(c.VOICE_MAX_DURATION_SECONDS,120)
 assert.throws(()=>settings({VOICE_DATABASE_STORAGE:'true'}))
 assert.throws(()=>settings({STT_MODEL:'../other'}))
 assert.throws(()=>settings({TTS_VOLUME:'2'}))
})

test('local speech keeps OpenRouter commands and receipts available',async t=>{
 const saved={...process.env}
 t.after(()=>{process.env=saved})
 Object.assign(process.env,{
  STT_MODEL:settings({}).STT_MODEL,
  TTS_MODEL:settings({}).TTS_MODEL,
  OPENROUTER_API_KEY:'test-only',
  OPENROUTER_CHAT_MODEL:'openrouter/free',
  OPENROUTER_VISION_MODEL:'openrouter/free'
 })
 const health=capabilities()
 assert.equal(health.ai,true)
 assert.equal(health.vision,true)
 assert.deepEqual(health.voice,publicVoice())
 assert.ok(!JSON.stringify(health).includes('test-only'))
 t.mock.method(globalThis,'fetch',async(url,options)=>{
  assert.equal(url,'https://openrouter.ai/api/v1/chat/completions')
  assert.equal(options.headers.Authorization,'Bearer test-only')
  const proposal={action:'expense',name:'Koronto',amount:10}
  const fn={name:'propose',arguments:JSON.stringify(proposal)}
  return Response.json({choices:[{message:{tool_calls:[{function:fn}]}}]})
 })
 const result=await interpret('Kharash 10 koronto',{inventory:[],customers:[],suppliers:[]},['expense'])
 assert.equal(result.amount,10)
})
