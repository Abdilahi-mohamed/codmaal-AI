export const pages={
 Home:['Guudmar','Halkan ka eeg ganacsigaaga. Taabo makarafoonka si aad u hadasho.'],
 Voice:['Codka','Taabo makarafoonka. Sheeg waxa aad iibisay, tirada iyo qiimaha.'],
 Sales:['Iibka','Dooro alaab, tirada iyo lacagta. Hubi wadarta ka hor intaadan kaydin.'],
 Inventory:['Kaydka','Ku dar alaabta, qiimaha gadashada, tirada iyo qiimaha iibka.'],
 Expenses:['Kharash','Sheeg kharashka iyo lacagta aad bixisay.'],
 Customers:['Macaamiil','Ku dar macmiil ama eeg daynta.'],
 Debts:['Daymaha','Halkan ku qor dayn ama lacag dayn laga soo celiyey.'],
 Suppliers:['Alaab-qeybiyeyaal','Diiwaangeli cidda aad alaabta ka soo gadato iyo lacagaha la bixiyey.'],
 Purchases:['Soo iibsiga','Dooro alaab iyo tirada soo gashay kaydka.'],
 Reports:['Warbixin','Eeg iibka iyo faa’iidada. Taabo codka si aad u maqasho.'],
 Accounts:['Xisaabaad','Akhri diiwaanka lacagaha iyo xisaabaadka.'],
 Insights:['Falanqayn','Eeg iibka toddobaadka iyo talooyinka kaydka.'],
 Alerts:['Ogeysiisyo','Eeg digniinaha kaydka iyo daymaha.'],
 Team:['Shaqaalaha','Maamul shaqaalaha iyo laamaha.'],
 Settings:['Dejinta','Halkan ayaad ka beddeli kartaa codka iyo muuqaalka.']
}
export function navigation(w){
  return Object.keys(pages).filter(p=>{
    if(['Home','Voice','Inventory','Alerts','Settings'].includes(p))return true
    if(p==='Team')return w.role==='owner'
    if(w.financial)return true
    if(w.role==='cashier')return ['Sales','Customers','Debts'].includes(p)
    return w.role==='inventory'&&['Suppliers','Purchases'].includes(p)
  })
}
export function voiceRoute(text){
 const s=text.toLowerCase().trim().replace(/[.!?]+$/,'')
 const routes={kaydka:'Inventory',iibka:'Sales',macaamiisha:'Customers',daymaha:'Debts',kharashka:'Expenses',guriga:'Home',ogeysiisyada:'Alerts',warbixinta:'Reports',dejinta:'Settings','soo iibsiga':'Purchases'}
 const name=s.replace(/^(i tus |fur |show |open )/,'')
 return Object.hasOwn(routes,name)?routes[name]:Object.keys(pages).find(x=>x.toLowerCase()===name)
}
export const icons={Team:'user-check',Home:'home',Voice:'mic',Sales:'shopping-bag',Expenses:'credit-card',Inventory:'box',Customers:'users',Debts:'dollar-sign',Purchases:'shopping-cart',Suppliers:'truck',Alerts:'bell',Settings:'settings',Accounts:'book',Insights:'trending-up',Reports:'bar-chart-2'}
