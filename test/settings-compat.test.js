import assert from 'node:assert/strict'
import test from 'node:test'
import {mkdtemp, rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {createApply} from '../plugin.js'

for (const legacy of [false, true]) {
  test(`settings integration supports ${legacy ? 'legacy namespaces' : 'current Config-derived forms'}`, async t=>{
    const dir=await mkdtemp(path.join(tmpdir(),'evo-settings-compat-'))
    t.after(async()=>{ assert.equal(path.dirname(dir),tmpdir()); await rm(dir,{recursive:true,force:true}) })
    const registrations=[],errors=[]
    t.mock.method(console,'error',(...args)=>errors.push(args))
    let tool
    const settings=legacy?{register:(...args)=>registrations.push(args)}:{describe:()=>[],configure:()=>()=>{}}
    const ctx={
      tools:{register:value=>{tool=value}}, llm:{}, subagents:{},
      inject(dependencies, callback){if(dependencies.includes('settings')) callback({settings})},
    }
    createApply(value=>value)(ctx,{bindingsDir:dir,provider:'spawn',toolName:'evo_subagent',maxDepth:3})
    assert.ok(tool)
    assert.equal(errors.length,0)
    assert.equal(registrations.length,legacy?1:0)
    if(legacy) assert.equal(registrations[0][0],'evo-subagent')
  })
}
