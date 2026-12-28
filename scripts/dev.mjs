import {spawn} from 'node:child_process'
const jobs=['backend','admin'].map(name=>spawn(process.execPath,[process.env.npm_execpath,'run',name],{stdio:'inherit'}))
for(const job of jobs)job.on('exit',code=>{for(const other of jobs)if(other!==job)other.kill();process.exitCode=code??1})
