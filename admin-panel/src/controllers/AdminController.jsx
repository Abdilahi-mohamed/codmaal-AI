import {People} from './People'
import React,{useRef,useState,useEffect} from 'react'
import {ChevronRight,Users,Building2,Radio,LifeBuoy,LogOut,Menu,Moon,Sun,RefreshCw,ArrowRight,Download,Search} from 'lucide-react'
import {pages} from '../routes/navigation'
import {platformRequest} from '../services/platform'
import {Brand,State,Table,plans,exportList,sum,date} from '../components/Common'
import {Manage} from '../modules/businesses/Manage'
import {Login} from '../modules/auth/Login'
import {Overview} from '../modules/overview/Overview'
import {History} from '../modules/audit/History'
import {Tickets} from '../modules/support/Tickets'
export default function App(){
 const [data,set]=useState(null),[busy,B]=useState(false),[err,N]=useState(''),[page,P]=useState('Overview'),[q,Q]=useState(''),[filter,F]=useState('All')
 const [selected,S]=useState(null),[menu,M]=useState(false),[light,L]=useState(false)
 const token=useRef(''),controller=useRef()
  function logout(){
    if(token.current)platformRequest('logout',{},token.current,new AbortController()).catch(()=>{})
   controller.current?.abort();token.current='';set(null);S(null);N('');B(false);Q('');F('All');P('Overview');M(false)
 }
 useEffect(()=>{
   if(!data)return
   let timer
   function touch(){clearTimeout(timer);timer=setTimeout(logout,15*60000)}
   touch()
   window.addEventListener('pointerdown',touch);window.addEventListener('keydown',touch)
   return ()=>{clearTimeout(timer);window.removeEventListener('pointerdown',touch);window.removeEventListener('keydown',touch)}
 },[data])
 async function request(action=page==='Users'?'people':'list',body){
   if(busy)return
   const c=new AbortController()
   controller.current=c
   const timeout=setTimeout(()=>c.abort(),action==='login'?90000:25000)
   N('');B(true)
   try{
     let {res,next}=await platformRequest(action,body,token.current,c)
     if(action==='login'){
      if(!res.ok||typeof next?.token!=='string')throw Error(next?.error||'Admin API unavailable. Check the backend on port 4000.')
        token.current=next.token
      ;({res,next}=await platformRequest('list',undefined,token.current,c))
     }
     if(!res.ok||!next?.businesses){
       if(res.status===403)logout()
       throw Error(next?.error||'Could not load the admin API. Check connectivity and rate limits.')
     }
     if(!c.signal.aborted){set(next);S(null);return true}
   }catch(e){if(c===controller.current)N(c.signal.aborted?'Request timed out. Refresh before retrying.':e.message)}
   finally{clearTimeout(timeout);if(c===controller.current)B(false)}
 }
 function go(p){if(p==="Users")request("people");P(p);M(false);Q('');F('All');N('')}
 if(!data)return <Login {...{busy,err,request}}/>
 const rows=data.businesses,sys=data.system
 const history=rows.flatMap(x=>x.history.map(h=>({...h,name:x.name}))).sort((a,b)=>b.date.localeCompare(a.date))
 const tickets=rows.flatMap(x=>x.tickets.map(t=>({...t,business:x}))).sort((a,b)=>Number(a.closed)-Number(b.closed)||b.date.localeCompare(a.date))
 const open=tickets.filter(x=>!x.closed).length
 const active=rows.filter(x=>!x.suspended).length
 const found=rows.filter(x=>x.name.toLowerCase().includes(q.trim().toLowerCase())&&(filter==='All'||filter===x.plan||filter===(x.suspended?'Suspended':'Active'))).sort((a,b)=>(b.created||'').localeCompare(a.created||''))
 const metrics=[['Businesses',rows.length,Building2],['Active users',sum(rows.filter(x=>!x.suspended),x=>x.users),Users],['AI requests · month',sum(rows,x=>x.used),Radio],['Open tickets',open,LifeBuoy]]
 const systems=[['MongoDB',sys.persistent],['OpenRouter',sys.ai],['Speech recognition',sys.stt],['Voice playback',sys.tts],['Image recognition',sys.vision]]
 const overview=page==='Overview'
 return <div className={'shell '+(light?'light':'')}>
 <aside className={menu?'open':''}><Brand/><small>ADMIN PANEL</small><nav>{Object.entries(pages).map(([p,Icon])=><button key={p} onClick={()=>go(p)} className={page===p?'active':''}><Icon/>{p}{p==='Support'&&open>0&&<b>{open}</b>}</button>)}</nav>
 <button onClick={logout}><LogOut/> Sign out</button></aside>
 {menu&&<button className="shade" aria-label="Close menu" onClick={()=>M(false)}/>}
 <main><header><div className="inline"><button className="hamb" aria-label="Menu" onClick={()=>M(true)}><Menu/></button><div><small>Codmaal AI / Admin</small><h1>{page}</h1></div></div>
 <div className="actions"><button aria-label="Theme" onClick={()=>L(!light)}>{light?<Moon/>:<Sun/>}</button><button disabled={busy} onClick={()=>request()}><RefreshCw/> {busy?'Updating…':'Refresh'}</button></div></header>
 {err&&<p role="alert">{err}</p>}{!sys.persistent&&<p role="alert">Development storage · changes disappear when the server stops.</p>}
 {page==='Users'&&<People key={String(!!data.people)} people={data.people||[]} busy={busy} request={request}/>}
 {overview&&<Overview {...{metrics,active,rows,systems,go,F}}/>}
 {(overview||page==='Businesses'||page==='AI usage')&&<section className="box"><div className="row"><h2>{overview?'New businesses':page==='Businesses'?'Business directory':'Requests by business'}</h2>
 {overview?<button onClick={()=>go('Businesses')}>View all <ArrowRight/></button>:<div className="actions"><label className="search"><Search/><input placeholder="Search" value={q} onChange={e=>Q(e.target.value)}/></label>
 <select aria-label="Filter" value={filter} onChange={e=>F(e.target.value)}>{['All','Active','Suspended',...plans].map(x=><option key={x}>{x}</option>)}</select><button onClick={()=>exportList(found)}><Download/> CSV</button></div>}</div>
 {page==='AI usage'?<><p>Successful requests by feature are lifetime counts. Monthly limits use UTC.</p>
 <Table labels={['Business','Chat','STT','TTS','Vision','Month / limit','']}>{found.map(x=><tr key={x.id}><td>{x.name}</td>{['interpret','transcribe','speech','receipt'].map(k=><td key={k}>{x.usage?.[k]||0}</td>)}<td>{x.used} / {x.monthlyLimit??'∞'}</td><td><button onClick={()=>S(x)}>Limit</button></td></tr>)}</Table></>:
 <Table labels={['Business','Joined','Users','Plan','Status','']}>{found.slice(0,overview?6:undefined).map(x=><tr key={x.id}><td>{x.name}</td><td>{date(x.created)}</td><td>{x.users}</td><td>{x.plan}</td><td><State active={!x.suspended}/></td><td><button onClick={()=>S(x)}>Manage <ChevronRight/></button></td></tr>)}</Table>}</section>}
 {page==='Support'&&<Tickets {...{tickets,request,busy}}/>}
 {page==='Audit log'&&<History history={history}/>}
 {page==='System'&&<section className="box"><h2>API configuration</h2><p>Server uptime {Math.floor(sys.uptime/60)} minutes · {new Date(sys.time).toLocaleString()}</p>
 {systems.map(([k,v])=><div className="row" key={k}>{k}<State active={v} on="Configured" off="Missing"/></div>)}<small>Configuration reflects server settings. External providers may require additional verification.</small></section>}
 {selected&&<Manage item={selected} close={()=>S(null)} request={request} busy={busy} error={err}/>}
 </main></div>
}
