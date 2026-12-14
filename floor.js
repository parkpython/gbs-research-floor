import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import * as Art from './art.js'
import {roles} from './engine.js'

export function makeFloor(canvas,labels,onSelect,reduce){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
  renderer.setClearColor(0,0)
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-9,9,6,-6,.1,95)
  const v=(x,y,z)=>new T.Vector3(x,y,z)
  const world=new T.Group();scene.add(world)
  const hemi=new T.HemisphereLight(0xd7e6ff,0x7384cf,1.78)
  scene.add(hemi)
  function sun(color,power,x,y,z){
    const s=new T.DirectionalLight(color,power);s.position.set(x,y,z);scene.add(s)
  }
  sun(0xffefd8,2.05,3,10,6);sun(0x8aabff,2.1,-6,5,-5)
  const lit=new T.MeshStandardMaterial({roughness:.76,metalness:.14})
  const flat=new T.MeshBasicMaterial()
  const cube=new T.BoxGeometry(),round=new RoundedBoxGeometry(1,1,1,2,.14)
  const cyl=new T.CylinderGeometry(.5,.5,1,32),orb=new T.SphereGeometry(.5,16,10)
  const glowMap=Art.glow(), plane=new T.PlaneGeometry()
  const pool=new Map(),dummy=new T.Object3D()
  let base=new T.Matrix4()
  function local(x,y,z,yaw,fn){
    const save=base.clone()
    base.multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z));fn();base=save
  }
  function part(g,x,y,z,w,h,d,color,bright=false,rx=0,ry=0,rz=0){
    const key=g.id+':'+bright
    if(!pool.has(key)) pool.set(key,{g,m:bright?flat:lit,items:[]})
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix()
    pool.get(key).items.push([base.clone().multiply(dummy.matrix),new T.Color(color)])
  }
  const box=(...a)=>part(cube,...a), soft=(...a)=>part(round,...a),ball=(...a)=>part(orb,...a)
  const disk=(x,y,z,d,h,c,b=false)=>part(cyl,x,y,z,d,h,d,c,b)
  function mesh(g,m,x,y,z,w,h,d,ry=0,rx=0,rz=0){
    const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(w,h,d)
    o.rotation.set(rx,ry,rz);o.applyMatrix4(base);world.add(o);return o
  }
  function panel(map,x,y,z,w,h,yaw=0){
    return mesh(plane,new T.MeshBasicMaterial({map}),x,y,z,w,h,1,yaw)
  }
  const blurMats=new Map()
  function haze(x,y,z,w,d,c='#000411',opacity=.9,wall=false){
    const key=c+opacity
    if(!blurMats.has(key))blurMats.set(key,new T.MeshBasicMaterial({map:glowMap,color:c,transparent:true,
      opacity,depthWrite:false,blending:c==='#000411'?T.NormalBlending:T.AdditiveBlending}))
    return mesh(plane,blurMats.get(key),x,y,z,w,d,1,0,wall?0:-Math.PI/2)
  }
  function lamp(x,y,z,size,color,strength=.35){
    const mat=new T.SpriteMaterial({map:glowMap,color,opacity:strength,transparent:true,
      blending:T.AdditiveBlending,depthWrite:false})
    const s=new T.Sprite(mat);s.position.set(x,y,z).applyMatrix4(base);s.scale.set(size,size,1);world.add(s);return s
  }
  const ink='#19263d', steel='#384b69', edge='#607692', wall='#192840', dark='#0c182c',
     ice='#d2deed', mint=roles.main[1], blue='#5faeff', amber='#ffc477'
  // Laminated foundation, service grilles and tiled floor
  soft(0,-.57,0,12.25,.52,9.55,dark)
  box(0,-.33,0,12.46,.12,9.73,steel)
  box(0,-.19,0,12.5,.23,9.78,ink)
  for(let i=0;i<12;i++)for(let j=0;j<10;j++)
    box(i-5.5,-.048,(j-4.5)*.94,.985,.096,.925,(i+j)%3?'#354663':'#394b69')
  for(const s of [-1,1]){
    box(s*6.1,.026,0,.22,.21,9.73,steel);box(0,.026,s*4.79,12.3,.21,.18,steel)
    box(s*6.215,-.07,0,.022,.046,9.3,blue,true)
    box(0,-.07,s*4.89,12.25,.046,.023,blue,true)
    for(let i=0;i<12;i++)box(s*4.3+i*.085,-.5,4.78,.045,.22,.035,steel)
    box(s*5.72,.04,4.79,.74,.12,.2,edge)
    box(s*5.72,.13,4.79,.41,.025,.1,amber,true)
    for(let i=0;i<12;i++)box(6.13,-.49,s*2.65+i*.085,.05,.21,.048,steel)
    for(let i=0;i<4;i++)box(s*5.99,.14,-3.9+i*2.5,.08,.04,1.5,'#99cfff',true)
  }
  for(let i=0;i<4;i++){
    box(0,-.09-i*.19,4.79+i*.26,2.95,.19,.49,steel)
    box(0,.01-i*.19,4.92+i*.26,2.86,.015,.08,edge)
    box(0,-.042-i*.19,5.04+i*.26,2.65,.026,.02,i===0?mint:blue,true)
  }
  // Tall city windows on both sides of the corner.
  function windows(width,n,seed){
    box(0,.45,0,width,.93,.32,wall)
    panel(Art.city(seed),0,2.35,-.095,width-.06,3.04)
    for(let i=0;i<=n;i++){
      const x=width*(i/n-.5)
      box(x,2.33,0,.096,3.2,.16,ink)
      box(x-.017,2.33,.1,.048,3.18,.036,edge)
    }
    box(0,3.34,.035,width,.065,.13,ink)
    box(0,.89,.045,width,.13,.37,steel)
    box(0,3.99,0,width+.18,.26,.41,steel)
    box(0,3.91,.214,width,.046,.024,'#95ccff',true)
    box(0,.8,.24,width,.05,.03,blue,true)
    haze(0,.02,.25,width*1.4,2.8,'#4a84ff',.58)
    for(let i=0;i<width-1;i+=1.3)box(-width/2+i+.68,.4,.16,1.2,.57,.045,steel)
  }
  local(-6,0,0,Math.PI/2,()=>windows(9.43,7,2047))
  local(0,0,-4.59,0,()=>windows(12.2,9,704))
  for(const [x,z] of [[-6,4.58],[6,-4.58],[-6,-4.58]]){
    box(x,2,z,.42,4.13,.43,ink);box(x,4.08,z,.46,.1,.47,edge)
    box(x+.215,2.37,z,.024,2.98,.14,'#80b5ff',true)
    box(x,2.42,z+.22,.14,2.91,.02,'#80b5ff',true)
    box(x,.42,z,.55,.84,.53,steel)
  }
  function wallPanel(width,height,map){
    box(0,0,-.08,width+.18,height+.2,.22,ink)
    box(0,0,.045,width+.04,height+.05,.045,edge)
    panel(map,0,0,.078,width,height)
    box(0,-height*.5-.07,.065,width*.7,.032,.06,blue,true)
    haze(0,-height*.5-.1,.095,width*.94,.7,'#378bff',.53,true)
  }
  local(-5.65,2.55,-.95,Math.PI/2,()=>wallPanel(4.94,2.01,Art.brand()))
  local(-.5,2.57,-4.24,0,()=>wallPanel(3.98,2.13,Art.display(mint)))
  // Back cabinets, technical racks, plants and accessory lights.
  function rack(x,z,rot){
    local(x,0,z,rot,()=>{
      haze(0,.01,0,2.4,2)
      box(0,.95,0,1.06,1.9,.76,ink);box(0,1.94,0,1.14,.11,.84,steel)
      for(let i=0;i<7;i++){
        const y=.21+i*.25
        box(0,y,.397,.91,.2,.07,i%2?steel:'#2b3d55')
        for(let j=0;j<5;j++)box(-.35+j*.092,y,.442,.05,.12,.02,dark)
        box(.24,y,.442,.12,.043,.02,i%4?mint:amber,true)
        box(.37,y,.442,.048,.043,.02,blue,true)
      }
    })
  }
  rack(-5.21,-3.62,.3);rack(5.21,-3.71,0);rack(5.23,-2.75,Math.PI/2)
  function plant(x,z,s){
    local(x,0,z,0,()=>{
      haze(0,.01,0,1.95*s,1.55*s);disk(0,s*.3,0,s*.62,s*.6,'#829ab6')
      disk(0,s*.61,0,s*.72,s*.15,ice);disk(0,s*.69,0,s*.58,s*.04,ink)
      for(let i=0;i<11;i++){
        const a=i*2.4,b=.12+(i%4)*.16
        local(0,0,0,a,()=>{
          part(orb,0,(1.12-(i%4)*.06)*s,b*.52*s,(.15+i%3*.067)*s,(1.1-i%3*.13)*s,.088*s,
            ['#21bd94','#3bd9a4','#168c80','#68d694'][i%4],false,b*1.6)
        })
      }
    })
  }
  plant(-5.11,3.8,1.05);plant(5.33,3.8,.96);plant(-5.04,-2.26,.86);plant(3.82,-3.89,.82);plant(-3.62,-3.9,.76)
  for(let i=0;i<3;i++){
    box(-1.8+i*1.5,.39,-3.95,1.47,.77,.65,steel)
    for(let j=0;j<2;j++){
      box(-1.8+i*1.5,.23+j*.35,-3.61,1.39,.31,.05,edge)
      box(-1.8+i*1.5,.23+j*.35,-3.577,.4,.056,.046,ink)
    }
  }
  for(let i=0;i<6;i++)box(-2.08+i*.13,.99,-3.95,.11,.54-i%3*.08,.34,[ice,amber,blue][i%3])
  // Agent stations. The faces, status beacons and keyboard hands animate separately.
  const actors={},markers={},lights={},paths={},positions={}
  function station(key,x,z,yaw,index){
    const color=roles[key][1]
    positions[key]=v(x,0,z)
    local(x,0,z,yaw,()=>{
      const left=key==='research'||key==='judge'
      const side=left?1:-1, bx=side*.57
      haze(0,.012,0,5.55,3.7);haze(0,.013,.18,4.2,2.62)
      soft(0,.055,0,3.66,.105,2.24,ink)
      box(0,.111,0,3.46,.024,2.11,steel)
      box(0,.116,1.072,3.4,.024,.035,color,true)
      haze(0,.016,1.07,4.45,1.42,color,.42)
      // Under-desk workstation, trim and raised worktop
      for(const s of [-1,1]){
        box(s*1.32,.46,.38,.46,.74,.91,'#243653')
        box(s*1.32,.51,.847,.37,.56,.025,ink)
        for(let j=0;j<3;j++)box(s*1.32,.58-j*.084,.868,.24,.024,.016,j===0?color:edge,j===0)
      }
      soft(0,.795,.43,3.26,.21,1.09,dark)
      soft(0,.898,.43,3.32,.12,1.13,'#8a9ab1')
      box(0,.84,.994,3.11,.054,.027,color,true)
      box(0,.49,.71,2.27,.52,.09,steel)
      box(0,.5,.765,1.92,.36,.025,'#283953')
      for(let i=0;i<4;i++)box(-.81+i*.12,.49,.785,.065,.148,.026,color,true,0,0,-.28)
      for(let i=0;i<10;i++)box(.12+i*.083,.5,.785,.026,.19,.025,ink)
      // Swivel seat
      disk(bx,.23,-.39,.83,.115,dark);disk(bx,.42,-.39,.2,.47,edge)
      soft(bx,.63,-.38,.94,.22,.81,ink);soft(bx,1.13,-.77,.97,1.19,.24,ink)
      soft(bx,1.36,-.82,.89,.78,.19,steel)
      soft(bx,1.126,-.36,.78,.91,.65,ice)
      soft(bx,1.24,-.024,.55,.3,.035,ink);box(bx,1.25,.002,.29,.075,.039,color,true)
      const head=new T.Group()
      const headMat=new T.MeshStandardMaterial({color:'#eff4ff',roughness:.38})
      const paint=c=>new T.MeshBasicMaterial({color:c})
      function bit(shape,m,px,py,pz,w,h,d){
        const obj=new T.Mesh(shape,m);obj.position.set(px,py,pz);obj.scale.set(w,h,d);head.add(obj);return obj
      }
      bit(round,headMat,0,0,0,1.17,.93,.95)
      bit(round,new T.MeshStandardMaterial({color:dark}),0,-.024,.368,1.046,.678,.313)
      const eyes=[],hands=[]
      const neon=paint(color)
      for(const s of [-1,1]){
        eyes.push(bit(round,neon,s*.208,-.018,.534,.105,.232,.05))
        bit(round,new T.MeshStandardMaterial({color:steel}),s*.58,-.005,.013,.18,.51,.49)
        bit(round,neon,s*.68,-.004,.014,.057,.37,.32)
        soft(bx+s*.391,1.095,-.01,.234,.268,.48,'#9faccc',false,.45)
        hands.push(mesh(round,headMat,bx+s*.27,1.066,.278,.245,.186,.28))
      }
      bit(cyl,paint(ink),-.315,.585,-.084,.056,.32,.056)
      bit(orb,neon,-.315,.764,-.084,.179,.179,.179)
      head.position.set(bx,1.92,-.342);head.applyMatrix4(base);world.add(head)
      const pos=head.position.clone()
      actors[key]={head,pos,eyes,hands,yaw,index}
      markers[key]=pos.clone().add(v(0,.97,0))
      lights[key]=lamp(pos.x-.3,2.73,pos.z,.84,color,.55)
      // Dual screens, keycaps, papers, mug and task lamps
      local(-side*.802,0,.15,.14*side,()=>{
        box(0,1.148,0,.13,.38,.15,ink)
        soft(0,.986,0,.62,.056,.32,steel)
        soft(0,1.546,0,1.325,.86,.145,ink)
        panel(Art.display(color,index),0,1.56,.076,1.218,.71)
        box(.5,1.164,.078,.099,.022,.016,color,true)
        haze(0,.97,.22,1.7,1.06,color,.27)
      })
      soft(bx,.982,.449,.928,.061,.382,ink)
      for(let i=0;i<3;i++)for(let j=0;j<8;j++)box(bx-.37+j*.105,1.021,.35+i*.1,.08,.02,.072,i===2&&j===6?color:edge)
      if(index%2){
        disk(side*1.305,1.095,.59,.215,.27,ice)
        disk(side*1.305,1.232,.59,.168,.01,'#523431')
        soft(side*1.423,1.106,.59,.14,.125,.082,ice)
      }else{
        for(let i=0;i<3;i++)box(side*1.307,.987+.04*i,.396,.36,.03,.604,i===1?color:ice,false,0,.16-i*.12)
      }
      for(let i=0;i<2;i++)box(-side*.878,.99+i*.04,.665,.72,.04,.296,i?ice:steel,false,0,.06*i)
      box(-side*.948,1.055,.655,.385,.023,.02,edge)
      box(-side*1.437,1.35,-.51,.082,2.41,.086,steel)
      box(-side*1.437,2.535,-.156,.092,.09,.82,edge)
      box(-side*1.437,2.505,-.106,.108,.064,.693,color,true)
      lamp(-side*1.437,2.421,-.106,.87,color,.23)
    })
  }
  station('research',-3.06,-1.93,.19,1)
  station('red',2.79,-1.93,.08,2)
  station('judge',-3.15,2.16,.24,3)
  station('writer',3.01,2.2,.06,4)
  positions.main=v(0,0,0)
  markers.main=v(0,2.11,0)
  haze(0,.016,0,4.15,4.15);disk(0,.135,0,2.07,.26,dark)
  disk(0,.256,0,1.933,.12,edge);disk(0,.33,0,1.75,.08,ink)
  disk(0,.428,0,1.291,.18,steel);disk(0,.533,0,1.19,.055,mint,true)
  disk(0,.566,0,1.114,.04,dark);disk(0,.598,0,.72,.035,mint,true)
  for(let i=0;i<16;i++)local(0,0,0,i*Math.PI/8,()=>{
    box(0,.185,.99,.186,.078,.116,mint,true)
    box(0,.383,.78,.048,.024,.13,i%2?edge:mint,true)
  })
  const core=mesh(new T.OctahedronGeometry(.539),new T.MeshStandardMaterial({color:mint,emissive:'#0fb98c',flatShading:true}),0,1.304,0,1,1,1)
  const outline=mesh(new T.OctahedronGeometry(.676),new T.MeshBasicMaterial({color:'#a0fff2',wireframe:true}),0,1.304,0,1,1,1)
  lights.main=lamp(0,1.3,0,3.3,mint,.58)
  haze(0,.025,0,4,4,mint,.52)
  // Separate channels for each station. A moving document follows the active spoke.
  for(const [key,p] of Object.entries(positions)){
    if(key==='main')continue
    const end=p.clone().multiplyScalar(.9),a=Math.atan2(end.x,end.z)
    local(0,0,0,a,()=>{
      const len=end.length()
      box(0,.022,len/2,.156,.04,len,ink)
      for(const s of [-1,1])box(s*.08,.05,len/2,.016,.018,len,edge)
      paths[key]=mesh(cube,new T.MeshBasicMaterial({color:roles[key][1]}),0,.065,len/2,.055,.021,len)
      for(let j=0;j<5;j++)box(0,.088,1.16+j*.21,.085,.018,.045,ice,true)
    })
  }
  for(const {g,m,items} of pool.values()){
    const batch=new T.InstancedMesh(g,m,items.length)
    items.forEach(([matrix,c],i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,c)})
    world.add(batch)
  }
  pool.clear()
  const focus=mesh(new T.RingGeometry(1.025,1.064,80),new T.MeshBasicMaterial({color:mint,transparent:true,opacity:.92,side:T.DoubleSide}),0,.149,0,1,1,1,0,-Math.PI/2)
  const courier=mesh(round,new T.MeshBasicMaterial({color:mint}),0,0,0,.235,.235,.235)
  const spark=lamp(0,0,0,1.03,mint,.83)
  const packet=new T.CatmullRomCurve3([v(0,0,0),v(0,0,0),v(0,0,0)])
  const spots=Object.keys(roles),screenPos={}
  const clamp=T.MathUtils.clamp
  let width=1,height=1,zoom=1,az=.554,el=.57,drag=null,dirty=true,frame
  let lastTime=-1, visible=true
  const resize=()=>{
    width=canvas.clientWidth||1;height=canvas.clientHeight||1
    renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(3300000/(width*height))))
    renderer.setSize(width,height,false);dirty=true
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  const shift=(level)=>{zoom=clamp(level,.7,1.86);dirty=true}
  canvas.addEventListener('wheel',e=>{e.preventDefault();shift(zoom*Math.exp(-e.deltaY*.0016))},{passive:false})
  canvas.onpointerdown=e=>{
    if(e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,az,el,id:e.pointerId,dist:0}
  }
  canvas.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    drag.dist=Math.max(drag.dist,Math.hypot(dx,dy))
    if(drag.dist<4)return
    az=drag.az-dx*.007;el=clamp(drag.el+dy*.005,.22,1.34);dirty=true
  }
  canvas.onpointerup=e=>{
    if(!drag||e.pointerId!==drag.id)return
    const click=drag.dist<5;drag=null
    if(!click)return
    const b=canvas.getBoundingClientRect()
    let best=null,dist=Infinity
    for(const key of spots){
      const {x,y}=screenPos[key]||{}
      const d=Math.hypot(e.clientX-b.left-x,e.clientY-b.top-y)
      if(d<dist && d<Math.max(20,pxUnit*.905)){best=key;dist=d}
    }
    if(best)onSelect(best)
  }
  canvas.onpointercancel=()=>{drag=null}
  function control(action){
    if(action==='home'){az=.554;el=.57;shift(1)}
    if(action==='in'||action==='out')shift(zoom*(action==='in'?1.155:1/1.155))
    if(action==='left'||action==='right')az+=action==='left'?.14:-.14
    if(action==='up'||action==='down')el=clamp(el+(action==='up'?.1:-.1),.22,1.34)
    dirty=true
  }
  let pxUnit=1
  function reproject(){
    const ratio=width/height
    const span=Math.max(16.85,12.82*ratio)/zoom
    pxUnit=width/span
    camera.left=-span/2;camera.right=span/2;camera.top=span/(2*ratio);camera.bottom=-camera.top
    const t=v(0,1.56,0)
    camera.position.copy(t).add(v(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(34))
    camera.lookAt(t);camera.updateProjectionMatrix();camera.updateMatrixWorld()
    const used=[]
    for(const key of spots){
      const target=key==='main'?core.position:actors[key].pos
      const pt=target.clone().project(camera)
      screenPos[key]={x:(1+pt.x)*width/2,y:(1-pt.y)*height/2}
      const label=labels[key],pos=markers[key].clone().project(camera)
      const w=label.offsetWidth/2,h=label.offsetHeight
      const anchorX=(pos.x+1)*width/2, anchorY=(1-pos.y)*height/2-9
      // Resolve crowding locally. Offset sideways first so a small viewport
      // never pushes the front row's labels up across other workstations.
      const bound=n=>clamp(n,w+6,width-w-6)
      let x=bound(anchorX),y=anchorY
      const overlap=(xx,yy)=>used.find(a=>Math.abs(xx-a.x)<w+a.w+4&&Math.abs(yy-a.y)<h+4)
      const hit=overlap(x,y)
      if(hit){
        const direction=x>=hit.x?1:-1
        const gap=hit.w+w+6
        const opts=[ [bound(hit.x+direction*gap),y], [x,hit.y+h+5], [x,hit.y-h-5],
          [bound(hit.x-direction*gap),y] ]
        const choice=opts.find(([xx,yy])=>!overlap(xx,yy)&&yy>h&&yy<height&&Math.abs(xx-anchorX)<65)
        if(choice) [x,y]=choice
      }
      label.style.setProperty('--stem',clamp(anchorX-x,4-w,w-4)+'px')
      label.hidden=false
      label.style.visibility=pt.z>1||Math.abs(pt.x)>1.04||y<0||y>height?'hidden':'visible'
      label.style.transform='translate3d('+Math.round(x-w)+'px,'+Math.round(y-h)+'px,0)'
      used.push({x,y,w})
    }
    dirty=false
  }
  function setFrame(f){
    frame=f
    const fail=['HALT','STOP','FIX'].includes(f.tag)
    const c=fail?roles.red[1]:roles[f.role][1]
    courier.material.color.set(c);spark.material.color.set(c);focus.material.color.set(c)
    for(const key of spots){
      lights[key].material.opacity=key===f.role?.95:.36
      if(paths[key]){
        paths[key].material.color.set(key===f.role||key===f.from?c:roles[key][1])
        if(key!==f.role&&key!==f.from)paths[key].material.color.multiplyScalar(.33)
      }
    }
    const center=f.role==='main'
    const at=positions[f.role]
    focus.position.set(at.x,center?.14:.139,at.z);focus.scale.set(center?1:1.988,center?1:1.33,1)
    focus.rotation.order='YXZ';focus.rotation.y=actors[f.role]?.yaw||0
    const endpoint=k=>k==='main'?v(0,1.28,0):positions[k].clone().multiplyScalar(.77).add(v(0,1.14,0))
    const start=endpoint(f.from),end=endpoint(f.role)
    const via=(center||f.from==='main')?start.clone().lerp(end,.5):v(0,0,0)
    via.y=2.27;packet.points=[start,via,end];dirty=true
  }
  function render(now,phase,moving){
    if(!visible||!frame)return
    if(!dirty&&(reduce||now-lastTime<1/36))return
    lastTime=now
    if(dirty)reproject()
    const t=reduce?1:now
    core.rotation.y=t*.74;outline.rotation.y=-t*.48
    outline.position.y=core.position.y=1.315+Math.sin(t*2.1)*.07
    focus.material.opacity=.62+Math.cos(t*3)*.25
    for(const [k,a] of Object.entries(actors)){
      const doing=moving&&frame.role===k&&!reduce
      a.head.rotation.y=a.yaw+.265+Math.sin(t*.84+a.index)*.108
      a.head.rotation.x=doing?.13+Math.sin(t*6)*.06:.045
      a.head.position.y=1.925+Math.cos(t*2+a.index)*.03
      a.eyes.forEach(o=>{o.scale.y=((t+.78*a.index)%4.6)<.13?.046:.223})
      a.hands.forEach((o,i)=>{o.position.y=1.081+(doing?Math.sin(t*14+i*3)*.052:0)})
    }
    courier.visible=spark.visible=!reduce&&frame.role!==frame.from
    if(courier.visible){
      packet.getPoint(Math.min(phase*1.65,1),courier.position)
      spark.position.copy(courier.position);courier.rotation.set(t,t,0)
    }
    renderer.render(scene,camera)
  }
  document.addEventListener('visibilitychange',()=>{visible=!document.hidden;dirty=true})

  // Render an independent shareable graphic. No DOM, account or log capture.
  function cover(){
    const page=document.createElement('canvas')
    page.width=1920;page.height=1000
    const ctx=page.getContext('2d')
    const bg=ctx.createRadialGradient(1250,420,40,1250,420,1120)
    bg.addColorStop(0,'#284571');bg.addColorStop(.55,'#112440');bg.addColorStop(1,'#080f1d')
    ctx.fillStyle=bg;ctx.fillRect(0,0,1920,1000)
    ctx.fillStyle='#91b7e422'
    for(let i=0;i<1920;i+=25)for(let j=0;j<1000;j+=25)ctx.fillRect(i,j,2,2)
    const shot=camera.clone()
    const span=17.1
    shot.left=-span/2;shot.right=span/2;shot.top=span/2.6;shot.bottom=-shot.top
    shot.updateProjectionMatrix()
    renderer.setPixelRatio(1);renderer.setSize(1560,1200,false)
    renderer.render(scene,shot);ctx.drawImage(canvas,596,0,1300,1000)
    resize()
    ctx.fillStyle=mint
    for(let j=0;j<3;j++){
      ctx.save();ctx.transform(1,0,-.23,1,0,0);ctx.fillRect(125+j*25,141-j*22,17,30+j*22);ctx.restore()
    }
    ctx.font='bold 24px monospace';ctx.fillText('GBS   /   SIMULATION',198,151)
    ctx.fillStyle='#f0f6ff';ctx.font='900 112px Arial';ctx.fillText('Research',71,409);ctx.fillText('Floor',71,522)
    ctx.fillStyle='#a9bddd';ctx.font='34px Arial';ctx.fillText('A 3D replay of a multi-agent',78,615);ctx.fillText('research workflow.',78,660)
    ctx.font='bold 22px monospace';ctx.fillStyle=mint;ctx.fillText('05 ROLES    /    03 REVIEWS',80,876)
    const anchor=document.createElement('a')
    anchor.download='gbs-floor.png';anchor.href=page.toDataURL('image/png');anchor.click()
  }
  return {render,control,setFrame,cover}
}
