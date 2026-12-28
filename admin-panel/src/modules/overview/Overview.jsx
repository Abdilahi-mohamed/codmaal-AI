import React,{useRef,useState,useEffect} from 'react'
import {ChevronRight} from 'lucide-react'
import {plans,number,State} from '../../components/Common'
export function Overview({metrics,active,rows,systems,go,F}){
 return <><div className="metrics">{metrics.map(([key,v,Icon])=><section key={key} className="box"><div className="row"><small>{key}</small><Icon/></div><strong>{number(v)}</strong></section>)}</div>
 <div className="split"><section className="box"><div className="row"><h2>Business plans</h2><small>{active} active · {rows.length-active} suspended</small></div>
 {plans.map(p=>{const count=rows.filter(x=>x.plan===p).length;return <button key={p} className="bar" onClick={()=>{go('Businesses');F(p)}}>{p}<span><i style={{width:100*count/(rows.length||1)+'%'}}/></span>{count}</button>})}</section>
 <section className="box"><div className="row"><h2>Services</h2><button aria-label="System details" onClick={()=>go('System')}><ChevronRight/></button></div>
 {systems.slice(0,4).map(([k,v])=><div className="row" key={k}>{k}<State active={v} on="Configured" off="Missing"/></div>)}</section></div></>
}
