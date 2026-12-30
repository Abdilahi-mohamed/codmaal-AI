import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import {rateLimit} from 'express-rate-limit'
import {fileURLToPath} from 'node:url'
import {openStore} from './repositories/workspaces.js'
import {service} from './routes/dispatch.js'
import {errors} from './middleware/errors.js'
import {httpHandler} from './routes/http.js'

const env=process.env
export const app=express()
const store=await openStore()
const request=service(store)
const origins=(env.CLIENT_URL||env.CLIENT_ORIGIN||'http://localhost:5173').split(',').map(x=>x.trim())
app.use(helmet({contentSecurityPolicy:{directives:{'img-src':["'self'",'https:','data:'],'media-src':["'self'",'blob:']}}}))
app.use(cors({origin:origins}))
app.use('/api',rateLimit({windowMs:60000,limit:180}))
app.use(['/api/login','/api/register','/api/admin/login'],rateLimit({windowMs:60000,limit:12,skipSuccessfulRequests:true,message:{error:"Too many login attempts. Please wait a minute."}}))
app.use('/api/ai',rateLimit({windowMs:60000,limit:25}))
app.use(express.json({limit:'48kb'}))
app.use(['/api/ai/transcribe','/api/ai/guest/transcribe'],express.raw({type:['audio/*','video/webm'],limit:'10mb'}))
app.use('/api/ai',express.raw({type:['image/png','image/jpeg'],limit:'5mb'}))
app.use('/api',httpHandler(request))
app.use(express.static(fileURLToPath(new URL('../../admin-panel/dist/',import.meta.url))))
app.use(errors)
export const server=app.listen(Number(env.PORT||4000),env.HOST||(env.RENDER==='true'?'0.0.0.0':'127.0.0.1'),()=>console.log('Codmaal API',store.persistent?'MongoDB':'Temporary memory'))
