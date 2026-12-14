import {roles,run,scenarios,total} from './engine.js'
import {makeFloor} from './floor.js'
const $=id=>document.getElementById(id)
const icons={
  photo:'M3 7h4l2-3h6l2 3h4v13H3z M12 10a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7',
  home:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5 M8 12h8m-4-4v8',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
  collapse:'M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5', close:'M6 6l12 12M6 18 18 6',down:'M5 9l7 7 7-7',
  prev:'M6 5v14 M18 5 8 12l10 7Z',next:'M18 5v14 M6 5l10 7-10 7Z',
  play:'M7 4v16l13-8Z',pause:'M6 5h3v14H6zm9 0h3v14h-3z',reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  check:'M4 13l5 5L20 6',file:'M6 3h8l5 5v13H6z M14 3v6h5M9 13h7m-7 4h5',arrow:'M5 12h14m-6-6 6 6-6 6',
  mouse:'M6 9a6 6 0 0 1 12 0v6a6 6 0 0 1-12 0zM12 7v4',
  globe:'M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0M3 12h18M12 3q-7 9 0 18 7-9 0-18',
  github:'M12 .7A11.6 11.6 0 0 0 8.34 23.3c.58.1.79-.24.79-.55v-2.16c-3.24.7-3.92-1.38-3.92-1.38-.53-1.34-1.3-1.7-1.3-1.7-1.06-.73.08-.72.08-.72 1.17.09 1.79 1.2 1.79 1.2 1.04 1.79 2.74 1.28 3.4.98.1-.75.4-1.28.74-1.57-2.6-.29-5.33-1.3-5.33-5.77 0-1.27.46-2.32 1.21-3.13-.12-.3-.52-1.48.12-3.09 0 0 .98-.31 3.23 1.2a11.2 11.2 0 0 1 5.85 0c2.24-1.51 3.22-1.2 3.22-1.2.64 1.61.24 2.79.12 3.09.75.81 1.2 1.86 1.2 3.13 0 4.48-2.73 5.47-5.34 5.76.42.37.8 1.08.8 2.18v3.18c0 .32.21.66.81.55A11.6 11.6 0 0 0 12 .7Z'
}
function icon(k){
  const fill=['github','play','pause','prev','next'].includes(k)
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='github'?0:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const args=new URLSearchParams(location.search)
let lang=Number(args.get('lang')==='en'),mode=Object.hasOwn(scenarios,args.get('case'))?args.get('case'):'conflict'
let frames=run(mode), pos=0,idx=-1,playing=!reduced,rate=1,selected='main',tab='log',floor
const txt=(ko,en)=>lang?en:ko
const pad=x=>String(x).padStart(2,'0')
const stamp=x=>pad(Math.floor(x/60))+':'+pad(Math.floor(x%60))
const duration=()=>frames.at(-1).start+frames.at(-1).duration
const tone=f=>['HALT','STOP'].includes(f.tag)?roles.red[1]:roles[f.role][1]
const label=(b,title)=>{b.title=title;b.setAttribute('aria-label',title)}
const pins={}
for(const [key,r] of Object.entries(roles)){
  const b=document.createElement('button')
  b.className='pin';b.style.setProperty('--tone',r[1])
  b.innerHTML='<i></i>'+r[0];b.onclick=()=>choose(key)
  $('pins').append(b);pins[key]=b
}
try{
  floor=makeFloor($('floor'),pins,choose,reduced)
}catch(error){
  console.warn('Interactive floor unavailable',error);document.body.classList.add('fallback')
}
function choose(key){
  selected=key;setPlaying(false)
  if(document.body.classList.contains('wide'))toggleView()
  show('prompt')
  if(matchMedia('(max-width:820px)').matches) $('promptTab').scrollIntoView({block:'center',behavior:reduced?'auto':'smooth'})
}
function show(name){
  tab=name
  for(const k of ['log','prompt']){
    $(k).hidden=k!==tab
    const b=$(k==='log'?'eventsTab':'promptTab')
    b.classList.toggle('selected',k===tab);b.setAttribute('aria-pressed',k===tab)
  }
  if(tab==='prompt'){
    const r=roles[selected]
    const list=Object.entries(roles).map(([k,row])=>`<button data-role="${k}" style="--tone:${row[1]}" class="${k===selected?'selected':''}"><i class="dot"></i>${row[0]}</button>`).join('')
    $('prompt').innerHTML=`<div class="tiny">AGENTS / 05</div><div class="rolelist">${list}</div>
    <h2 style="--tone:${r[1]}">${r[0]}</h2><p>${r[lang+2]}</p><div class="tiny">SAMPLE PROMPT</div>
    <div class="instructions">${r[lang+4]}</div><p class="note">${txt('역할을 설명하기 위해 새로 쓴 시연용 지침이야. 실제 모델 호출이나 매매는 없어.','An illustrative prompt written for this replay. No model calls or trades take place.')}</p>`
    $('prompt').querySelectorAll('button').forEach(b=>b.onclick=()=>{selected=b.dataset.role;show('prompt')})
  }else if(idx>=0)scrollLog()
  for(const key in pins)pins[key].classList.toggle('on',key===(tab==='prompt'?selected:frames[idx]?.role))
}
function scrollLog(){
  const list=$('events'),item=list.children[idx]
  if(!item||list.clientHeight===0)return
  const y=item.getBoundingClientRect().top-list.getBoundingClientRect().top
  if(idx===0)list.scrollTop=0
  else if(y<0||y+item.offsetHeight>list.clientHeight-6)
    list.scrollTop+=y-(list.clientHeight-item.offsetHeight)*.45
}
function setPlaying(b){
  playing=b
  $('play').innerHTML=icon(playing?'pause':pos>=duration()?'reset':'play')
  label($('play'),playing?txt('일시 정지','Pause'):txt('재생','Play'))
}
function step(i){
  idx=i
  const f=frames[idx]
  floor?.setFrame(f)
  $('counter').textContent=pad(idx+1)+' / '+pad(frames.length)
  frames.forEach((event,j)=>{
    const el=$('events').children[j],failed=['STOP','HALT'].includes(event.tag)
    el.className='event '+(j===idx?'active':j<idx?'done':'queued')+(failed?' failed':'')
    el.setAttribute('aria-current',j===idx?'step':'false')
    const bullet=j<idx?icon(failed?'close':'check'):pad(j+1)
    el.innerHTML=`<span class="step">${bullet}</span><span>
    <span class="tagrow">${roles[event.role][0]}${j<=idx?'<span class="badge">'+event.tag+'</span>':''}</span>
    <span class="subtitle">${event.title[lang]}</span>${j===idx?'<span class="detail">'+event.detail[lang]+'</span>':''}</span>`
  })
  if(tab==='log'){
    scrollLog()
    for(const key in pins)pins[key].classList.toggle('on',key===f.role)
  }
  $('prev').disabled=idx===0;$('next').disabled=idx===frames.length-1
  $('checks').innerHTML=txt('검수 통과','Approvals')+' &nbsp;'+f.checks.filter(Boolean).length+' / 3<span class="fill"></span>'+f.checks.map(c=>'<i class="'+(c?'ok':'')+'"></i>').join('')
  $('report').innerHTML=icon('file')+(f.published?txt('최종 리포트 열기','Open report'):f.draft?txt('초안 보기','View draft'):txt('리포트 진행 상황','Report status'))+icon('arrow')
  $('report').classList.toggle('published',f.published)
}
function seek(seconds){
  pos=Math.min(Math.max(0,seconds),duration())
  const i=frames.findLastIndex(f=>f.start<=pos)
  if(idx!==i)step(i)
  if(playing&&pos>=duration())setPlaying(false)
  $('scrub').value=pos
  $('time').textContent=stamp(pos)+' / '+stamp(duration())
  for(let j=0;j<frames.length;j++){
    const pct=100*Math.min(1,Math.max(0,(pos-frames[j].start)/frames[j].duration))
    $('rail').children[j].style.setProperty('--pct',pct+'%')
  }
  $('rail').style.setProperty('--x',pos/duration()*100+'%')
}
function jumpTo(i){
  setPlaying(false);show('log');seek(frames[Math.max(0,Math.min(i,frames.length-1))].start)
}
function init(){
  document.documentElement.lang=txt('ko','en')
  document.querySelectorAll('[data-ko]').forEach(e=>e.textContent=txt(e.dataset.ko,e.dataset.en))
  document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon))
  document.querySelectorAll('[data-label]').forEach(e=>label(e,e.dataset.label.split('|')[lang]))
  $('github').innerHTML=icon('github')
  $('language').innerHTML=icon('globe')+txt('EN','KO')
  label($('language'),txt('English','한국어'))
  $('hint').innerHTML=floor?icon('mouse')+txt('드래그로 회전 · 에이전트를 눌러 지침 보기','Drag to rotate · Select an agent to inspect instructions'):txt('3D를 지원하지 않는 환경이야. 아래 기록으로 재생할 수 있어.','3D unavailable. Explore the replay in the run history.')
  label($('floor'),txt('방향키로 회전, +와 -로 확대·축소','Arrow keys to orbit, plus and minus to zoom'))
  $('scenario').innerHTML=Object.entries(scenarios).map(([k,a])=>'<option value="'+k+'">'+a[lang]+'</option>').join('')
  $('scenario').value=mode;$('scenarioName').textContent=scenarios[mode][lang]
  $('events').replaceChildren();$('rail').replaceChildren()
  frames.forEach((f,i)=>{
    const b=document.createElement('button');b.style.setProperty('--tone',tone(f));b.onclick=()=>jumpTo(i);$('events').append(b)
    const mark=document.createElement('i');mark.style.flex=f.duration;mark.style.setProperty('--tone',tone(f));$('rail').append(mark)
  })
  idx=-1;$('scrub').max=duration();seek(pos);show(tab);setPlaying(playing)
}
function toggleView(){
  const wide=document.body.classList.toggle('wide')
  $('expand').innerHTML=icon(wide?'collapse':'expand');$('expand').setAttribute('aria-pressed',wide)
  if(!wide)scrollLog()
}
$('expand').onclick=toggleView
$('language').onclick=()=>{lang=1-lang;init()}
$('scenario').onchange=e=>{mode=e.target.value;frames=run(mode);pos=0;tab='log';playing=!reduced;init()}
$('promptTab').onclick=()=>{selected=frames[idx].role;setPlaying(false);show('prompt')}
$('eventsTab').onclick=()=>show('log')
$('scrub').oninput=e=>{setPlaying(false);if(tab!=='log')show('log');seek(Number(e.target.value))}
$('prev').onclick=()=>jumpTo(idx-1)
$('next').onclick=()=>jumpTo(idx+1)
$('speed').onclick=()=>{rate=rate===1?1.5:rate===1.5?2:rate===2?.5:1;$('speed').textContent=rate+'×'}
$('reset').onclick=()=>{jumpTo(0);setPlaying(true)}
$('play').onclick=()=>{if(pos>=duration())seek(0);show('log');setPlaying(!playing)}
document.querySelectorAll('[data-control]').forEach(b=>b.onclick=()=>floor?.control(b.dataset.control))
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||$('paper').open)return
  if(e.key==='Escape'&&document.body.classList.contains('wide'))toggleView()
  if(e.target.matches('input,select,button,a'))return
  const action={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'in','=':'in','-':'out',Home:'home'}[e.key]
  if(action){floor?.control(action);e.preventDefault()}
  if(e.key===' '){e.preventDefault();$('play').click()}
})
$('close').onclick=()=>$('paper').close()
$('paper').onclick=e=>{if(e.target===$('paper'))$('paper').close()}
$('report').onclick=()=>{
  setPlaying(false)
  const f=frames[idx],d=f.data
  const heading=f.published?txt('가상 시장 일일 리포트','Daily market brief'):f.draft?txt('검수 중인 초안','Draft under review'):txt('리포트 진행 상황','Report in progress')
  const stats=d?[[txt('상승','Up'),d.up,'#64f1c2'],[txt('하락','Down'),d.down,'#ff818d'],[txt('보합','Flat'),d.flat,'#97b5de']]:[]
  const numbers=d?`<div class="metrics">${stats.map(([k,n,c])=>'<div>'+k+'<b style="color:'+c+'">'+n+'</b></div>').join('')}</div>
    <div class="stack">${stats.map(([,n,c])=>'<i style="flex:'+n+';background:'+c+'"></i>').join('')}</div>
    <p>${txt('집계','Count')} ${total(d)} / 100 · ${f.checks[0]?txt('확인 완료','Verified'):txt('미승인','Unverified')}</p>`:''
  $('sheet').innerHTML=`<span class="tiny">GBS &nbsp; / &nbsp; ${f.published?'PUBLISHED':f.tag}</span><h2>${heading}</h2>
    ${numbers}<p>${f.draft?txt('표본 100종목 중 58종목이 상승했어. 하락 종목보다 24종목 많아. 하루치 표본이어서 추세가 이어질지는 알 수 없어.','58 of 100 issues advanced, outnumbering declines by 24. This one-day sample does not establish a trend.'):f.detail[lang]}</p>
    <p>${txt('검수 통과','Approvals')} &nbsp; ${f.checks.filter(Boolean).length} / 3</p>
    <p class="note">${txt('출처 · GBS 시연용 가상 표본. 실제 시세나 투자 의견은 포함하지 않아.','Source · Synthetic GBS sample. No real quotes or investment advice.')}</p>`
  $('paper').showModal()
}
$('cover').onclick=()=>floor?.cover()
init()
let prev=0
function animate(ms){
  const now=ms*.001
  if(playing&&!document.hidden)seek(pos+Math.min(.12,now-prev))
  prev=now
  floor?.render(now,(pos-frames[idx].start)/frames[idx].duration,playing)
  requestAnimationFrame(animate)
}
requestAnimationFrame(animate)
