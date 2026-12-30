import {test} from 'node:test'
import assert from 'node:assert/strict'
import {scryptSync} from 'node:crypto'
import {openStore} from '../src/repositories/workspaces.js'
import {service} from '../src/routes/dispatch.js'
import {httpHandler} from '../src/routes/http.js'
test('admin login sessions guard HTTP requests',async()=>{
    process.env.NODE_ENV='production'
    const salt='0123456789abcdef0123456789abcdef', password='fixture-password'
    Object.assign(process.env,{PLATFORM_ADMIN_USERNAME:'fixture',PLATFORM_ADMIN_PASSWORD_SALT:salt,PLATFORM_ADMIN_PASSWORD_HASH:scryptSync(password,salt,64).toString('hex'),PLATFORM_ADMIN_TOKEN:'legacy-fixture-key-'.repeat(3)})
    const realNow=Date.now;let now=realNow();Date.now=()=>now
    const handler=httpHandler(service(await openStore({ALLOW_MEMORY:'true'})))
    const call=async(path,method,body={},token='')=>{let result;const res={set(){},status(){return this},json(x){result=x}};await handler({path:'/'+path,method,body,headers:{authorization:'Bearer '+token},socket:{remoteAddress:'127.0.0.1'},query:{}},res);return result}
    process.env.PLATFORM_ADMIN_TOKEN='legacy-fixture-key-'.repeat(3)
    await assert.rejects(()=>call('admin/list','GET',{},process.env.PLATFORM_ADMIN_TOKEN),/Admin access denied/)
    await assert.rejects(()=>call('admin/list','GET'),/Admin access denied/)
    await assert.rejects(()=>call('admin/login','POST',{username:'fixture',password:'wrong'}),/Invalid credentials/)
    const {token}=await call('admin/login','POST',{username:'fixture',password})
    assert.ok(token)
    await call('admin/list','GET',{},token)
    await call('admin/logout','POST',{},token)
    await assert.rejects(()=>call('admin/list','GET',{},token),/Admin access denied/)
    for(let i=0;i<6;i++){
      const login=await call('admin/login','POST',{username:'fixture',password})
      await call('admin/logout','POST',{},login.token)
    }
    const second=await call('admin/login','POST',{username:'fixture',password})
    now+=15*60*1000+1
    await assert.rejects(()=>call('admin/list','GET',{},second.token),/Admin access denied/)
    for(let i=0;i<5;i++) await assert.rejects(()=>call('admin/login','POST',{username:'fixture',password:'wrong'}),/Invalid credentials/)
        await assert.rejects(()=>call('admin/login','POST',{username:'fixture',password}),/Too many attempts/)
    now+=15*60*1000+1
    const third=await call('admin/login','POST',{username:'fixture',password})
    await call('admin/list','GET',{},third.token)
    Date.now=realNow

})