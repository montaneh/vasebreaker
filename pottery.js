// Paint the glaze once. Each falling shard samples its own polygon from this canvas.
export function pottery(type){
 const canvas=document.createElement('canvas')
 canvas.width=800
 canvas.height=800
 const c=canvas.getContext('2d')
 c.scale(2,2)
 const [shape,r,y,base,light,mid,dark,ink]=[
 ['M160 41 C162 91 109 83 126 150 Q131 167 158 177 C79 202 38 301 140 363 H260 C362 301 321 202 242 177 Q269 167 274 150 C291 83 238 91 240 41Z',40,41,60,'#ffca76','#df762d','#893916','#263d42'],
 ['M144 41 Q176 138 112 160 C43 184 108 302 130 362H270 C292 302 357 184 288 160 Q224 138 256 41Z',56,41,70,'#87bada','#376aa2','#102546','#f5d893'],
 ['M89 94 Q105 145 79 199 Q47 298 138 352 H262 Q353 298 321 199 Q295 145 311 94Z',111,94,62,'#b9ded1','#5d9b8c','#194745','#123f43']
 ][type]
 function oval(x,y,w,h,color,a=0){
   c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 function glaze(x,w){
   const g=c.createLinearGradient(x,0,x+w,0)
   ;[dark,mid,light,mid,dark].forEach((v,i)=>g.addColorStop([0,.11,.32,.68,1][i],v))
   return g
 }
 const foot=type===2?350:361
 oval(200,foot,base,9,glaze(200-base,2*base))
 c.save()
 c.clip(new Path2D(shape))
 c.fillStyle=glaze(75,250);c.fillRect(0,0,400,400)
 const shade=c.createLinearGradient(0,40,0,foot)
 for(const [s,col] of [[0,'#34130055'],[.24,'#fff7da33'],[.42,type?'#fff0':'#52190066'],[.54,'#fff5d522'],[.85,'#80200005'],[1,'#2910007a']])shade.addColorStop(s,col)
 c.fillStyle=shade;c.fillRect(0,0,400,400)
 for(const h of [y+12,y+17,foot-18,foot-11, ...(type?[]:[169,175])]){
   c.beginPath(); c.ellipse(200,h,140,13,0,0,Math.PI)
   c.lineWidth=3;c.strokeStyle='#ffefd0';c.stroke()
 }
 function flower(x,y,s){
   for(let i=0;i<9;i++){
     const a=i*Math.PI*2/9
     oval(x+s*22*Math.cos(a),y+s*22*Math.sin(a),16*s,6*s,'#ffefd0',a)
   }
   oval(x,y,8*s,8*s,ink)
 }
 for(const sign of [-1,1]){
   c.save();c.translate(200,320);c.scale(sign,1)
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(59,-19,74,-80)
   c.strokeStyle=ink;c.lineWidth=3;c.stroke()
   for(const [x,b,a] of [[40,-9,-.1],[45,-42,1.32],[75,-38,-.37],[63,-71,1.15],[89,-65,-.55]])oval(x,b,16,5,ink,a)
   flower(82,-101,.52); c.restore()
 }
 flower(200,252,1.13)
 if(type===0)flower(200,125,.8)
 for(let i=0;i<26000;i++){
   oval(Math.random()*260+70,Math.random()*332+33,Math.random()**4+.12,.47,Math.random()<.55?'#411b1033':'#fff8d74a')
 }
 c.restore()
 oval(200,y,r+4,13,glaze(200-r,r*2));oval(200,y-2,r+3,10,'#ffebc3')
 oval(200,y-2,r-4,7,dark)
 return canvas
}

function cells(){
 const seeds=Array.from({length:42},(_,i)=>[64+(i%6+Math.random())*45,25+(Math.floor(i/6)+Math.random())*50])
 return seeds.map(([x,y])=>{
   let points=[[0,0],[400,0],[400,400],[0,400]]
   for(const [u,v] of seeds){
     const side=([a,b])=>(a-(x+u)/2)*(u-x)+(b-(y+v)/2)*(v-y)
     const next=[]
     points.forEach((p,i)=>{
       const q=points[(i+1)%points.length],s=side(p),t=side(q)
       if(s<=0)next.push(p)
       if((s>0)!==(t>0))next.push(p.map((a,j)=>a+(q[j]-a)*s/(s-t)))
     })
     points=next
   }
   const path=new Path2D()
   points.forEach(p=>path.lineTo(...p));path.closePath()
   return {path,x,y}
 })
}
export function breakable(canvas,type,finish){
 const c=canvas.getContext('2d'),pot=pottery(type)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 c.scale(2,2)
 c.drawImage(pot,0,0,400,400)
 // Spread the central pieces across all seven taps, along with edge slivers.
 const pixels=c.getImageData(0,0,800,800).data
 const shards=cells()
 for(const s of shards){
   s.solid=pixels[(Math.floor(s.y*2)*800+Math.floor(s.x*2))*4+3]>0
 }
 let hits=0,frame
 function draw(now){
   c.clearRect(0,0,400,400)
   let moving=false
   for(const {path,x,y,start,vx,vy,spin} of shards){
     c.save()
     if(start){
       const t=(now-start)/1000
       if(t>.72||reduce){c.restore();continue}
       moving=true
       c.translate(x+t*vx,y+1400*t*t-t*vy); c.rotate(spin*t);c.translate(-x,-y)
     }
     c.clip(path);c.drawImage(pot,0,0,400,400)
     c.globalCompositeOperation='source-atop'
     c.strokeStyle=start?'#ffe2be':'#321909';c.lineWidth=start?4:hits*.55;c.stroke(path)
     c.restore()
   }
   if(moving)frame=requestAnimationFrame(draw)
   else if(hits===7)finish()
 }
 return e=>{
   if(hits===7)return
   const rect=canvas.getBoundingClientRect()
   const x=e.detail?(e.clientX-rect.left)*400/rect.width:200
   const y=e.detail?(e.clientY-rect.top)*400/rect.height:230
   const dist=s=>Math.hypot(s.x-x,s.y-y)
   const left=shards.filter(s=>!s.start).sort((a,b)=>dist(a)-dist(b))
   const now=performance.now()
   const batch=[true,false].flatMap(solid=>{
     const group=left.filter(s=>s.solid===solid)
     return group.slice(0,Math.ceil(group.length/(7-hits)))
   })
   for(const s of batch){
     Object.assign(s,{start:now,vx:(s.x-200)*3+Math.random()*250-125,vy:80+Math.random()*350,spin:Math.random()*18-9})
   }
   hits++
   cancelAnimationFrame(frame);draw(now)
   if(!reduce)canvas.animate([{transform:'translateX(-5px)'},{transform:'translateX(4px)'},{transform:'none'}],120)
 }
}
