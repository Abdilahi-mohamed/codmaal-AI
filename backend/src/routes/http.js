import {check} from '../modules/accounting/ledger.js'
import {methodFor} from './routes.js'
export const httpHandler=request=>async(req,res)=>{
  res.set('Cache-Control','no-store')
  const path=req.path.slice(1)
  check(req.method===methodFor(path),'Method not allowed',405)
  check(req.body!==null&&!Array.isArray(req.body))
  const token=req.headers.authorization?.match(/^Bearer (\S+)$/i)?.[1]||''
  const result=await request(path,req.body,token,req.query,req.headers['content-type']?.split(';')[0])
  if(Buffer.isBuffer(result))return res.type(result.toString('ascii',0,4)==='RIFF'?'audio/wav':'audio/mpeg').send(result)
  res.status(path==='register'?201:200).json(result)
}
