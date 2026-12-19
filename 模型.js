// 右手系，角色面向正 Z。骨骼分组共享模型和材质，所有帧用同一正交相机。
window.bake=(style=0,lobby=false,variant=0)=>{
const scene=new T.Scene(),cam=new T.OrthographicCamera(-2,2,2,-2,.1,40)
cam.position.set(0,5,10);cam.lookAt(0,1.25,0)
if(variant){cam.position.y+=.2;cam.lookAt(0,1.45,0)}
if(lobby){cam.position.set(0,2.7,10);cam.lookAt(0,1.38,0)}
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(384,384);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
scene.add(new T.HemisphereLight(0xfff5e8,0xe6c0ad,1.18))
function sun(pos,power,tint){
 let l=new T.DirectionalLight(tint,power);l.position.set(...pos);scene.add(l);return l
}
if(lobby)sun([1,0,5],.84,0xfff1df)
let key=sun([-4,8,4],2.65,0xffefd6)
key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.018
sun([2,4,-5],4.6,0xffe3ab);sun([4,2,3],.65,0xbbdbff)
const gold=0xffb32b,iron=0x475775,boot=0x4c251d,black=0x1b1420,skin=0x367ddd,red=0xcf1514
const ball=new T.SphereGeometry(1,32,20),cone=new T.CylinderGeometry(.01,1,2,20),ring=new T.CylinderGeometry(1,1,2,28)
function group(parent,pos=[0,0,0]){
 let g=new T.Group();g.position.set(...pos);parent.add(g);return g
}
function part(g,c,p,s,geo=ball){
 let m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:c===gold?.32:.56,metalness:c===gold||c===iron?.27:0}))
 m.castShadow=m.receiveShadow=true;m.position.set(...p);m.scale.set(...s);g.add(m);return m
}
const hide=0x71351b,brass=0xb76113,edge=0xffda6a,bone=0xffecc1,navy=0x192140
const {sin,cos,PI}=Math
// 变截面放样，偏移每一圈的中心，形成帽尖、弯角与耳尖。
function loft(g,color,rings,fold=0){
 const verts=[],idx=[],n=40
 rings.forEach(([y,rx,rz,z=0,x=0],j)=>{
 for(let k=0;k<n;k++){
 const a=k*2*PI/n,f=1+fold*(.6*cos(6*a)+.4*sin(9*a+y*3))
 verts.push(x+rx*cos(a)*f,y,z+rz*sin(a)*f)
 const i=j*n+k,b=j*n+(k+1)%n
 if(j)idx.push(i-n,i,b,b,b-n,i-n)
 }})
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals()
 return part(g,color,[0,0,0],[1,1,1],geo)
}
function pipe(g,col,points,r){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 return part(g,col,[0,0,0],[1,1,1],new T.TubeGeometry(curve,22,r,8,false))
}
function hood(h){
 loft(h,red,[[-.55,0,0],[-.54,.52,.54],[-.47,.73,.68],[-.34,.78,.713],[-.18,.74,.68],[-.08,.735,.68],[.16,.69,.65],[.39,.555,.535,-.045],[.55,.39,.405,-.11],[.70,.19,.24,-.18],[.76,.08,.15,-.26],[.785,0,0,-.32]],.034)
 loft(h,0xf93119,[[-.55,.54,.57],[-.49,.757,.69],[-.42,.796,.727],[-.36,.783,.731],[-.34,.748,.70]],.035)
 pipe(h,0xb5180e,[[0,-.34,-.706],[0,.06,-.674],[0,.44,-.56],[0,.72,-.407]],.014)
}
function face(h,big){
 part(h,skin,[0,0,0],[.741,.674,.60])
 part(h,0x528fea,[0,-.33,.26],[.568,.365,.454])
 part(h,black,[0,-.337,.68],[.412,.066,.062])
 part(h,0x3165c8,[0,-.47,.661],[.245,.055,.031])
 for(let i of [-1,1]){
 const ear=group(h,[i*.56,-.19,-.046]);ear.scale.x=i
 loft(ear,skin,[[-.09,0,0],[0,.14,.115],[.16,.31,.156,0,.156],[.38,.26,.131,0,.32],[.54,.146,.092,0,.5],[.72,0,0,-.09,.716]])
 loft(ear,0xff9963,[[.03,0,0,.11,.08],[.16,.176,.06,.124,.21],[.38,.15,.058,.105,.36],[.598,0,0,0,.62]])
 if(i===1)part(ear,gold,[.235,.046,.119],[1,1,1],new T.TorusGeometry(.106,.028,10,24))
 part(h,0x204da1,[i*.293,.027,.54],[.241,.18,.103]).rotation.z=i*.39
 part(h,0xffcf28,[i*.295,.025,.576],[.19,.127,.091]).rotation.z=i*.39
 part(h,black,[i*.255,.024,.661],[.063,.093,.026])
 part(h,0xffffff,[i*.253-.019,.071,.687],[.024,.024,.017])
 part(h,0x122758,[i*.295,.179,.579],[.315,.092,.097]).rotation.z=i*.44
 loft(h,bone,[[-.443,0,0,.64,i*.32],[-.373,.099,.093,.708,i*.33],[-.28,.09,.074,.73,i*.354],[-.118,0,0,.73,i*.395]])
 if(!big)loft(h,0xffc078,[[.29,.154,.148,.09,.484*i],[.533,.134,.1,.099,.529*i],[.73,0,0,.05,.566*i]])
 }
 part(h,0x2c69c3,[0,-.126,.671],[.185,.137,.137])
 for(let i of [-1,1])part(h,0x132d6b,[i*.087,-.153,.786],[.045,.023,.015])
 if(!big)for(let j=0;j<3;j++){
 let tuft=group(h,[0,.48,.29-.26*j]);tuft.rotation.x=-.5
 loft(tuft,0x154196,[[0,.165,.17],[.17,.178,.18],[.34,.112,.12,-.025],[.47,0,0,-.14]])
 }
 else helmet(h)
}
function helmet(h){
 part(h,iron,[0,.37,0],[.825,.562,.729])
 loft(h,gold,[[.242,.785,.713],[.285,.862,.752],[.38,.862,.741],[.404,.817,.714]])
 pipe(h,brass,[[0,.305,.709],[0,.7,.595],[0,.94,0],[0,.67,-.602]],.095)
 for(let i of [-1,1]){
 let horn=group(h,[i*.58,.466,0]);horn.scale.x=i
 loft(horn,bone,[[-.16,.201,.197],[.075,.23,.223,0,.16],[.26,.165,.167,0,.306],[.469,.093,.084,0,.353],[.68,0,0,0,.33]])
 part(horn,gold,[.03,.001,0],[.265,.097,.267],ring).rotation.z=-.85
 part(h,iron,[i*.673,.016,.301],[.123,.354,.193]).rotation.z=i*.17
 for(let a of [.36,.77,1.14])part(h,edge,[i*.854*sin(a),.326,.746*cos(a)],[.04,.04,.04])
 }
 part(h,gold,[0,.323,.759],[.169,.211,.064],new T.OctahedronGeometry())
 part(h,0xe62713,[0,.323,.819],[.102,.135,.055],new T.OctahedronGeometry())
}
function boots(root,i,hero){
 const leg=group(root,[i*(hero?.325:.272),0,0])
 part(leg,navy,[0,.49,0],[.213,.281,.2])
 part(leg,black,[0,.068,.058],[.258,.079,.313])
 part(leg,hero?hide:boot,[0,.206,.068],[.255,.181,.302])
 part(leg,hero?hide:boot,[0,.305,0],[.22,.162,.214],ring)
 part(leg,hero?gold:brass,[0,.377,0],[.241,.048,.229],ring)
 part(leg,edge,[i*.17,.36,-.152],[.047,.05,.045])
 return leg
}
function armRig(body,i,hero,big){
 const upper=group(body,[i*(big?.59:.486),.495,0])
 const elbow=group(upper,[0,-.383,0]),hand=group(elbow,[0,-.333,0])
 part(upper,hero?navy:skin,[0,-.174,0],[.19,.32,.19])
 if(big)upper.scale.setScalar(1.09)
 part(upper,big?iron:hide,[0,-.013,0],[.29,.239,.274])
 part(upper,gold,[0,-.065,0],[.304,.052,.278],ring)
 if(big)part(upper,bone,[i*.24,.16,0],[.096,.193,.1],cone).rotation.z=-i*.81
 part(elbow,boot,[0,-.132,0],[.206,.154,.20],ring)
 for(let j of [-.031,-.245])part(elbow,gold,[0,j,0],[.213,.033,.204],ring)
 part(hand,hero?boot:skin,[0,-.046,0],[.207,.218,.202])
 part(hand,hero?hide:skin,[-i*.143,-.02,.11],[.103,.116,.097])
 if(!hero&&i===-1){
 let club=group(hand,[0,0,.06]);club.rotation.z=1.13;if(big)club.scale.setScalar(.86)
 part(club,hide,[0,.15,0],[.072,.49,.072],ring)
 part(club,brass,[0,.374,0],[.115,.065,.115],ring)
 part(club,iron,[0,.63,0],[.317,.322,.324],new T.DodecahedronGeometry(1,1))
 for(let j=0;j<6;j++){
 let spike=group(club,[0,.63,0]);spike.rotation.z=j*PI/3
 part(spike,edge,[0,.323,0],[.10,.136,.10],cone)
 }
 part(club,gold,[0,.63,.315],[.116,.116,.116])
 }
 return {upper,elbow,hand}
}
// 两片布料沿长度延迟摆动。尾端收尖，避免关节之间出现硬边。
function scarf(root){
 const parts=[]
 for(let k=0;k<2;k++){
 const geo=new T.PlaneGeometry(1,1,20,5)
 const cloth=part(root,k?0xbb0b13:0xfb2817,[0,0,0],[1,1,1],geo)
 cloth.material.side=T.DoubleSide
 cloth.frustumCulled=false
 parts.push(geo)
 }
 return (w,y,strike,twist)=>parts.forEach((geo,k)=>{
 const a=geo.attributes.position
 for(let j=0;j<a.count;j++){
 const u=(j%21)/20,v=.5-Math.floor(j/21)/5,delay=w-u*4
 const hem=.148*(1-u*u*u)*v*2.25
 a.setXYZ(j,.21+u*(k?1.08:1.48)-twist*.14,
 y+.535+hem-u*(k?.58:.28)+u*(.18*sin(delay)+strike*.33)+.05*cos(6*u),
 -.51-u*.35+.11*cos(delay)+.032*cos(7*v)+k*.12)
 }
 a.needsUpdate=true;geo.computeVertexNormals()
 })
}
function model(hero,big){
 const root=group(scene),body=group(root,[0,.65,0]),head=group(body,[0,1.16,.035])
 const arms=[],legs=[],cape=hero?scarf(root):[]
 part(body,hero?navy:big?iron:hide,[0,.272,0],[big?.664:.548,.578,.419])
 loft(body,hero?navy:boot,[[-.234,.574,.429],[-.17,.587,.432],[.082,.453,.357]],.05)
 part(body,boot,[0,.055,0],[.565,.111,.444],ring)
 part(body,gold,[0,.06,.446],[.161,.129,.051])
 part(body,boot,[0,.06,.489],[.083,.062,.019])
 for(let i of [-1,1]){
 legs.push(boots(root,i,hero))
 arms.push(armRig(body,i,hero,big))
 part(body,hero?hide:boot,[i*.09,.348,hero?-.341:.334],[.088,.491,.081]).rotation.z=i*.808
 part(body,edge,[i*.31,.084,hero?-.395:.39],[.043,.048,.039])
 }
 let blade,ranger
 if(hero){
 blade=group(arms[0].hand,[0,0,.04])
 blade.rotation.z=.38
 loft(blade,0xd2faff,[[.08,.045,.038],[.245,.124,.046],[.59,0,0]])
 part(blade,gold,[0,.146,0],[.16,.039,.062])
 if(!variant)hood(head)
 if(style)window.dress(style,{head,part,loft,pipe,gold,bone,cone,root})
 part(body,0xf8270e,[0,.624,0],[.659,.221,.599])
 part(body,hide,[-.427,.03,-.302],[.196,.19,.15])
 part(body,gold,[-.427,.02,-.45],[.054,.048,.025])
 if(variant){
   ranger=window.rangerModel(variant,{head,body,arms,legs,blade,cape,part,group,loft,pipe,gold,root,lobby})
   if(lobby)return ranger.idle
 }
 if(lobby)return window.idlePose(style,{head,body,arms,legs,blade,cape,part,group,pipe,gold})
 }else face(head,big)
 return (t,mode)=>{
 const w=t*2*PI
 if(hero){
 // 第 9 帧出手，前三分之一蓄力，随后回收；肘部先于手腕前送。
 const idle=mode===1
 blade.visible=idle||t<.375||t>.88
 const bell=(center,width)=>Math.exp(-(((t-center)/width)**2))
 const prep=idle?0:bell(.204,.115),strike=idle?0:bell(.403,.092),follow=idle?0:bell(.55,.164)
 const twist=-.48*prep+.67*strike+.31*follow
 root.rotation.y=PI
 body.rotation.set(.08-.18*prep+.32*strike+.08*follow,twist,.105*prep-.14*strike)
 body.position.y=.687+.022*sin(w)-.102*prep+.041*strike
 head.rotation.set(-.08+.078*prep,-.68*twist,-.1*strike)
 for(let j=0;j<2;j++){
 const side=j*2-1,{upper,elbow}=arms[j]
 upper.rotation.order='ZXY'
 upper.rotation.z=side*(j?.52+.45*strike:.51+1.39*prep+.83*strike+.34*follow)
 upper.rotation.x=j?-.34+.56*strike-.56*prep:.24+.14*prep-.54*strike-.68*follow
 elbow.rotation.x=j?-.68:-.57+.92*prep-.16*strike
 if(!j){
 // 用身体的逆旋转抵消扭腰对投掷手的遮挡，肘尖先外展，手腕随后前甩。
 const dir=(x,y,z)=>new T.Vector3(x,y,z).normalize()
 const shoulder=dir(-.58-.76*prep,-.84+.96*prep+.72*strike,.01-.44*prep+.68*strike)
 const wrist=dir(-.44-.2*prep,-.56+1.54*prep+1.16*strike,.42-.86*prep+1.21*strike)
 const q=new T.Quaternion().setFromUnitVectors(dir(0,-1,0),shoulder)
 upper.quaternion.copy(body.quaternion).invert().multiply(q)
 elbow.quaternion.copy(q).invert().multiply(new T.Quaternion().setFromUnitVectors(dir(0,-1,0),wrist))
 arms[0].hand.quaternion.copy(body.quaternion).multiply(upper.quaternion).multiply(elbow.quaternion).invert()
 arms[0].hand.rotation.order='XYZ'
 }
 legs[j].rotation.y=side*.28
 }
 cape(w,body.position.y,strike,twist)
 if(ranger)ranger.swing(w,strike,prep)
 return
 }
 const hit=mode===1?sin(t*PI):0,fall=mode===2?t:0
 const walk=mode===0?1:0
 root.rotation.set(-fall*.94,.058*cos(w)*walk,fall*.25)
 root.position.set(.21*fall,.28*fall,.91*fall)
 if(big)body.scale.x=1.04
 body.position.set(.066*sin(w)*walk,.695-.053*cos(2*w)*walk,.018)
 body.rotation.set(.095-hit*.46,.208*cos(w)*walk,-.083*sin(w)*walk)
 head.rotation.set(-.16+.046*sin(2*w)*walk,-.148*cos(w)*walk,.039*sin(w))
 for(let j=0;j<2;j++){
 const side=j*2-1,leg=legs[j],{upper,elbow}=arms[j]
 // 支撑脚相对身体匀速回移，摆动脚抬起后向前落地。
 const u=(t+j*.5)%1,lift=Math.max(0,-sin(2*PI*u))*walk
 leg.position.z=(u<.5?.28-1.12*u:-.28*cos(2*PI*(u-.5)))*walk
 leg.position.y=.19*lift
 leg.rotation.set(-.24*lift*cos(2*PI*u),side*.155,0)
 upper.rotation.set(-.23-side*.62*cos(w)*walk-hit*.45,.09*side,side*(.34+.07*sin(w)+fall*.75))
 elbow.rotation.x=-.47-.203*side*cos(w-.45)*walk
 }
 }
}
const sheet=document.createElement('canvas');sheet.width=384*24;sheet.height=384*(variant||lobby||style?2:8)
const ctx=sheet.getContext('2d')
for(let type=0;type<(variant||lobby||style?1:3);type++){
 const n=scene.children.length,pose=model(type===0,type===2)
 for(let m=0;m<(type?3:2);m++){
 for(let i=0;i<24;i++){
 pose(lobby?(m*24+i)/48:i/(type&&m?23:24),m);renderer.render(scene,cam)
 ctx.drawImage(renderer.domElement,i*384,(type?2+(type-1)*3+m:m)*384)
 }}
 scene.remove(scene.children[n])
}
return sheet.toDataURL()
}
