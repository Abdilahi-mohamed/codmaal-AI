import {mobile} from '../modules/mobile.js'
import {groupOf} from './routes.js'
import {check} from '../modules/accounting/ledger.js'
import {authenticate} from '../middleware/authenticate.js'
import {signIn,session} from '../controllers/auth.controller.js'
import {workspaceController} from '../controllers/workspace.controller.js'
import {assistant} from '../controllers/ai.controller.js'
import {transactions} from '../controllers/transactions.controller.js'
import {review} from '../modules/transactions/review.js'
import {platform} from '../modules/platform/platform.service.js'
import {adminLogin,adminLogout} from '../modules/platform/admin-session.js'
import {capabilities} from '../modules/ai/openrouter.js'
import {guestCommand} from '../controllers/ai.controller.js'
export function service(store){
  return async function request(path,body={},token='',query={},mime=''){
    const group=groupOf(path)
    check(group,'Not found',404)
    if(group==='health')return {ok:true,persistent:store.persistent,...capabilities()}
    if(group==='guest')return guestCommand(path,body,mime)
      if(group==='adminAuth'&&path==='admin/login')return adminLogin(body)
        if(group==='adminAuth'){adminLogout(token);return {ok:true}}
    if(group==='platform')return platform(store,path,body,token)
    const ctx={store,path,body,query,mime}
    if(group==='auth')return signIn(ctx)
    Object.assign(ctx,await authenticate({store,path,token}))
    if(group==='mobile'){
      // A simultaneous activity log can update the workspace version.
      // Recheck the user, day, row count and original row before retrying.
      try{return await mobile(ctx)}
      catch(error){
        if(error.status!==409||path==='mobile/day')throw error
        return mobile({...ctx,...await authenticate({store,path,token})})
      }
    }
    if(group==='sessions')return session(ctx)
    if(group==='workspace')return workspaceController(ctx)
    Object.assign(ctx,review(ctx))
    return group==='ai'?assistant(ctx):transactions(ctx)
  }
}
