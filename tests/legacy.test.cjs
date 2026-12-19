const test=require('node:test'),assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')

test('原青风营地离线版：触屏、暂停、技能、通关和失败重开',async t=>{
 const browser=await chromium.launch({channel:'chrome'})
 t.after(()=>browser.close())
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,offline:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.goto(pathToFileURL('试玩.html').href)
 await p.waitForFunction(()=>typeof foes!=='undefined')
 await p.touchscreen.tap(360,106)
 assert.equal(await p.evaluate(()=>state),'pause')
 await p.touchscreen.tap(195,479)
 await p.touchscreen.tap(196,705)
 assert.ok(await p.evaluate(()=>state==='play'&&frost>0))
 const result=await p.evaluate(()=>[true,false].map(use=>{
  start()
  if(!use)aim={x:359,y:444}
  for(let i=0;i<7200&&state==='play';i++){
   if(use&&i%120===0)for(let j=0;j<3;j++)skill(j)
   step(1/120)
  }
  draw()
  return state
 }))
 assert.deepEqual(result,['won','lost'])
 await p.touchscreen.tap(195,479)
 assert.ok(await p.evaluate(()=>life===1000&&state==='play'))
 assert.deepEqual(errors,[])
})
