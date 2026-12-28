import React,{useRef,useState,useEffect} from 'react'
export const plans=['Free','Basic','Pro','Enterprise']
export const date=s=>s?new Date(s).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'—'
export const number=n=>n.toLocaleString('en-US')
export const sum=(rows,f)=>rows.reduce((a,x)=>a+f(x),0)
export function Brand(){return <div className="brand"><img src="/mark.svg" alt=""/>Codmaal <b>AI</b></div>}
export function Table({labels,children}){return <div className="scroll"><table><thead><tr>{labels.map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{children.length?children:<tr><td className="empty" colSpan={labels.length}>No records found</td></tr>}</tbody></table></div>}
export function State({active,on='Active',off='Suspended'}){return <span className={'badge '+(active?'good':'')}><i/>{active?on:off}</span>}
export function exportList(rows){
 const lines=[['Business','Status','Users','Plan','AI requests this month'],...rows.map(x=>[x.name,x.suspended?'Suspended':'Active',x.users,x.plan,x.used])]
 const csv=lines.map(row=>row.map(v=>'"'+String(v).replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}))
 const a=document.createElement('a');a.href=url;a.download='codmaal-businesses.csv';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),500)
}
