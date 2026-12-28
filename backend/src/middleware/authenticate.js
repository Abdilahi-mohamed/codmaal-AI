import {branch,view,publicData,visibleRecord} from '../modules/workspace/workspace.js'
import {owner,normalize,emailOf,password,issue,derive,digest} from '../modules/auth/credentials.js'
import {check} from '../modules/accounting/ledger.js'
export async function authenticate({store,path,token}){
    const [id,secret,extra]=token.split('.')
    check(extra===undefined&&id?.length===36&&secret?.length===43,'Login ayaa loo baahan yahay.',401)
    const t=await store.get(id)
    check(t&&!t.suspended,'Login ayaa loo baahan yahay.',401)
    normalize(t)
    const refresh=path==='refresh'
    const s=t.sessions.find(x=>x[refresh?'refresh':'access']===digest(secret))
    check(s&&(refresh||s.expires>Date.now()),'Login ayaa loo baahan yahay.',401)
    const u=s.uid==='owner'?owner(t):t.users.find(x=>x.id===s.uid)
    check(u?.active&&(!u.branchId||u.branchId===s.branchId),'Forbidden',403)
    const d=branch(t,s.branchId)
    const save=async result=>{await store.save(t);return result}
    const snapshot=()=>view(t,s,u,branch(t,s.branchId))
    return {t,s,u,d,save,snapshot}
}
