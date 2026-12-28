import {check,fail,fresh,label,day,summary,apply} from '../modules/accounting/ledger.js'
import {commit} from '../modules/transactions/review.js'
export function transactions(context){
 const {path,body,s,save,prepare}=context
    if(path==='cancel'){s.pending=null;return save({ok:true})}
 if(path==='transactions')return commit(context)
    if(path==='prepare'){
      check(body.branchId===s.branchId,'Laan kale ayaa la doortay.',409)
      return save(prepare(body.command,body.key))
    }
}
