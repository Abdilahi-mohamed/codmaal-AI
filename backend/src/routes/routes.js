export const routes={
 auth:['register','login'],
 sessions:['refresh','logout','revoke'],
 workspace:['workspace','branch','branch/select','profile','employee','employee/status','ticket','seen'],
 transactions:['prepare','transactions','cancel'],
 ai:['ai/interpret','ai/speech','ai/transcribe','ai/receipt'],
 platform:['admin/list','admin/limit','admin/message','admin/ticket','admin/update'],
 health:['health']
}
const groups=new Map(Object.entries(routes).flatMap(([key,paths])=>paths.map(path=>[path,key])))
export const groupOf=path=>groups.get(path)
export const methodFor=path=>['health','workspace','admin/list'].includes(path)?'GET':'POST'
