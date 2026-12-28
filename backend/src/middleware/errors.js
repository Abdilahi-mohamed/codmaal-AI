export function errors(err,req,res,next){
  if(err.code===11000)return res.status(409).json({error:'Account hore ayuu u jiraa.'})
  const status=err.status||500
  res.status(status).json({error:status===500?'Server error.':err.type?'Request invalid.':err.message})
}
