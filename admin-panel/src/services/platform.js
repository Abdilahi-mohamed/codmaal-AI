const base=globalThis.location?.hostname==='codmaal-ai.vercel.app'?'/api':(import.meta.env?.VITE_API_URL||'/api').replace(/\/+$/,'')
// Only retry the read-only readiness probe. Never replay a password or admin action.
async function waitForBackend(signal){
  for(let attempt=0;attempt<4;attempt++){
    const res=await fetch(base+'/health',{signal,cache:'no-store'})
    if(res.ok&&(await res.json().catch(()=>null))?.ok)return
    if(![502,503,504].includes(res.status)||attempt===3)
      throw Error('The admin server is unavailable. Please try again in a minute.')
    await new Promise(resolve=>setTimeout(resolve,1000*2**attempt))
    signal.throwIfAborted()
  }
}
export async function platformRequest(action,body,token,c){
     if(action==='login')await waitForBackend(c.signal)
     const res=await fetch(base+'/admin/'+action,{method:body?'POST':'GET',signal:c.signal,cache:'no-store',
       headers:{...(token?{Authorization:'Bearer '+token}:{'X-Codmaal-Local':'1'}),'Content-Type':'application/json'},body:JSON.stringify(body)})
     const next=await res.json().catch(()=>null)
     if(!next)throw Error(res.status===429?'Too many requests. Wait one minute and retry.':'Admin API returned HTTP '+res.status+'. Check the server connection.')
return {res,next}
}
