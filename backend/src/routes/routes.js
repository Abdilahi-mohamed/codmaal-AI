export const routes={
 auth:['register','login'],
 sessions:['refresh','logout','revoke'],
 workspace:['workspace','branch','branch/select','profile','employee','employee/status','ticket','seen'],
 transactions:['prepare','transactions','cancel'],
 ai:['ai/interpret','ai/speech','ai/transcribe','ai/receipt'],
 guest:['ai/guest/speech','ai/guest/transcribe','ai/guest/interpret'],
 mobile:['mobile/day','mobile/save','mobile/event'],
 platform:['admin/people','admin/create','admin/person','admin/list','admin/limit','admin/message','admin/ticket','admin/update'],
 adminAuth:['admin/login','admin/logout'],
 health:['health']
}
const groups=new Map(Object.entries(routes).flatMap(([key,paths])=>paths.map(path=>[path,key])))
export const groupOf=path=>groups.get(path)
export const methodFor=path=>['mobile/day','admin/people','health','workspace','admin/list'].includes(path)?'GET':'POST'
