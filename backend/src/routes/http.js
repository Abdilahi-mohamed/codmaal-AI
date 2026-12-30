import {check} from '../modules/accounting/ledger.js'
import {methodFor} from './routes.js'
export const httpHandler=request=>async(req,res)=>{
  res.set('Cache-Control','no-store')
  const path=req.path.slice(1)
  check(req.method===methodFor(path),'Method not allowed',405)
  check(req.body!==null&&!Array.isArray(req.body))
  const local=process.env.NODE_ENV!=='production'&&path.startsWith('admin/')&&
    ['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress)&&
    /^(localhost|127\.0\.0\.1):(4000|5173)$/.test(req.headers.host)&&
    req.headers['sec-fetch-site']==='same-origin'&&req.headers['x-codmaal-local']==='1'&&
    (!req.headers.origin||req.headers.origin==='http://'+req.headers.host)
  const token=local?process.env.PLATFORM_ADMIN_TOKEN:req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1]||''
  const result=await request(path,req.body,token,req.query,req.headers['content-type']?.split(';')[0])
  if(Buffer.isBuffer(result))return res.type(result.toString('ascii',0,4)==='RIFF'?'audio/wav':'audio/mpeg').send(result)
  res.status(path==='register'?201:200).json(result)
}
