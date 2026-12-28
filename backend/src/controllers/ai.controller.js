import {check,fail,fresh,label,day,summary,apply} from '../modules/accounting/ledger.js'
import {roles,finance} from '../modules/auth/permissions.js'
import {branch,view,publicData,visibleRecord} from '../modules/workspace/workspace.js'
import {interpret,receipt,transcribe,speech,capabilities} from '../modules/ai/openrouter.js'
import {correction} from '../modules/ai/language.js'
export async function assistant({path,body,mime,s,t,u,d,save,allowed,authorize,prepare}){
      const month=new Date().toISOString().slice(0,7)
      if(t.month!==month){t.month=month;t.used=0}
      const cloud=capabilities().ai
      const quota=()=>{if(cloud&&t.monthlyLimit!=null)check((t.used||0)<t.monthlyLimit,'Xadka AI ayaa dhammaaday.',429)}
      const count=()=>{if(!cloud)return;t.used=(t.used||0)+1;const k=path.slice(3);t.usage[k]=(t.usage[k]||0)+1}
      if(path==='ai/speech'){
        check(typeof body.text==='string'&&!/\b(password|otp|pin|passcode|sirta)\b/i.test(body.text)&&body.text.trim()&&body.text.length<=700)
        quota();const result=await speech(body.text);count();return save(result)
      }
      if(path==='ai/transcribe'){
        quota();const result=await transcribe(body,mime);count();return save(result)
      }
      if(path==='ai/receipt'){
        authorize({action:'expense'})
        quota();const cmd=await receipt(body,mime);count();return save(prepare(cmd))
      }
      if(path==='ai/interpret'){
        const text=body.text
        check(typeof text==='string'&&text.trim()&&text.length<=1000&&!/\b(password|passcode|pin|otp|furaha|sirta)\b/i.test(text),'Ha gelin sirtaada. Hubi amarka.')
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
