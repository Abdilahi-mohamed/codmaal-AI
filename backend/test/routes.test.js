import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {routes,methodFor} from '../src/routes/routes.js'
test('all registered endpoints match OpenAPI and stay unique',()=>{
 const spec=JSON.parse(readFileSync(new URL('../../docs/openapi.json',import.meta.url),'utf8'))
 const names=Object.values(routes).flat()
 assert.deepEqual(names.map(x=>'/'+x).sort(),Object.keys(spec.paths).sort())
 for (const p of names) assert.ok(spec.paths['/'+p][methodFor(p).toLowerCase()],p)
})
