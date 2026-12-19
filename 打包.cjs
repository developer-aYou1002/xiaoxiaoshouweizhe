const fs=require('fs'), sharp=require('sharp')
async function build(){
 let page=fs.readFileSync('战斗.html','utf8')
 for(let name of ['战场','角色']){
 const bytes=await sharp(name+'.png').webp({quality:94,alphaQuality:100}).toBuffer()
 page=page.replace(name+'.png','data:image/webp;base64,'+bytes.toString('base64'))
 }
 fs.writeFileSync('试玩.html',page)
}
build()
