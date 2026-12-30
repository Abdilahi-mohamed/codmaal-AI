export async function workspaceModel(mongoose){
  const mixed=mongoose.Schema.Types.Mixed
  const schema=new mongoose.Schema({_id:String,email:{type:String,unique:true},hash:String,salt:String,
    mobile:[mixed],activity:[mixed],data:mixed,version:Number,logins:[String],users:[mixed],sessions:[mixed],branches:[mixed],plan:String,
    suspended:Boolean,created:String,usage:mixed,adminLog:[mixed],tickets:[mixed],announcements:[mixed],monthlyLimit:Number,month:String,used:Number},{versionKey:false})
  schema.index({logins:1},{unique:true,sparse:true})
  const Model=mongoose.models.Workspace??mongoose.model('Workspace',schema)
  await Model.init()
  // Older owner-only accounts keep their existing password hash and branch data.
  await Model.updateMany({logins:{$exists:false}},[{$set:{logins:['$email']}}],{updatePipeline:true})
  return Model
}
