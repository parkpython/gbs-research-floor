// Hand-drawn textures: no image downloads, real tickers or market feeds.
import {CanvasTexture, SRGBColorSpace} from 'three'
export function texture(w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const map=new CanvasTexture(canvas)
  map.colorSpace=SRGBColorSpace;map.anisotropy=4
  return map
}
function sequence(seed){
  return ()=> (seed=(1664525*seed+1013904223)>>>0)/4294967296
}
export const glow=()=>texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  for(const [i,a] of [[0,1],[.18,.65],[.53,.16],[1,0]])g.addColorStop(i,'rgba(255,255,255,'+a+')')
  c.fillStyle=g;c.fillRect(0,0,128,128)
})
export const city=seed=>texture(1536,512,(c,w,h)=>{
  const rand=sequence(seed)
  const sky=c.createLinearGradient(0,0,0,h)
  ;['#0a1136','#203b83','#8566c6','#f499ab'].forEach((v,i)=>sky.addColorStop(i/3,v))
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  for(let i=0;i<250;i++){
    c.fillStyle=i%6?'#8eaadb':'white';c.fillRect(rand()*w,rand()*200,2,2)
  }
  for(let layer=0;layer<3;layer++){
    for(let x=-10;x<w;){
      const xw=30+Math.floor(rand()*75),y=Math.floor(80+layer*92+rand()*173)
      c.fillStyle=['#42569d','#253c78','#122550'][layer]
      c.fillRect(x,y,xw,h-y)
      c.fillRect(x+xw*.15,y-12,xw*.46,15)
      if(rand()>.7){
        c.fillRect(x+18,y-62,3,65)
        c.fillStyle='#ff7989';c.fillRect(x+17,y-64,5,5)
      }
      const hue=['#8aeaff','#6b9afa','#ffc98b','#94adff','#b0beff'][Math.floor(rand()*5)]
      if(rand()>.76){c.fillStyle=hue;c.fillRect(x+1,y+3,xw-2,4)}
      for(let ey=y+12;ey<h;ey+=13)for(let ex=x+6;ex<x+xw-6;ex+=11){
        if(rand()>.45){c.fillStyle=hue;c.globalAlpha=rand()*.7+.22;c.fillRect(ex,ey,6,6)}
      }
      c.globalAlpha=1;x+=xw+3+rand()*8
    }
  }
})
export const display=(color,kind=0)=>texture(640,360,(c,w,h)=>{
  const rand=sequence(31+kind)
  c.fillStyle='#0c172b';c.fillRect(0,0,w,h)
  c.fillStyle='#162e4a';c.fillRect(0,0,w,56)
  c.fillStyle=color;c.font='bold 28px monospace';c.fillText(['GBS    /   MARKET','RESEARCH   /   01','REVIEW   /   02','BREADTH   /   03','DRAFT   /   04'][kind],22,39)
  for(let i=0;i<3;i++)c.fillRect(536+i*27,21,15,15)
  c.strokeStyle='#243a54';c.lineWidth=1.5
  for(let i=0;i<9;i++){
    c.beginPath();c.moveTo(20,80+i*32);c.lineTo(620,80+i*32);c.stroke()
    c.beginPath();c.moveTo(20+i*62,80);c.lineTo(20+i*62,320);c.stroke()
  }
  if(kind===4 || kind===2){
    for(let i=0;i<8;i++){
      c.fillStyle=i%3===0?color:'#8da7c5'
      c.fillRect(30,80+i*33,17,16)
      c.fillRect(75,80+i*33,110+rand()*260,12)
      c.fillStyle=color;c.fillRect(490,80+i*33,80*rand()+32,12)
    }
  }else {
    let prev=204
    for(let i=0;i<40;i++){
      const y=228-i*2.3+Math.sin(i*.36+kind)*42+rand()*50, x=26+i*15
      c.fillStyle=y>prev?'#ff687f':color
      c.fillRect(x,Math.min(prev,y),10,Math.abs(prev-y)+4)
      c.fillRect(x+4,Math.min(prev,y)-13,2,Math.abs(prev-y)+30)
      prev=y;c.globalAlpha=.65;c.fillRect(x,332,10,-12-rand()*53);c.globalAlpha=1
    }
  }
})
export const brand=()=>texture(1024,420,(c,w,h)=>{
  c.fillStyle='#111e3a';c.fillRect(0,0,w,h)
  c.strokeStyle='#26466b';c.lineWidth=3
  for(let i=0;i<30;i++){c.beginPath();c.moveTo(i*55,0);c.lineTo(i*55-310,h);c.stroke()}
  c.fillStyle='#101e38';c.fillRect(36,38,w-72,h-76)
  c.shadowBlur=22;c.shadowColor='#419aff';c.fillStyle='#e3faff'
  c.font='italic 1000 226px Arial';c.fillText('GBS',326,273)
  c.fillStyle='#5af3c2'
  c.save();c.transform(1,0,-.24,1,0,0)
  for(let j=0;j<3;j++)c.fillRect(198+j*57,201-j*42,43,68+j*42)
  c.restore()
  c.shadowBlur=0;c.fillStyle='#90bce1';c.font='bold 36px monospace';c.fillText('R E S E A R C H   F L O O R',183,352)
})
