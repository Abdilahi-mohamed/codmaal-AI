import {setTimeout as wait} from 'node:timers/promises'
import {workspaceModel} from '../models/Workspace.js'

export async function connectAtlas(uri,driver,delay=wait){
  for(let attempt=0;;attempt++){
    try{
      await driver.connect(uri,{serverSelectionTimeoutMS:30000,maxPoolSize:15})
      return
    }catch(error){
      const dns=['querySrv','queryTxt'].includes(error.syscall)
      if(dns&&attempt<2&&['ECONNREFUSED','ETIMEOUT','EAI_AGAIN','ESERVFAIL'].includes(error.code)){
        await delay(1000*2**attempt)
        continue
      }
      if(dns)throw Object.assign(new Error('MongoDB DNS lookup failed. Check the Atlas hostname and DNS service.'),{code:error.code,syscall:error.syscall})
      throw error
    }
  }
}

export async function connect(env){
  const {default:mongoose}=await import('mongoose')
  await connectAtlas(env.MONGODB_URI,mongoose)
  return workspaceModel(mongoose)
}
