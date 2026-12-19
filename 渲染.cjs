const fs=require('fs'),sharp=require('sharp'),{chromium}=require('playwright-core')
async function render(){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage()
 await p.addScriptTag({content:'var exports={};'+fs.readFileSync(require.resolve('three'),'utf8')+';window.T=exports;'})
 await p.addScriptTag({path:'模型.js'})
 const png=await p.evaluate(()=>window.bake())
 await sharp(Buffer.from(png.split(',')[1],'base64')).resize(4608).png().toFile('角色.png')
 }finally{await browser.close()}
}
render()
