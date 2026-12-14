// Coordinates use a 600 × 400 reference frame. All overlays share the photo's transform.
const photos=new Map()
let frame
function preview(){
 const box=$('#picture'),url=selected('layouts')[2]
 if(!photos.has(url)){
  const image=new Image()
  image.onload=()=>{if(selected('layouts')[2]===url)preview()}
  image.onerror=()=>{if(selected('layouts')[2]===url)box.textContent='Не удалось загрузить интерьер'}
  photos.set(url,image);image.src=url
 }
 const img=photos.get(url)
 if(!img.naturalWidth)return
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{
  let canvas=box.querySelector('canvas')
  if(!canvas){
   canvas=document.createElement('canvas')
   canvas.setAttribute('role','img')
   box.replaceChildren(canvas)
  }
  canvas.setAttribute('aria-label',[nameOf('layouts'),size(),nameOf('fronts'),nameOf('colors'),nameOf('tops')].join(', '))
  if(canvas.width!==img.naturalWidth||canvas.height!==img.naturalHeight){
   canvas.width=img.naturalWidth;canvas.height=img.naturalHeight
  }
  const x=canvas.getContext('2d')
  if(url!==p.layouts+'.jpg'){x.drawImage(img,0,0);return}
  paintKitchen(x,img,rooms[p.layouts])
 })
}
const surface=document.createElement('canvas')
function paintKitchen(out,img,r){
 const W=img.naturalWidth,H=img.naturalHeight
 if(surface.width!==W||surface.height!==H){surface.width=W;surface.height=H}
 const g=surface.getContext('2d')
 g.setTransform(W/600,0,0,H/400,0,0)
 g.drawImage(img,0,0,600,400)
 const path=(d,fill,alpha=1,blend='source-over')=>{
  g.save();g.fillStyle=fill;g.globalAlpha=alpha;g.globalCompositeOperation=blend;g.fill(new Path2D(d));g.restore()
 }
 const rect=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(a,b,w,h)}
 const grad=(x,y,X,Y,...colors)=>{
  const v=g.createLinearGradient(x,y,X,Y)
  colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c))
  return v
 }
 const [a,b,c,h,z]=p.mm
 const wood=p.fronts>=3||[4,5].includes(p.colors)
 const tint=selected('colors')[1]
 path(r.front,tint,.86,'color')
 path(r.front,tint,[.36,.74,.87,.23,.26,.48,.41,.42,.64][p.colors],p.colors===0?'screen':'multiply')
 path(r.front,'#141210',[0,.12,0,.06,.17][p.fronts],'multiply')
 function texture(d,isWood,horizontal,strength){
  g.save();g.clip(new Path2D(d))
  let seed=1057,rand=()=>((seed=seed*16807%2147483647)/2147483647)
  if(horizontal)g.transform(0,1,1,0,0,0)
  g.globalAlpha=strength
  for(let i=0;i<(isWood?1650:9800);i++){
   const x=rand()*600,y=rand()*600
   rect(x,y-(isWood?160:0),rand()*.9,isWood?rand()*230:rand(),rand()>.5?'#ffebc9':'#341904')
  }
  g.restore()
 }
 if(wood)texture(r.front,true,false,p.fronts===4?.16:.09)
 if(p.fronts===1)texture(r.front,false,false,.11)
 if(p.fronts===2)path(r.front,grad(140,90,360,330,'#fff0','#fff2','#fff7','#fff0','#fff3'),.72,'screen')
 path(r.top,['#b6ada2','#181819','#f1eee9','#bf8d56'][p.tops],[.76,.3,.86,.88][p.tops])
 texture(r.top,p.tops===3,true,.17)
 if(p.extras.includes(0)){
  g.save()
  g.globalCompositeOperation='screen'
  g.shadowColor='#ffbf73';g.shadowBlur=W*.014;g.lineWidth=1.3
  g.strokeStyle='#ffdea4'
  for(let i=0;i<3;i++)g.stroke(new Path2D(r.led))
  g.restore()
 }else path(r.wall,'#12100e',.38,'multiply')
 const [X,Y,w,height]=r.oven
 if(p.extras.includes(3)){
  rect(X,Y,w,height,'#161616')
  rect(X+1,Y+1,w-2,height-2,grad(X,Y,X+w,Y+height,'#383532','#080909','#22201f'))
  rect(X,Y+height*.21,w,1,'#080809')
  rect(X+3,Y+height*.25,w-6,1.6,'#98948e')
  rect(X+4,Y+height*.36,w-8,height*.55,'#03030499')
  for(const u of [.16,.84]){
   g.beginPath();g.arc(X+w*u,Y+height*.11,1.65,0,Math.PI*2);g.fillStyle='#9f9992';g.fill()
  }
  rect(X+w*.44,Y+height*.1,w*.12,.9,'#ffd9a1')
 }
 if(p.extras.includes(2)){
  const [x,y,width,H]=r.drawer
  for(const v of [.25,.6]){
   rect(x,y+v*H,width,1.1,'#0c0907d0')
   rect(x,y+v*H+1.1,width,.55,'#fff5')
  }
 }
 resizeRoom(out,r,W,H,a,b,c,h,z)
}
const rooms=[
 {front:'M106 80H506V185H106Z M101 243H512V300H101Z',top:'M101 239H271V242H345V239H512V243H101Z',
 wall:'M112 186H499V239H112Z',led:'M117 186H495',oven:[202,243,55,57],drawer:[358,243,102,57],bounds:[101,512,80,185,239,243,300]},
 {front:'M132 90H490L570 37V173L490 183H132Z M127 231H477L570 247V324L477 283H127Z',
 top:'M127 226H267V229H326V226H477L570 241V247L477 231H127Z',
 wall:'M132 183H490L570 174V241L477 226H132Z',led:'M134 183H490L570 174',oven:[186,231,54,52],drawer:[345,231,104,52],bounds:[127,478,90,183,226,231,283]},
 {front:'M135 127H476L541 81V182L476 195H135Z M61 250L151 241H460L541 250V324L460 288H151L61 324Z',
 top:'M61 242L151 237H460L541 245V250L460 241H151L61 250Z',wall:'M135 196H476L541 186V245L460 237H135Z',
 led:'M141 195H477L541 185',oven:[269,241,46,47],drawer:[315,241,95,47],bounds:[151,460,127,195,237,241,288]},
 {front:'M118 97H519V177H118Z M118 222H520V267H462V232L440 226H185L165 232V267H118Z',
 top:'M118 218H520V222H118Z M166 232L185 226H441L462 232V302H166Z',
 wall:'M126 178H514V218H126Z',led:'M127 178H513',oven:[119,222,44,45],drawer:[473,222,46,45],bounds:[118,520,97,177,218,222,267]}
]
// Piecewise remapping keeps the outside frame fixed while cabinet spans change.
function resizeRoom(out,r,W,H,a,b,c,h,z){
 const [left,right,upper,shelf,back,edge,base]=r.bounds
 const delta=(value,nominal,scale)=>Math.tanh((value-nominal)/1700)*scale
 const span=delta(a,2400,39),l=p.layouts
 const start=left-span+(l===2?delta(c,2400,46):0)
 const end=right+span-(l===1||l===2?delta(b,3000,54):0)
 const rise=(h-720)*.082,depth=(z-600)*.049
 const columns=[[0,0],[left,start],[right,end],[600,600]]
 const stretch=delta(b,3000,34)
 const island=[[0,0],[left,start],[165,Math.max(start+33,165-stretch)],[463,Math.min(end-38,463+stretch)],[right,end],[600,600]]
 const rows=[[0,0],[upper,upper-rise],[shelf,shelf],[back,back],[edge,edge+depth*.28],[base,base+rise*.56+depth],[400,400]]
 if(l===3)rows.splice(5,1,[225,225+depth*.28],[303,303+rise*.56+depth])
 const pixels=(cuts,factor)=>cuts.map(pair=>pair.map(n=>Math.round(n*factor)))
 const ys=pixels(rows,H/400)
 for(let j=1;j<ys.length;j++){
  const xs=pixels(l===3&&j>=5?island:columns,W/600)
  const [v,y]=ys[j-1],[V,Y]=ys[j]
  for(let i=1;i<xs.length;i++){
   const [u,x]=xs[i-1],[U,X]=xs[i]
   out.drawImage(surface,u,v,U-u,V-v,x,y,X-x,Y-y)
  }
 }
}
