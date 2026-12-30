import mongoose from 'mongoose'
import {connectAtlas} from '../backend/src/config/database.js'

if(!process.env.MONGODB_URI)throw Error('Missing MONGODB_URI in backend/.env')
try{
  await connectAtlas(process.env.MONGODB_URI,mongoose)
  await mongoose.connection.db.command({ping:1})
  await mongoose.connection.db.collection('workspaces').findOne({},{projection:{_id:1}})
  console.log('MongoDB ping and workspace read succeeded.')
}catch(error){
  console.error('MongoDB check failed:',error.syscall||error.name,error.code||'')
  process.exitCode=1
}finally{
  await mongoose.disconnect()
}
