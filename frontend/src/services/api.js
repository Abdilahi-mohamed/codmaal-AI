export function createClient(base,storage){
  let credentials,rotating
  async function start(){credentials=await storage.read();return !!credentials}
  async function send(path,body,token,mime){
    const res=await fetch(base+'/'+path,{method:body===undefined?'GET':'POST',
      headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body!==undefined?{'Content-Type':mime||'application/json'}:{})},
      body:body===undefined?undefined:mime?body:JSON.stringify(body)})
    if((path==='ai/speech'||path==='ai/guest/speech')&&res.ok)return res.blob()
    const result=await res.json().catch(()=>null)
    if(!res.ok||!result)throw Object.assign(Error(result?.error||'Server '+res.status),{status:res.status})
    return result
  }
  async function save(next){credentials=next;await storage.write(next)}
  async function call(path,body,mime){
    const c=credentials
    try{return await send(path,body,c?.token,mime)}
    catch(error){
      if(error.status!==401||!c||!credentials)throw error
      if(c===credentials){
        rotating??=send('refresh',{},c.refresh).then(next=>credentials===c&&save(next))
          .catch(async e=>{if(e.status===401&&credentials===c)await save(null);throw e}).finally(()=>{rotating=null})
        await rotating
      }
      if(!credentials||credentials.token.split('.')[0]!==c.token.split('.')[0])throw error
      return send(path,body,credentials.token,mime)
    }
  }
  return {start,call,login:async(register,form)=>save(await send(register?'register':'login',form)),
    logout:async()=>{try{await call('logout',{})}finally{await save(null)}},
    approve:p=>call('transactions',{id:p.id,key:p.key,branchId:p.branchId,confirmed:true})}
}
