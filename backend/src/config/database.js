import {workspaceModel} from '../models/Workspace.js'
export async function connect(env){
  const {default:mongoose}=await import('mongoose')
  await mongoose.connect(env.MONGODB_URI,{serverSelectionTimeoutMS:30000,maxPoolSize:15})
  return workspaceModel(mongoose)
}
