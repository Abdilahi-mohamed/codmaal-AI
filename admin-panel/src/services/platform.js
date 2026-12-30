const base=import.meta.env.VITE_API_URL||'/api'
export async function platformRequest(action,body,token,c){
     const res=await fetch(base+'/admin/'+action,{method:body?'POST':'GET',signal:c.signal,cache:'no-store',
       headers:{...(token?{Authorization:'Bearer '+token}:{'X-Codmaal-Local':'1'}),'Content-Type':'application/json'},body:JSON.stringify(body)})
     const next=await res.json().catch(()=>null)
return {res,next}
}
