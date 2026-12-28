import fs from 'node:fs'
import {createRequire} from 'node:module'
const ts=createRequire(import.meta.url)(process.env.TS_LIB||'typescript')
const files=['admin-panel/src','frontend/src','backend/src'].filter(p=>fs.existsSync(p)).flatMap(p=>fs.readdirSync(p,{recursive:true}).filter(x=>/\.[jt]sx?$/.test(x)).map(x=>p+'/'+x))
const program=ts.createProgram(files,{allowJs:true,checkJs:true,noEmit:true,target:ts.ScriptTarget.ESNext,jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,skipLibCheck:true})
const ds=[...program.getSyntacticDiagnostics(),...program.getSemanticDiagnostics().filter(x=>[2304,2305,2451,2454,2448,2552,2614,17001,1005].includes(x.code)&&!['process','Buffer','__DEV__'].some(k=>String(x.messageText).includes("'"+k+"'")))]
console.log(ts.formatDiagnostics(ds,{getCurrentDirectory:()=>process.cwd(),getCanonicalFileName:f=>f,getNewLine:()=>'\n'}))
console.log(files.length+' source files, '+ds.length+' syntax/name errors')
process.exitCode=ds.length?1:0
