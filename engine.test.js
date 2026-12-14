import {test} from 'node:test'
import assert from 'node:assert/strict'
import {run, review, total, canPublish, scenarios} from './engine.js'
for(const id of Object.keys(scenarios)){
  test(id+' publishes once, after three approvals',()=>{
    const frames=run(id), last=frames.at(-1)
    assert.equal(frames.filter(f=>f.published).length,1)
    assert.equal(last.published,true)
    assert.equal(last.tag,'DONE')
    assert.equal(last.share,58)
    assert.equal(frames.filter(f=>f.tag==='PASS').length,3)
    for(const [i,f] of frames.entries()){
      if(i) assert.equal(f.start,frames[i-1].start+frames[i-1].duration)
      if(f.role==='judge') assert.equal(f.checks[0],true)
      if(f.role==='writer') assert.equal(f.checks[1],true)
    }
    assert.equal(canPublish({...last,draft:false}),false)
    for(let j=0;j<3;j++) assert.equal(canPublish({...last,checks:last.checks.map((_,i)=>i!==j)}),false)
  })
}
test('a wrong breakdown cannot pass on total alone',()=>{
  assert.equal(review({up:57,down:35,flat:8,size:100}),false)
})
test('reject then recheck without overwriting the old evidence',()=>{
  const [,,reject,fix,pass]=run('conflict')
  assert.equal(reject.tag,'STOP')
  assert.equal(total(reject.data),103)
  assert.equal(fix.from,'red')
  assert.equal(fix.role,'research')
  assert.equal(total(fix.data),100)
  assert.equal(pass.checks[0],true)
})
test('resume without duplicate collection',()=>{
  const frames=run('recovery')
  assert.deepEqual(frames.slice(1,5).map(f=>f.tag),['DATA','HALT','RESUME','PASS'])
  assert.equal(frames.filter(f=>f.tag==='DATA').length,1)
})
