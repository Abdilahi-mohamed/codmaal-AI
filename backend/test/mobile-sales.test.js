import test from 'node:test'
import assert from 'node:assert/strict'
import {command,totals,today,report,editText,quantityLabel,speechParts,recordEntry,reviewSpeech} from '../../frontend/src/modules/voice/sales.js'

test('spoken sugar sales preserve sack price and shorthand rice still works',async()=>{
 for(const phrase of [
  'maanta waxan iibiyay 4 kiisho sonkor ah ,kiish kastaana waa 10$',
  'Maanta waxaan iibiyey afar kiisho sonkor ah, kiish kastaana waa toban doollar.',
  'waxan iibiyay afarkiisho sonkorah، kiish kastaa na waa tobandoolar',
  'Waxaan iibiyay 4 kiishosonkor ah kiishkastaana waa $10'
 ]){
  const row=await recordEntry(phrase,{rows:[],date:today()},null,(_,body)=>body)
  assert.deepEqual([row.name,row.quantity,row.measure,row.unit,totals([row]).cents],['Sonkor',4,'kiish',1000,4000])
  assert.equal(reviewSpeech(phrase),null)
 }
 for(const phrase of ['bariis,3,4','wariisaddex afar','bariis saddex afar']){
  assert.deepEqual(command(phrase),{name:'Bariis',quantity:3,unit:400})
 }
 const unclear='dhanta waxaan iibiyay afar kiishan koox ah kiish kastaana waa toban doolar'
 assert.equal(command(unclear),null)
 assert.equal(reviewSpeech(unclear),'Sonkor 4 kiish 10.00')
 assert.equal(reviewSpeech('manta waxaan iibiyay afarkii shasan kor ah kii kastaana waa toban door laar'),'Sonkor 4 kiish 10.00')
})

test('joined Somali sack counts save once at the spoken price per sack',async()=>{
 for(const [text,quantity] of [
  ['waxan iibiyay 2 kiishoo bariisa mid kastaana waa 5$',2],
  ['Waxaan iibiyay shankiishoo bariis ah, mid kastaana waa shan doollar.',5],
  ['Bariis,5kiish,5$',5]
 ]){
  const saved=[]
  await recordEntry(text,{date:today(),rows:[]},null,(path,row)=>{
   assert.equal(path,'mobile/save')
   saved.push([row.name,row.quantity,row.measure,row.unit,totals([row]).cents])
  })
  assert.deepEqual(saved,[['Bariis',quantity,'kiish',500,quantity*500]])
 }
})

test('natural Somali and local Whisper transcriptions separate sacks from rice',()=>{
 const rice={name:'Bariis',quantity:5,measure:'kiish',unit:500}
 for(const spoken of [
  'waxan iibiyay 5 kisho bariisa mid walabana waa 5$',
  'Waxaan iibiyay shan kiish oo bariis ah, mid walbana waa shan doollar.',
  'Waxaan iibiyey 5 kiish bariis ah kiish walba waa $5.',
  'Bariis, 5 kiish, kiish walba waa 5$',
  '5 kiish oo bariis ah, kiishkiiba waa 5 doolar',
  'waxaan iibiyay shan keef oo pariis ah mid warbana qaashan doolar',
  'waxaan iyo miyay shankiisho bariisa mid walbana waa shan doolar',
  'waxaan iibiyay shan kiisha bariisa mid walbana waa shan doolor',
  'waxaan iibiyay shan kiis oo bariis ah kiis kiiba shan doolor',
  editText(rice)
 ])assert.deepEqual(command(spoken),rice,spoken)
 assert.equal(totals([rice]).cents,2500)
 assert.deepEqual(command('waxaan iibiyay saddex kiish oo sonkor ah midkiiba waa $labaatan'),
  {name:'Sonkor',quantity:3,measure:'kiish',unit:2000})
 assert.deepEqual(command('Waxaan iibiyay 2 kiilo sonkor cad ah halkii kiilo waa $1.25'),
  {name:'Sonkor cad',quantity:2,measure:'kiilo',unit:125})
})

test('voice stop saves once and excludes reports, incomplete and non-sale speech',async()=>{
 const book={date:today(),rows:[]}
 const calls=[]
 const send=async(path,body)=>{calls.push({path,body});return {rows:[body]}}
 for(const text of ['5 kiish oo bariis ah','Waxaan iibiyay 5 kiish oo bariis ah wadarta waa 25',
  'Ma iibiyay 5 kiish bariis ah 5?','Waxaan soo iibiyay 3 kiilo sonkor 5',
  'Waxaan iibiyay 5 kiish 5','Ma iibin 5 kiish oo bariis ah 5','Bariis 3 5 sonkor 2 4']){
   await assert.rejects(recordEntry(text,book,null,send),/lama kaydin/)
 }
 assert.deepEqual(await recordEntry('Ii sheeg natiijada',book,null,send),{today:true})
 assert.equal(calls.length,0)
 const result=await recordEntry('waxan iibiyay 5 kisho bariisa mid walabana waa 5$',book,null,send)
 assert.equal(calls.length,1)
 assert.equal(calls[0].path,'mobile/save')
 assert.equal(calls[0].body.index,null)
 assert.equal(totals(result.rows).cents,2500)
})

test('voice report describes each unit and price before the exact combined total',()=>{
 const rows=[command('Bariis 5 kiish 5'),command('Sonkor 2 kiilo 1.25')]
 assert.equal(quantityLabel(rows),'5 kiish, 2 kiilo')
 const text=report(totals(rows),rows)
 assert.match(text,/Maanta waxaad iibisay 5 kiish oo bariis ah. Qiimaha halkii kiish waa 5 doollar./)
 assert.match(text,/2 kiilo oo sonkor ah. Qiimaha halkii kiilo waa hal doollar iyo 25 senti./)
 assert.match(text,/Wadarta guud waa 27 doollar iyo 50 senti\.$/)
 assert.ok(text.includes('Wadarta iibkani waa 25 doollar.'))
 assert.ok(text.includes('Wadarta iibkani waa 2 doollar iyo 50 senti.'))
 assert.ok(report(totals(rows,100),rows).endsWith('Lacagtii hore waa hal doollar. Wadarta guud waa 28 doollar iyo 50 senti.'))
 assert.ok(report(totals([]),[]).endsWith('Wadarta guud waa 0 doollar.'))
 const many=Array(35).fill(rows).flat()
 const full=report(totals(many),many)
 const parts=speechParts(full)
 assert.equal(parts[0],full.split('. ')[0]+'.')
 assert.deepEqual(speechParts('Qiimaha waa 2.50. Wadarta waa 5.'),['Qiimaha waa 2.50.','Wadarta waa 5.'])
 assert.ok(parts.length>1&&parts.every(x=>x.length<=700))
 assert.equal(parts.join(' '),full)
})

test('spoken rows and numeric corrections use unit cents',()=>{
 for(const phrase of ['Bariis, tirada saddex, qiimaha shan doollar.',
  'wariistirada saddex qiimaha shan doolla','wari istirada saddex ciimaha shan doolar','wari istirada saddex qiimaha shan doolar','Bariis 3 5.00','Waxaan iibiyay 3 bariis midkiiba 5']){
  assert.deepEqual(command(phrase),{name:'Bariis',quantity:3,unit:500})
 }
 assert.deepEqual(command('Sonkor cad 2 $1.25'),{name:'Sonkor cad',quantity:2,unit:125})
 for(const phrase of ['Bariis 3','Bariis 0 2','Biyo 5 -1','Biyo 3 1.234',''])assert.equal(command(phrase),null)
})
test('results commands never create sales',()=>{
 for(const phrase of ['bisheeg natiijada','biyasheeg natiijada','Ii sheeg natiijada','dhiisheeg natiijada','ii sheg natiijada','Itus natijada','I tus natiijada!','dus natiijada','dos natiigada','i tus xisaabta maanta','Immisa ayaan maanta iibiyay?'])
  assert.deepEqual(command(phrase),{today:true})
})
test('daily totals include earlier balance and roll over at Somali midnight',()=>{
 const total=totals([command('Bariis 3 5'),command('Biyo 2 0.15')],100)
 assert.deepEqual(total,{quantity:5,cents:1630})
 assert.match(report(total),/16 doollar iyo 30 senti/)
 assert.deepEqual(totals([]),{quantity:0,cents:0})
 assert.equal(today(Date.parse('2026-04-01T20:59:59Z')),'2026-04-01')
 assert.equal(today(Date.parse('2026-04-01T21:00:00Z')),'2026-04-02')
})

test('accept the Somali recognizer spelling for a daily report',()=>{
 assert.equal(command('wiiseeg natiijada maanta')?.today,true)
})
