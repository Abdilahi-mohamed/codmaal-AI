export const today = (now=Date.now()) => new Date(now+10800000).toISOString().slice(0,10)
export const money = cents => '$'+(cents/100).toFixed(2)

const words = {
  hal:1,kow:1,laba:2,saddex:3,sadex:3,afar:4,shan:5,lix:6,toddoba:7,todoba:7,
  siddeed:8,sideed:8,sagaal:9,toban:10,labaatan:20,soddon:30,sodon:30,
  afartan:40,konton:50,lixdan:60,toddobaatan:70,siddeetan:80,sagaashan:90
}

// Keep the physical measure separate from unit, which is the price in cents.
const measures = {
  kiish:'kiish',kiisha:'kiish',kiisho:'kiish',kiishash:'kiish',kish:'kiish',kisho:'kiish',kiis:'kiish',
  kiilo:'kiilo',kilo:'kiilo',kg:'kiilo',kiilogaraam:'kiilo',
  litir:'litir',liitar:'litir',litar:'litir',liitir:'litir',
  dhalo:'dhalo',dhalooyin:'dhalo',kartoon:'kartoon',katoon:'kartoon',kartoonno:'kartoon',
  baakad:'baakad',baakado:'baakad',xirmo:'xirmo',xidhmo:'xirmo',xirmooyin:'xirmo',
  xabbo:'xabbo',xabo:'xabbo',xabadood:'xabbo',xabbadood:'xabbo'
}
const names = {bariisa:'bariis',bariiska:'bariis',bariisah:'bariis',bariiskaa:'bariis',
  sonkorta:'sonkor',burka:'bur',saliidda:'saliid',biyaha:'biyo',caanaha:'caano'}

function normalizeSale(text){
  return text
    .replace(/^[bw]ariiss?add?ex (?=\S)/,'bariis saddex ')
    .replace(/^wariis (?=\S)/,'bariis ')
    .replace(/\b(kiisho?|kish[o]?|mid)\s*kastaa?\s+na\b/g,'$1 kastaana')
    .replace(/\bkiish(?:o|a)\s*(?=kasta|walba)/g,'kiish ')
    .replace(/\b(kiisho?|kisho?|kiishoo)\s*(?:oo\s*)?sonkor(?:ta|a)?(?:ah)?\b/g,'kiish sonkor')
    .replace(/\b(sonkor|bariis)ah\b/g,'$1 ah')
    .replace(/^(?:bari|wari) ?istirada /,'bariis tirada ')
    .replace(/^(?:alaabtu|alaabta|magaca alaabta) (?:waa )?/,'')
    // Local Somali Whisper occasionally joins the count to the measure.
    .replace(/^waxaan iyo miyay (?=\w+kiisho{0,2} )/,'')
    .replace(/^(?:(?:waxaan|waxan|waxaanu|maanta|manta|aan|waan|iibiyey|iibiyay|ibiyey|ibiyay|iibshay|iibiye|iib|alaabta|magaca|waa) )+/,'')
    .replace(/\b(hal|laba|sadd?ex|afar|shan|lix|todd?oba|siddeed|sagaal|toban|\d+)(?=ki?ish(?:a|oo?)?\b|kiilo\b|xabbo\b)/g,'$1 ')
    .replace(/\bki?ishoo\b/g,'kiish oo')
    .replace(/\bkeef oo pariis\b/g,'kiish oo bariis')
    .replace(/\b(?:kiish|kiis|kiisho) oo (?:pariis|wariis)\b/g,'kiish oo bariis')
    .replace(/\b(toban|afar|sadd?ex|shan|laba|lix|hal|todd?oba|siddeed|sagaal)(?=doo?ll?ar\b)/g,'$1 ')
    .replace(/\b(?:waa|qaa)(?=hal\b|laba\b|sadd?ex\b|afar\b|shan\b|lix\b|todd?oba\b|siddeed\b|sagaal\b|toban\b|\d)/g,'waa ')
    .replace(/\b(?:mid|kiish|kiis|kish|kiilo|litir|dhalo|kartoon|baakad|xabbo|xabo|xirmo)\s*(?:walba|walaba|waliba|warba|kastaa?|keliya|kiiba|kiibaa|diiba|tiiba|giiba)(?:na)?\b/g,' ')
    .replace(/\b(?:halkii|halki) (?:kiish|kiis|kish|kiilo|litir|dhalo|kartoon|baakad|xabbo|xabo|xirmo)(?:na)?\b/g,' ')
    .replace(/\b[a-z]+\b/g,w=>Object.hasOwn(words,w)?words[w]:w)
    .replace(/\b(?:(\d+) )?(boqol|kun)\b/g,(_,n,scale)=>(n||1)*(scale==='kun'?1000:100))
    .replace(/\b(\d+) iyo (\d+)\b/g,(_,a,b)=>Number(a)+Number(b))
    .replace(/\b(\d+) dhibic (\d+)\b/g,'$1.$2')
    .replace(/\b(?:tirada|tiradu|[qc]iimaha|qiimuhu|qiimahoodu|qiimaheedu|qiimihiisu|qiimihiisuna|qiimahuna|kiiba|waa|oo|ah|yahay|tahay|iyo|ku)\b|\$/g,' ')
    .replace(/\s*(?:doolla|doollar|doolar|dollar|dolar|doolor|doolarba|usd)\s*$/,'')
    .replace(/\s+/g,' ').trim()
}

// Ambiguous recognition needs a review before it can affect the ledger.
const uncertainSugar=/\b(?:kiishan koox|kii shasan kor) ah\s*[,،]?\s*(?:kiish|kii|kiv)\s*kasta/i
export function reviewSpeech(input){
  const text=input.replace(/\b(hal|laba|sadd?ex|afar|shan|lix|todd?oba|siddeed|sagaal|toban|\d+)(?=kii shasan kor)/i,'$1 ')
  if(!uncertainSugar.test(text))return null
  const candidate=text.replace(/^dhanta /i,'maanta ').replace(uncertainSugar,'kiish sonkor ah kiish kasta')
    .replace(/door laar\b/i,'doollar')
  const row=command(candidate)
  return row?.name==='Sonkor'&&row.measure==='kiish'?editText(row):null
}

export function command(input){
  if(uncertainSugar.test(input))return null
  const text=input.toLowerCase().replace(/[,،:;!?"“”]+|\.(?!\d)/g,' ').replace(/\s+/g,' ').trim()
  if(/^(?:fadlan )?(?:(?:(?:biya|bh?ii?|dhii?|ii?)\s*)?(?:wiiseeg|tus|d[uo]s|shee?[gk]|soo tus) )?(?:natii?[jg]ada|natiijooyinka|xisaabta|xisabta)(?: maanta)?$/.test(text)
    || (/\b(?:maanta|manta|today)\b/.test(text)&&/\b(?:iib\w*|sales|sold)\b/.test(text)
      && /\b(?:xisaabi\w*|xisabi\w*|xisaab\w*|imm?isa|intee|sheeg|wadarta|warbixin|total|how much|show)\b/.test(text)))return {today:true}
  // Never treat a question, a purchase, a negation or a total as a unit price.
  if(/\?|\b(?:ma|aanan|lama|ha|imisa|immisa|intee|natiijada|wadarta|wadar|dhammaan|guud|kharash|dayn|deyn|iibsaday|gatay|soo iib|soo iibiyay|soo iibiyey|iibin|jooji|tirtir)\b/.test(input.toLowerCase()))return null
  const parts=normalizeSale(text).split(' ')
  const units=parts.filter(w=>Object.hasOwn(measures,w))
  if(units.length>1)return null
  const measure=measures[units[0]]
  const sale=parts.filter(w=>w!==units[0]).join(' ')
  const forward=sale.match(/^([a-z][a-z '’-]{0,79}) (\d+) (\d+(?:\.\d{1,2})?)$/)
  const reverse=sale.match(/^(\d+) ([a-z][a-z '’-]{0,79}) (\d+(?:\.\d{1,2})?)$/)
  if(!forward&&!reverse)return null
  const [,raw,count,price]=forward||[null,reverse[2],reverse[1],reverse[3]]
  const name=Object.hasOwn(names,raw)?names[raw]:raw
  const quantity=Number(count), unit=Math.round(Number(price)*100)
  if(!quantity||!unit||quantity*unit>1e12)return null
  return {name:name[0].toUpperCase()+name.slice(1),quantity,unit,...(measure&&measure!=='xabbo'?{measure}:{})}
}

export function editText(row){
  return [row.name,row.quantity,row.measure,(row.unit/100).toFixed(2)].filter(Boolean).join(' ')
}

export async function recordEntry(value,book,index,call){
  const row=command(value)
  if(row?.today)return row
  if(!row)throw Error('Iib lama kaydin. Ku celi ama sax magaca alaabta, tirada iyo qiimaha halkii xabbo.')
  if(book.date!==today())throw Error('Maalintu way is beddeshay. Dib u fur diiwaanka.')
  return call('mobile/save',{...row,index,original:book.rows[index],date:book.date,count:book.rows.length})
}

export function totals(rows,opening=0){
  return rows.reduce((sum,row)=>({
    quantity:sum.quantity+row.quantity,
    cents:sum.cents+row.quantity*row.unit
  }),{quantity:0,cents:opening})
}

function amount(cents){
  const coins=cents%100
  const dollars=Math.floor(cents/100)
  const fraction=(coins===1?'hal':coins)+' senti'
  if(!dollars&&coins)return fraction
  return (dollars===1?'hal':dollars)+' doollar'+(coins?' iyo '+fraction:'')
}

export function report({quantity,cents},rows=[]){
  const lines=rows.map(({quantity,name,measure='xabbo',unit},i)=>{
    const start=i===0?'Maanta waxaad iibisay ':'Waxaad kaloo iibisay '
    return start+(quantity===1?'hal':quantity)+' '+measure+' oo '+name.toLowerCase()+' ah. Qiimaha halkii '+measure+' waa '+amount(unit)+'. Wadarta iibkani waa '+amount(quantity*unit)+'.'
  })
  if(!lines.length)lines.push(quantity?'Maanta waxaad iibisay '+quantity+' xabbo.':'Maanta wax iib ah lama diiwaangelin.')
  const opening=cents-totals(rows).cents
  if(rows.length&&opening>0)lines.push('Lacagtii hore waa '+amount(opening)+'.')
  lines.push('Wadarta guud waa '+amount(cents)+'.')
  return lines.join(' ')
}

// Keep full reports within the speech API's per-request limit, without cutting a sentence.
export function speechParts(text){
  const parts=[]
  // Start playback after one sentence, then prepare short chunks while it plays.
  for(const sentence of text.split(/(?<=\.)\s+/).filter(Boolean)){
    const index=parts.length-1
    if(index<=0||parts[index].length+sentence.length>=105)parts.push(sentence.trim())
    else parts[index]+=' '+sentence
  }
  return parts
}

export function quantityLabel(rows){
  const counts=new Map()
  for(const {measure='xabbo',quantity} of rows)counts.set(measure,(counts.get(measure)||0)+quantity)
  return Array.from(counts,([name,n])=>n+' '+name).join(', ')||'0 xabbo'
}
