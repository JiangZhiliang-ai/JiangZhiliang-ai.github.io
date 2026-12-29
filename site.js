const $ = selector => document.querySelector(selector);
const byId = id => scenes.find(s => s.id === id);
const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const pad = n => String(n).padStart(2, '0');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const ring = $('#ring'), viewer = $('#viewer'), wave = $('#waves'), page = $('#page');
const stage = $('#stage');
const home = $('#home'), count = scenes.length;
const mod = (n,m) => ((n % m) + m) % m;
const clip = (n,a,b) => Math.min(b,Math.max(a,n));
const ease = n => n*n*(3-2*n);
const pathFor = id => '#play/'+id;
const covers = {
  fold:'<small>FASHION IN MOTION</small><b>FOLD.</b><i>Autumn Edit</i>',
  tide:'<b>潮汐来信</b>',
  keys:'<b>黑键夜曲</b><span class="keyboard"></span>',
  order:'<small>SHIDAN</small><b>拾单</b><i>定制工作台</i>',
  camera:'<i class="fill wipe"></i><small>Image Agent</small>',
  desk:'<i class="notch">●　待确认</i><b>AgentNotch</b>'
};
function art(scene){
  const picture = scene.shots ? scene.shots.map(([src],index)=>{
    const img='<img alt="" draggable="false" src="scenes/'+src+'">';
    return scene.id==='dawn' && index===1 ? '<span class="dawn-output">'+img+'</span>' : img;
  }).join('') :
    scene.cover ? '<img alt="" draggable="false" src="assets/gallery/'+scene.cover+'">' : '';
  return '<span class="art art-'+scene.id+'" aria-hidden="true">'+picture+(covers[scene.id]||'')+'</span>';
}
function originals(){
  const linked=new Set(projectCatalog.current.map(d=>projectCatalog.github.toLowerCase()+'/'+d.repo.toLowerCase()));
  return Object.keys(projects).filter(id=>!projectCatalog.featured.some(d=>d.scene===id) &&
    !linked.has(projects[id].url?.toLowerCase()));
}
function updateCount(){
  $('#project-count').textContent=pad(projectCatalog.current.length+originals().length);
}
updateCount();
$('#scene-count').textContent=pad(count);
function time(){
  const now = new Date();
  $('#clock').textContent = pad(now.getHours())+':'+pad(now.getMinutes());
}
time();
setInterval(time,10000);
function syncTheme(){
  const light = document.documentElement.dataset.theme==='light';
  $('#theme').innerHTML=icon(light?'moon':'sun');
  $('#theme').ariaLabel=light?'切换深色主题':'切换浅色主题';
}
syncTheme();
$('#theme').onclick=()=>{
  const theme = document.documentElement.dataset.theme==='light'?'dark':'light';
  document.documentElement.dataset.theme=theme;
  try{localStorage.setItem('zl-theme',theme)}catch{}
  syncTheme();
};

const tiles = scenes.map((scene,i)=>{
  const item=document.createElement('div'), image=art(scene);
  item.className='item';
  item.innerHTML='<div class="plane"><a tabindex="-1" class="face" draggable="false" href="'+pathFor(scene.id)+'" aria-label="'+projects[scene.project].name+'，'+scene.name+'">'+image+
    '<span class="badge">No. '+pad(i+1)+'</span><span class="title-tag">'+scene.name+icon('next')+'</span></a>'+
    '<div class="reflection" aria-hidden="true">'+image+'</div></div>';
  ring.append(item);
  return {item,face:item.querySelector('.face'),plane:item.firstElementChild};
});
for(let i=0;i<16;i++){
  const petal=document.createElement('i');
  petal.style.cssText='left:'+(i*37%105-6)+'%;--duration:'+(8+i%7)+'s;--delay:-'+(i*3.7%12)+'s;scale:'+(0.55+i%4*.22);
  $('.petals').append(petal);
}

// 将视点放在圆柱内部，距离相同的平面在视野两侧自然放大。
let width,height,w,h,pitch,radius,perspective,arc;
let cursor=0,goal=0,speed=0,last=0,raf=0;
let opening=!reduced.matches && !location.hash, began=0;
let hover=-1, highlight=-1, until=0, paused=reduced.matches, drag=null, wheelTimer=0;
const current = () => mod(Math.round(cursor),count);
const distance = (n,from) => mod(n-from+count/2,count)-count/2;
function resize(){
  width=ring.clientWidth;height=ring.clientHeight;
  const phone=width<630;
  w=phone ? Math.min(width*.67,height*.98) : Math.max(width*.164, Math.min(width*(width<950?.25:.181),height*.55));
  h=w*.59; pitch=w*(phone?1.082:1.105);
  arc=phone?.46:.348;
  radius=pitch/(2*Math.tan(arc/2));
  perspective=radius*(phone?.94:.89);
  ring.style.setProperty('--card-w',w+'px');ring.style.setProperty('--card-h',h+'px');
  request();
}
function request(){if(!raf&&!viewer.open&&!document.hidden)raf=requestAnimationFrame(draw)}
function draw(now){
  raf=0;
  if(!began)began=now;
  const dt=Math.min(.04,(now-last)/1000)||.016;last=now;
  const t=opening ? clip((now-began)/1750,0,1) : 1;
  if(t===1)opening=false;
  const spread=ease(clip((t-.34)/.66,0,1));
  const auto=!opening && !paused && !drag && hover===-1 && highlight===-1 && !ring.matches(':focus-visible') && document.activeElement!==$('#chosen') && now>until;
  if(auto){
    // 触摸屏没有悬停状态。中心展品驻留数秒，手指落下时有稳定的目标。
    if(width>=630)goal+=dt*.155;
    else if(now-began>5700){goal=Math.round(goal)+1;until=now+5100}
  }
  if(reduced.matches||drag){cursor=goal;speed=0}
  else{
    // Critically damped spring with a continuous-time solution.
    const k=13, e=Math.exp(-k*dt),d=cursor-goal,v=speed+k*d;
    speed=(speed-k*v*dt)*e;
    cursor=goal+(d+v*dt)*e;
    if(!auto && Math.abs(cursor-goal)<.0001 && Math.abs(speed)<.001){cursor=goal;speed=0}
  }
  const smallR=Math.min(width*.22,height*.39);
  tiles.forEach(({item},i)=>{
    const delta=distance(i,cursor), a=delta*arc;
    const show=opening||Math.abs(delta)*pitch<width*.5+w*.75;
    if(item.hidden===show)item.hidden=!show;
    if(!show)return;
    let x=radius*Math.sin(a),y=0,z=radius*(1-Math.cos(a)), yaw=-a,bank=0,scale=1;
    if(opening){
      const f=ease(clip((t-.035*i)/.24,0,1));
      const b=(delta/count*Math.PI*2+.55*(1-f)+.45)*(1-spread)+a*spread;
      const u=(1-spread);
      x=(spread*radius+u*smallR)*Math.sin(b)-u*smallR*.12*Math.cos(b);
      y=u*smallR*(.44*Math.cos(b)-.27*Math.sin(b));
      z=z*spread+u*smallR*.55*Math.cos(b);
      bank=-.25*u; yaw=yaw*spread-u*1.2*Math.sin(b);
      scale=spread+u*f*smallR*.68/w;
      item.style.opacity=String(f);
    }
    item.style.zIndex=i===hover||i===highlight?5000:Math.round(z+smallR+1);
    item.style.transform='perspective('+perspective+'px) translate3d('+x+'px,'+y+'px,'+z+'px) rotateZ('+bank+'rad) rotateY('+yaw+'rad) scale('+scale+') translate(-50%,-50%)';
  });
  if(!opening && home.classList.contains('opening'))home.classList.remove('opening');
  if(!drag && hover<0 && !opening && highlight<0)read(auto||width<630&&now-began<5700&&!until&&!paused?-1:current());
  if(!opening)previewFrame();
  if(opening||!paused||speed||cursor!==goal||drag)request();
}
// 只有当前展品或指针所在展品才解码短片。倒影跟随同一段演示。
let showing=-1;
function previewFrame(){
  const hot=highlight>=0?highlight:hover;
  const middle=current();
  const idle=!drag && Math.abs(speed)<.32 && Math.abs(distance(middle,cursor))<.36;
  let index=hot>=0?hot:idle&&middle!==0?middle:-1;
  if(paused||viewer.open||document.hidden||reduced.matches||!['rail','fold','tide','keys'].includes(scenes[index]?.id)) index=-1;
  if(index===showing)return;
  if(showing>=0){
    const lastTile=tiles[showing].item;
    lastTile.classList.remove('show-video');
    lastTile.querySelectorAll('video').forEach(v=>v.pause());
  }
  showing=index;
  if(index<0)return;
  const {item}=tiles[index];
  for(const art of item.querySelectorAll('.art')){
    let video=art.querySelector('video');
    if(!video){
      video=document.createElement('video');
      video.muted=true;video.playsInline=true;video.loop=true;video.disablePictureInPicture=true;
      video.src='assets/gallery/'+scenes[index].id+'.mp4';
      video.onplaying=()=>{if(showing===index)item.classList.add('show-video')};
      art.append(video);
    }
    video.play().catch(()=>{});
  }
}
function endIntro(){
  if(!opening)return;
  opening=false;
  home.classList.remove('opening');
  tiles.forEach(({item})=>item.style.opacity='1');
  request();
}
function read(i=-1){
  const el=$('#chosen'), s=scenes[i];
  $('.readout').classList.toggle('ready',!!s);
  if(s && el.dataset.index!==String(i)){
    el.dataset.index=i;el.innerHTML=s.name+icon('next');el.href=pathFor(s.id);
  }
}
function active(i=-1,fromLink=false){
  tiles.forEach(({item,plane},j)=>{
    item.classList.toggle('active',j===i);
    item.classList.toggle('faded',fromLink&&i!==j);
    plane.style.transform=i===j && !reduced.matches?'scale(1.055)':'';
  });
  read(i);request();
}
function moveTo(n,rest=4200){
  endIntro();goal=n;until=performance.now()+rest;
  hover=-1;active();request();
}
function step(by){moveTo(Math.round(goal)+by)}
$('#next-scene').onclick=()=>step(1);
$('#prev').onclick=()=>step(-1);
function syncMotion(){
  const stop=paused||viewer.open||document.hidden;
  home.classList.toggle('paused',stop);
  const btn=$('#motion');
  btn.innerHTML=icon(paused?'play':'pause');
  btn.title=btn.ariaLabel=paused?'播放动画':'暂停动画';
  if(stop){wave.pause();previewFrame()}
  else{
    if(!wave.hasAttribute('src'))wave.src='assets/sea.mp4';
    wave.muted=true;wave.play().catch(()=>{});
  }
  if(viewer.open||document.hidden){clearTimeout(wheelTimer);cancelAnimationFrame(raf);raf=0}
  else request();
}
$('#motion').onclick=()=>{
  endIntro();paused=!paused;
  if(paused)moveTo(Math.round(cursor));else{until=0;read()}
  syncMotion();
};
reduced.addEventListener('change',()=>{
  paused=reduced.matches;endIntro();syncMotion();
});
document.addEventListener('visibilitychange',syncMotion);
document.querySelectorAll('h1 a').forEach(link=>{
  const i=scenes.findIndex(s=>pathFor(s.id)===link.hash);
  function preview(){
    if(highlight===i)return;
    highlight=i;moveTo(cursor+distance(i,cursor));active(i,true);
  }
  function leave(){
    if(highlight!==i)return;
    highlight=-1;until=performance.now()+900;active();
  }
  link.onpointerenter=e=>{if(e.pointerType==='mouse')preview()};
  link.onpointerleave=leave;link.onfocus=preview;link.onblur=leave;
});
tiles.forEach(({face,plane},i)=>{
  face.onpointermove=e=>{
    if(drag||opening||e.pointerType!=='mouse'||Math.abs(speed)>.55)return;
    if(hover!==i){hover=i;active(i)}
    if(reduced.matches)return;
    const r=face.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    plane.style.transform='perspective(660px) rotateY('+(x*13)+'deg) rotateX('+(-y*11)+'deg) scale(1.075)';
  };
  face.onpointerleave=()=>{
    if(hover===i){hover=-1;until=performance.now()+450;active()}
  };
});
ring.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey)return;
  e.preventDefault();clearTimeout(wheelTimer);
  const raw=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
  const px=raw*(e.deltaMode===1?16:e.deltaMode===2?height:1);
  moveTo(goal+clip(px/(pitch*.72),-.9,.9));
  wheelTimer=setTimeout(()=>moveTo(Math.round(goal)),155);
},{passive:false});
let suppressClick=false;
ring.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  endIntro();clearTimeout(wheelTimer);suppressClick=false;
  hover=-1;highlight=-1;active();
  const node=e.target.closest('.face')||ring;
  node.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:cursor,v:0,prev:cursor,time:e.timeStamp};
  goal=cursor;
};
ring.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!suppressClick&&Math.hypot(dx,dy)<6)return;
  suppressClick=true;ring.classList.add('dragging');
  goal=drag.start-(Math.abs(dx)>Math.abs(dy)?dx:dy)/pitch;
  const dt=Math.max(8,e.timeStamp-drag.time);
  drag.v=.4*drag.v+.6*(goal-drag.prev)/dt;
  drag.time=e.timeStamp;drag.prev=goal;
  read(mod(Math.round(goal),count));request();
});
function release(e){
  if(!drag||drag.id!==e.pointerId)return;
  let inertia=e.timeStamp-drag.time<90&&!reduced.matches?clip(drag.v*145,-1.65,1.65):0;
  drag=null;ring.classList.remove('dragging');
  if(suppressClick)moveTo(Math.round(goal+inertia));
  else until=performance.now()+2000;
}
ring.onpointerup=release;ring.onpointercancel=release;
ring.addEventListener('click',e=>{
  if(suppressClick&&e.detail){e.preventDefault();suppressClick=false}
},true);
window.addEventListener('keydown',e=>{
  if(viewer.open||e.ctrlKey||e.metaKey||e.altKey)return;
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
  if(e.key==='Enter'&&document.activeElement===ring)tiles[current()].face.click();
});
ring.onfocus=()=>{if(ring.matches(':focus-visible'))moveTo(Math.round(cursor))};
ring.onblur=()=>{if(!paused)read()};
$('#sea').addEventListener('pointerleave',()=>{if(!paused&&!drag&&hover<0)read()});

// 读取网址恢复展品，详情可单独收藏；只加载当前正在体验的那一个项目。
const links = {
  work:'项目目录', scenes:'全部场景', notes:'产品手记', about:'关于志梁'
};
let stack=[], lastFocus;
const link = (href,txt) => '<a class="inline" href="'+href+'">'+txt+icon('next')+'</a>';
function block(s,title,subtitle,href=pathFor(s.id)){
  return '<a class="tile" href="'+href+'">'+art(s)+'<div><strong>'+title+'</strong>'+icon('next')+'</div><p>'+subtitle+'</p></a>';
}
function projectGroup(id,example){
  const p=projects[id];
  const notes=p.text ? link('#note/'+id,'读手记') : '';
  const source=example ? link(projectCatalog.github+'/'+example.repo,'GitHub 仓库') : '';
  const demo=example?.url && p.text ? link(example.url,example.action) : '';
  const show=example?.coverUrl ? link(example.coverUrl,example.coverAction) : '';
  const tiles=p.scenes.map(key=>{
    const s=byId(key);
    return example && p.scenes.length===1 ? block(s,example.action,example.summary) : block(s,s.name,s.action);
  }).join('');
  return '<section class="group"><div><p>'+(example?.category || p.type)+'</p><h2>'+(example?.title || p.name)+'</h2>'+
    (show ? '<p class="group-summary">'+example.summary+'</p>' : '')+'<div class="group-links">'+show+demo+notes+source+
    '</div></div><div class="group-tiles">'+tiles+'</div></section>';
}
function repositoryGroup(d){
  const group=document.createElement('section');
  group.className='group repo-group';
  group.innerHTML='<div><p></p><h2></h2><div class="group-links">'+
    (d.url ? link(d.url,'项目主页') : '')+link(projectCatalog.github+'/'+d.repo,'GitHub 仓库')+'</div></div><p></p>';
  group.querySelector('h2').textContent=d.title;
  group.querySelector('p').textContent=d.category;
  group.lastElementChild.textContent=d.summary;
  const preview=document.createElement('a');
  preview.className='repo-preview';
  preview.href=d.url || projectCatalog.github+'/'+d.repo;
  preview.dataset.repo=d.repo;
  preview.setAttribute('aria-label',d.title);
  group.insertBefore(preview,group.lastElementChild);
  return group.outerHTML;
}
function showProjects(){
  page.innerHTML=catalog('work');
  for(const cover of page.querySelectorAll('.repo-preview')){
    projectCatalog.fillCover(cover,projectCatalog.current.find(d=>d.repo===cover.dataset.repo));
  }
}
function catalog(type){
  if(type==='work'){
    const repos=projectCatalog.current.map(d=>d.scene ? projectGroup(d.scene,d) : repositoryGroup(d));
    return '<div class="groups">'+repos.join('')+originals().map(id=>projectGroup(id)).join('')+'</div>';
  }
  return '<div class="gallery">'+scenes.map(s=>block(s,s.name,projects[s.project].name+'　/　'+s.action)).join('')+'</div>';
}
function notebook(){
  return '<section class="notebook"><h2>产品手记</h2><div class="filters">'+['全部','AI 工具','交互设计'].map((label,i)=>'<button data-filter="'+i+'" aria-pressed="'+(!i)+'">'+label+'</button>').join('')+'</div>'+
    Object.entries(projects).filter(([,p])=>p.text).map(([id,p])=>'<a class="entry" href="#note/'+id+'" data-kind="'+(['camera','desk'].includes(id)?1:2)+'">'+art(byId(p.cover))+'<div><p>'+p.name+'</p><h3>'+p.title+'</h3></div>'+icon('next')+'</a>').join('')+'</section>';
}
let filter='0';
function filterRows(){
  page.querySelectorAll('[data-filter]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.filter===filter));
  page.querySelectorAll('.entry').forEach(a=>a.hidden=!(filter==='0'||filter===a.dataset.kind));
}
page.onclick=e=>{
  const btn=e.target.closest('[data-filter]');
  if(btn){filter=btn.dataset.filter;filterRows()}
};
function article(p){
  return '<article><div class="by">'+p.name+'　/　'+p.type+'</div><h2>'+p.title+'</h2>'+
    p.text.map(t=>'<p>'+t+'</p>').join('')+'<footer>'+
    p.scenes.map(id=>link(pathFor(id),'体验'+byId(id).name)).join('')+(p.url?link(p.url,'查看源码'):'')+'</footer></article>';
}
function about(){
  return '<article class="about"><img src="assets/mountain.jpg" alt="志梁，月光下的桥与远行的人"><h2>你好，我是志梁。</h2>'+
    '<p>我做 AI 产品，也喜欢研究人是怎么用东西的。逛衣店时，先拨开衣架，再拿起一件衣服比划。到了屏幕上，这两个动作能不能留下来？我把它做进了 FOLD。</p>'+
    '<p>有些问题，得把原型拿到手上才看得清。这里放着可以亲自试的小片段，手记里写的是每个选择背后的理由。欢迎去 GitHub 看我公开的项目。</p>'+
    '<footer>'+link(profile.github,'GitHub · JiangZhiliang-ai')+link('#notes','读产品手记')+(profile.email?'<button id="copy">复制邮箱</button>':'')+'</footer></article>';
}
function goBack(){
  if(stack.length){history.back();return}
  location.replace('#home');
}
$('#return').onclick=goBack;
function closeAll(){
  if(stack.length){history.go(-stack.length);return}
  location.replace('#home');
}
$('#exit').onclick=closeAll;
viewer.oncancel=e=>{e.preventDefault();goBack()};
window.addEventListener('message',e=>{
  if(e.source===stage.querySelector('iframe')?.contentWindow && (e.data==='shio:return'||e.data==='zl-back'))goBack();
});
function route(){
  const hash=location.hash||'#home', [type,id]=hash.slice(1).split('/');
  const scene=type==='play'&&byId(id), p=type==='note'&&Object.hasOwn(projects,id)&&projects[id].text&&projects[id];
  const label=scene?projects[scene.project].name+'　/　'+scene.name:p?'产品手记':Object.hasOwn(links,type)?links[type]:'';
  if(!label){
    stack=[];
    if(viewer.open){
      page.replaceChildren();stage.replaceChildren();viewer.close();syncMotion();
      if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
    }
    document.title='志梁 Zhiliang — 交互作品集';
    return;
  }
  if(!viewer.open){
    lastFocus=document.activeElement;
    endIntro();viewer.showModal();syncMotion();
    hover=highlight=-1;active();
  }
  stack=history.state?.zlTrail || [];
  const from=stack.at(-1)?.split('/')[0].slice(1);
  $('#return span').textContent='返回'+({work:'作品',notes:'手记',note:'手记',scenes:'场景',play:'体验',about:'关于'}[from]||'展厅');
  $('#view-title').textContent=label;
  document.title=label+' · 志梁';
  $('#context').innerHTML=scene?
    (projects[scene.project].text ? link('#note/'+scene.project,'读手记') : link(projects[scene.project].url,'GitHub 仓库')) :
    type==='work'?link('#scenes','按场景看'):type==='scenes'?link('#work','按项目看'):'';
  // 暂时切到同一作品的手记时，保留工作台、衣架、乐器等内部操作状态。
  const saved=stage.querySelector('iframe');
  const keep=saved && (saved.dataset.scene===scene?.id ||
    (p && byId(saved.dataset.scene).project===id && from==='play'));
  if(!keep)stage.replaceChildren();
  stage.hidden=!scene;
  page.hidden=!!scene;
  page.className='reading';
  if(scene){
    page.replaceChildren();
    if(!keep){
      const frame=document.createElement('iframe');
      frame.title=scene.name;frame.dataset.scene=scene.id;
      frame.src=scene.url || 'scenes/'+scene.id+'.html';
      stage.append(frame);
    }
    cursor=goal=scenes.indexOf(scene);speed=0;until=performance.now()+1800;
  }else if(p)page.innerHTML=article(p);
  else if(type==='notes'){page.innerHTML=notebook();filterRows()}
  else if(type==='about'){
    page.innerHTML=about();
    if(profile.email)$('#copy').onclick=async()=>{
      try{await navigator.clipboard.writeText(profile.email);$('#copy').textContent='已复制 '+profile.email}
      catch{$('#copy').textContent=profile.email}
    };
  }else if(type==='work') showProjects();
  else page.innerHTML=catalog(type);
  page.scrollTop=history.state?.zlScroll||0;$('#return').focus({preventScroll:true});
}
// 用浏览器历史还原入口。直接打开深链接时，关闭只返回本站展厅。
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  const a=e.target.closest('a[href^="#"]');
  if(!a)return;
  e.preventDefault();
  if(a.hash==='#home'){if(viewer.open)closeAll();else moveTo(cursor+distance(0,cursor));return}
  if(a.hash===location.hash)return;
  if(stack.at(-1)===a.hash){goBack();return}
  if(viewer.open)history.replaceState({...history.state,zlScroll:page.scrollTop},'');
  history.pushState({zlTrail:[...stack,location.hash||'#home']},'',a.hash);
  route();
});
window.addEventListener('projectschange',()=>{
  updateCount();
  if(location.hash!=='#work') return;
  showProjects();
});
window.addEventListener('hashchange',route);
if(opening)home.classList.add('opening');
resize();new ResizeObserver(resize).observe(ring);
route();syncMotion();
