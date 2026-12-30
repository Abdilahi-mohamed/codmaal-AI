import {check,fail,fresh,label,day,summary,apply} from '../modules/accounting/ledger.js'
import {roles,finance} from '../modules/auth/permissions.js'
import {branch,view,publicData,visibleRecord} from '../modules/workspace/workspace.js'
import {interpret,receipt,transcribe,speech,capabilities,localVoice} from '../modules/ai/openrouter.js'
import {correction,asksTodaySales,numbers} from '../modules/ai/language.js'
import {localTranscript} from '../modules/ai/voice.js'

function validateSpeech(text){
  check(typeof text==='string'&&!/\b(password|otp|pin|passcode|sirta)\b/i.test(text)&&text.trim()&&text.length<=700)
}

export function guestCommand(path,body,mime){
  if(path==='ai/guest/transcribe')return localTranscript(body,mime)
  const text=body?.text
  if(path==='ai/guest/speech'){
    validateSpeech(text)
    check(localVoice(),'Codka qalabka isticmaal.',503)
    return speech(text)
  }
  check(typeof text==='string'&&text.trim()&&text.length<=1000)
  if(asksTodaySales(text))return {today:true,date:day()}
  const command=numbers(text)
  const match=command.match(/^(?:(?:waxaan|maanta|manta) )*(?:iibiyey|iibiyay|iibiye|iibshay|iibka|iib|sold) (?:maanta )?(?:(\d+) [^\d]+? (?:midkiiba|kiiba|each|at) )?\$?(\d+(?:\.\d{1,2})?)(?: (?:doollar|dollar|doolar|usd))?$/)
  if(!match)return {message:'Qor lacagta iibka, tusaale ahaan “Iib 25”, ama weydii wadarta iibka maanta.'}
  const quantity=Number(match[1]||1)
  const value=quantity*Math.round(Number(match[2])*100)
  check(Number.isSafeInteger(value)&&value>0&&value<=1e12,'Hubi lacagta iibka.')
  return {saleCents:value,date:day()}
}
export async function assistant({path,body,mime,s,t,u,d,save,allowed,authorize,prepare}){
      const month=new Date().toISOString().slice(0,7)
      if(t.month!==month){t.month=month;t.used=0}
      const cloud=capabilities().ai
      const quota=()=>{if(cloud&&t.monthlyLimit!=null)check((t.used||0)<t.monthlyLimit,'Xadka AI ayaa dhammaaday.',429)}
      const count=()=>{if(!cloud)return;t.used=(t.used||0)+1;const k=path.slice(3);t.usage[k]=(t.usage[k]||0)+1}
      if(path==='ai/speech'){
        validateSpeech(body?.text)
        if(localVoice())return speech(body.text)
        quota();const result=await speech(body.text);count();return save(result)
      }
      if(path==='ai/transcribe'){
        if(localVoice())return localTranscript(body,mime)
        quota();const result=await transcribe(body,mime);count();return save(result)
      }
      if(path==='ai/receipt'){
        authorize({action:'expense'})
        quota();const cmd=await receipt(body,mime);count();return save(prepare(cmd))
      }
      if(path==='ai/interpret'){
        const text=body.text
        check(typeof text==='string'&&text.trim()&&text.length<=1000&&!/\b(password|passcode|pin|otp|furaha|sirta)\b/i.test(text),'Ha gelin sirtaada. Hubi amarka.')
        if(asksTodaySales(text)){
          check(finance(u),'Ma haysatid oggolaanshaha warbixinta iibka.',403)
          const today=day()
          const amount=summary(d,today,today).revenue
          const currency=t.data.currency||'USD'
          return {message:'Iibka maanta waa '+amount+' '+currency+'.',amount,currency,date:today}
        }
        const pending=s.pending
        const edit=pending&&pending.expires>Date.now()?correction(text,pending.command):null
        if(edit)return save(prepare(edit,pending.key))
        if(/^(tirada|qiimaha|lacagta|quantity|price|amount) /i.test(text))return {message:'Dib u diyaari xogta.'}
        if(/immisa.*(?:hadhay|kayd)/i.test(text)){
          const matches=d.inventory.filter(x=>!x.archived&&text.toLowerCase().includes(x.name.toLowerCase()))
          return {message:matches.length===1?matches[0].name+' '+matches[0].stock+' hadhay.':'Magaca alaabta mar kale sheeg.'}
        }
        if(/immisa|warbixin|profit|report|revenue|how much/i.test(text)){
          check(finance(u),'Forbidden',403)
          const start=/maanta|today/i.test(text)?day():/bishan|month/i.test(text)?day().slice(0,7)+'-01':''
          const a=summary(d,start)
          return {message:'Iibka '+a.revenue+', kharashka '+a.expenses+', faa’iidada '+a.profit+' '+(t.data.currency||'USD')+'.'}
        }
        const visible=publicData(d,u)
        const query=text.toLowerCase().trim().replace(/[?.!]+$/,'')
        if(/^(yaa dayn|daymaha|who owes)/.test(query)){
          check(finance(u)||u.role==='cashier','Forbidden',403)
          return {message:visible.customers.filter(x=>x.debt).slice(0,10).map(x=>x.name+' '+x.debt).join(', ')||'Dayn ma jirto.'}
        }
        if(/gabaabsi|dhammaanaysa|low stock/.test(query)){
          return {message:visible.inventory.filter(p=>!p.archived&&p.stock<=(p.minimum??5)).slice(0,10).map(x=>x.name+' '+x.stock).join(', ')||'Kaydku waa ku filan yahay.'}
        }
        const search=query.match(/^(kaydka|stock|raadi|search|macmiilka|customer) (.+)$/)
        if(search){
          const customers=['customer','macmiilka'].includes(search[1])
          const list=customers?visible.customers:visible.inventory
          return {message:list.filter(x=>!x.archived&&x.name.toLowerCase().includes(search[2])).slice(0,5).map(x=>customers?x.name+' · '+x.phone:x.name+' · '+x.stock+' hadhay, qiimuhu waa '+x.price).join('. ')||'Lama helin.'}
        }
        quota();const cmd=await interpret(text,visible,allowed)
        count()
        return save(cmd.action==='clarify'?{message:cmd.message}:prepare(cmd))
      }
    }
