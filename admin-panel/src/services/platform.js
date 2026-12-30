const base=location.hostname==='codmaal-ai.vercel.app'?'/api':(import.meta.env.VITE_API_URL||'/api').replace(/\/+$/,'')
export async function platformRequest(action,body,token,c){
     const res=await fetch(base+'/admin/'+action,{method:body?'POST':'GET',signal:c.signal,cache:'no-store',
       headers:{...(token?{Authorization:'Bearer '+token}:{'X-Codmaal-Local':'1'}),'Content-Type':'application/json'},body:JSON.stringify(body)})
     const next=await res.json().catch(()=>null)
     if(!next)throw Error(res.status===429?'Too many requests. Wait one minute and retry.':'Admin API returned HTTP '+res.status+'. Check the server connection.')
return {res,next}
}
