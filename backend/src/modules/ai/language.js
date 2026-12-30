const words={hal:1,kow:1,laba:2,saddex:3,afar:4,shan:5,lix:6,toddoba:7,todoba:7,siddeed:8,sagaal:9,toban:10,labaatan:20,soddon:30,afartan:40,konton:50,boqol:100,one:1,two:2,three:3,four:4,five:5,ten:10,twenty:20}
export function numbers(t){
  return t.trim().toLowerCase().replace(/[.!?]+$/,'').replace(/\b[a-z]+\b/g,x=>Object.hasOwn(words,x)?words[x]:x)
    .replace(/\b(\d+) (?:iyo|and) (\d+)\b/g,(_,a,b)=>Number(a)+Number(b))
}
export function asksTodaySales(text){
  const query=text.toLowerCase().replace(/[’']/g,'')
  return /\b(maanta|manta|today)\b/.test(query)
    && /\b(iib\w*|ibiyay|ibiyey|sales|sold)\b/.test(query)
    && /\b(xisaabi\w*|xisabi\w*|xisaab\w*|immisa|imisa|intee|sheeg|wadarta|warbixin|total|how much|show)\b/.test(query)
}

export function correction(text,c){
  const m=numbers(text).match(/^(tirada|qiimaha|lacagta|quantity|price|amount) (?:ka dhig|to) \$?(\d+(?:\.\d+)?)(?: dollar)?$/)
  if(!m||!c||c.items)return
  const k=/tirada|quantity/.test(m[1])?'qty':/qiimaha|price/.test(m[1])?'price':'amount'
  if(Object.hasOwn(c,k))return {...c,[k]:Number(m[2])}
}
export function parseLocal(text,inventory,customers=[]){
  const s=numbers(text)
  const exact=(list,name)=>{const matches=list.filter(x=>!x.archived&&x.name.toLowerCase()===name.trim());return matches.length===1?matches[0]:null}
  let m=s.match(/^(?:waxaan )?(?:iibiyey|iibiyay|iibshay|iibisay|sold|sell|iibi) (\d+) (.+?) (?:oo )?(?:midkiiba|at|each) (?:yahay )?\$?\s*(\d+(?:\.\d+)?)(?: dollar| doollar| each)?$/)
  if(m){
    const p=exact(inventory,m[2])
    if(p)return {action:'sale',productId:p.id,qty:+m[1],price:+m[3],paid:true}
    return {action:'clarify',message:'Alaabta kaydka lagama helin. Hubi magaca ama ku dar alaabta.'}
  }
  m=s.match(/^(?:waxaan )?(.+?) dayn ku siiyey (\d+) (?:kiilo oo )?(.+?)(?: ah)?,? (?:halkii kiilona waa|midkiiba) (\d+(?:\.\d+)?)(?: dollar)?$/)
  if(m){
    const p=exact(inventory,m[3]),customer=exact(customers,m[1])
    if(p&&customer)return {action:'sale',productId:p.id,customerId:customer.id,qty:+m[2],price:+m[4],paid:false}
  }
  m=s.match(/^(?:waxaan )?(?:bixiyey|bixiyay|kharash|spent|expense) \$?\s*(\d+(?:\.\d+)?)\s*(?:dollar|doollar)?\s*(?:oo |on )?(.+)?$/)
  if(m)return {action:'expense',name:m[2]||'Kharash',amount:+m[1]}
  m=s.match(/^(?:ku dar |add )?(macmiil|customer|supplier|alaab-qeybiye) (.+)$/)
  if(m)return {action:/macmiil|customer/.test(m[1])?'customer':'supplier',name:m[2]}
  m=s.match(/^(dayn|repayment|debt|soo celiyey) (.+) \$?(\d+(?:\.\d+)?)$/)
  if(m){
    const person=exact(customers,m[2])
    if(person)return {action:/dayn|debt/.test(m[1])?'debt':'repayment',customerId:person.id,amount:+m[3]}
  }
  m=s.match(/^(?:alaab|product) (.+) (\d+) (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)$/)
  if(m)return {action:'product',name:m[1],stock:+m[2],cost:+m[3],price:+m[4]}
  m=s.match(/^(?:soo iibiyey|purchase) (\d+) (.+?) (?:midkiiba|at) (\d+(?:\.\d+)?)$/)
  if(m){const p=exact(inventory,m[2]);if(p)return {action:'purchase',qty:+m[1],productId:p.id,cost:+m[3]}}
  return {action:'clarify',message:'Sheeg magaca, tirada iyo qiimaha. Tusaale, iibiyey shan kabo midkiiba labaatan.'}
}

