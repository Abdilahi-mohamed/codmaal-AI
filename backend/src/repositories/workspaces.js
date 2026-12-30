import {connect} from '../config/database.js'
import {check} from '../modules/accounting/ledger.js'
export async function openStore(env=process.env){
  if(!env.MONGODB_URI){
    check(env.NODE_ENV!=='production'&&env.ALLOW_MEMORY==='true','Set MONGODB_URI. Development only: ALLOW_MEMORY=true.')
    const tenants=new Map()
    return {persistent:false,
      async get(id){return structuredClone(tenants.get(id))},
      async login(email){return structuredClone([...tenants.values()].find(x=>x.logins.includes(email)))},
      async save(t,create=false){
        check(create?!tenants.has(t._id):tenants.get(t._id)?.version===t.version,'Xogtu way isbeddashay. Mar kale isku day.',409)
        for(const x of tenants.values())if(x._id!==t._id)check(!x.logins.some(e=>t.logins.includes(e)),'Account hore ayuu u jiraa.',409)
        t.version++;tenants.set(t._id,structuredClone(t))
      },
      async people(){return [...tenants.values()].flatMap(people)},
      async list(){return [...tenants.values()].map(metadata)}}
  }
  const Model=await connect(env)
  return {persistent:true,
    async get(id){return Model.findById(id).lean()},
    async login(email){return Model.findOne({logins:email}).lean()},
    async save(t,create=false){
      if(create){await Model.create(t);return}
      const result=await Model.replaceOne({_id:t._id,version:t.version},{...t,version:t.version+1})
      check(result.modifiedCount,'Xogtu way isbeddashay. Mar kale isku day.',409)
      t.version++
    },
    async people(){return (await Model.find({},{email:1,version:1,"data.owner":1,"data.business":1,"users.email":1,"users.name":1,"users.id":1,"users.active":1,activity:1,suspended:1}).lean()).flatMap(people)},
    async list(){return (await Model.find({},{'data.business':1,created:1,usage:1,suspended:1,plan:1,'users.active':1,version:1,adminLog:1,tickets:1,monthlyLimit:1,month:1,used:1}).lean()).map(metadata)}
  }
}
function metadata(t){
  return {id:t._id,name:t.data.business,version:t.version,history:t.adminLog??[],tickets:t.tickets??[],monthlyLimit:t.monthlyLimit??null,used:t.month===new Date().toISOString().slice(0,7)?t.used||0:0,created:t.created,plan:t.plan||'Free',suspended:!!t.suspended,
    users:1+(t.users??[]).filter(x=>x.active).length,usage:t.usage}
}

function people(t){
 return [{id:'owner',name:t.data.owner,email:t.email,active:true},...t.users??[]].map(u=>({
  id:t._id,version:t.version,business:t.data.business,uid:u.id,name:u.name,email:u.email,
  active:u.active&&!t.suspended,events:(t.activity||[]).filter(x=>x.uid===u.id).reverse().slice(0,20)
 }))
}
