import './admin-setup.mjs'
if(process.env.NODE_ENV==='production') throw Error('Local mode is only for development.')
Object.assign(process.env,{
  NODE_ENV:'development', HOST:'127.0.0.1', PORT:'4000', ALLOW_MEMORY:'true',
  MONGODB_URI:'', OPENROUTER_API_KEY:''
})
console.log('Local demo only. Data is temporary and the cloud services are disabled.')
await import('./dev.mjs')
