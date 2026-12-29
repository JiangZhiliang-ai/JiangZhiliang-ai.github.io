(() => {
  const $ = s => document.querySelector(s);
  const stage = $('.workspace-stage'), shell = $('#mainView'), terminal = $('#terminal');
  const dialog = $('#demo'), header = $('#demo header');
  const pages = {about:'~/portfolio/about',product:'AI 产品',tool:'工具与 Skill',notes:'产品手记',contact:'~/portfolio/contact'};
  const position = {product:0,tool:0,notes:0};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const two = n => String(n).padStart(2,'0');
  const lines = texts => texts.map(s=>'<span class="sentence-line">'+s+'</span>').join('');
  let page, step, launched = false;

  function render() {
    const hash = location.hash.slice(1);
    page = Object.hasOwn(pages,hash) ? hash : 'about';
    if(dialog.open) dialog.close();
    $('.os-context').textContent = page.toUpperCase();
    $('.window-path').textContent = pages[page];
    document.querySelectorAll('[data-nav]').forEach(button=>{
      const key = button.dataset.nav, active = page===key;
      button.classList.toggle('is-active',active);
      if(active) button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
      button.querySelector('.nav-icon').innerHTML = icons[key][+active];
      button.onclick = () => location.hash = key;
    });
    step = null;
    stage.replaceChildren($('#'+(decks[page]?'carousel':page)).content.cloneNode(true));
    if(page==='contact') stage.querySelectorAll('a[data-qr][href]').forEach(link=>{
      link.onclick = event=>{
        if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const personal = link.dataset.qr === 'personal';
        const card = $('#wechat-preview').content.firstElementChild.cloneNode(true);
        const img = card.querySelector('img');
        const save = card.querySelector('a');
        const title = personal ? '个人微信' : '微信公众号 · AI产品小梁';
        img.alt = title+'二维码';
        img.onerror = () => {
          img.hidden = true;
          save.hidden = true;
          card.querySelector('p').textContent = '二维码暂时无法加载，请稍后重试。';
        };
        img.src = save.href = link.href;
        save.download = link.getAttribute('href');
        card.querySelector('p').textContent = personal ? '用微信扫一扫，添加好友' : '用微信扫一扫，查看公众号文章';
        preview(card,title);
      };
    });
    if(page==='about') about();
    if(decks[page]) carousel(page);
    stage.scrollTop = shell.scrollTop = 0;
    window.scrollTo(0,0);
    if(!reduced && shell.classList.contains('is-live')) stage.firstElementChild.animate(
      [{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'});
  }
  function about(){
    $('.primary-action').onclick = () => location.hash='product';
    const lanes = stage.querySelectorAll('.decision-lane');
    lanes.forEach((lane,i)=>{
      const select = () => {
        lanes.forEach(b=>{
          b.classList.toggle('is-selected',b===lane);
          b.setAttribute('aria-pressed', b===lane);
        });
        const copy = $('.decision-explainer p');
        copy.innerHTML = lines(cases[i]);
        if(!reduced) copy.animate([{opacity:.3,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:260});
      };
      lane.onclick = select;
      lane.onpointerenter = e => {if(e.pointerType==='mouse' && lane.getAttribute('aria-pressed')!=='true') select()};
    });
    const card = $('.portrait-drag-layer'), rope = $('.portrait-rope path');
    let x=0,y=0,origin,frame;
    function place(dx,dy){
      x=dx; y=dy;
      card.style.setProperty('--portrait-x',x+'px');
      card.style.setProperty('--portrait-y',y+'px');
      card.style.setProperty('--portrait-rotation',-x*.13+'deg');
      const a=card.offsetWidth/2;
      rope.setAttribute('d', 'M '+a+' -84 Q '+(a+x*.37)+' '+(-30+y*.58)+' '+(a+x)+' '+(4+y));
    }
    place(0,0);
    const fit = new ResizeObserver(() => place(x,y));
    fit.observe(card);
    card.onpointerdown = e=>{
      if(!e.isPrimary || e.button!==0) return;
      cancelAnimationFrame(frame);
      origin = [e.clientX-x,e.clientY-y];
      card.setPointerCapture(e.pointerId);
      card.classList.add('is-dragging');
    };
    card.onpointermove = e=>{
      if(!card.hasPointerCapture(e.pointerId)) return;
      place(146*Math.tanh((e.clientX-origin[0])/146),110*Math.tanh((e.clientY-origin[1])/110));
    };
    card.onlostpointercapture = () => {
      card.classList.remove('is-dragging');
      const t0=performance.now(), dx=x,dy=y;
      function swing(now){
        const t=(now-t0)/1000;
        if(!card.isConnected || reduced || t>1.3) return place(0,0);
        place(dx*Math.cos(13*t)*Math.exp(-4.6*t),dy*Math.cos(15*t)*Math.exp(-6*t));
        frame=requestAnimationFrame(swing);
      }
      frame=requestAnimationFrame(swing);
    };
  }

  function cardMarkup(d,i,key){
    const note=key==='notes',tool=key==='tool';
    if(d.repo && !d.shots){
      const source=github+'/'+d.repo;
      return `<div class="work-carousel-slot featured-slot" data-index="${i}">
        <article class="work-showcase-card featured-project repository-card">
          <a class="project-preview repo-preview" href="${d.url || source}" target="_blank" rel="noreferrer" aria-label="${d.repo}"></a>
          <div class="project-info">
            <div class="project-type">公开项目<small></small></div>
            <h2>${d.repo}</h2><p></p>
            <div class="project-actions">
              ${d.url ? `<a href="${d.url}" target="_blank" rel="noreferrer">项目主页</a>` : ''}
              <a href="${source}" target="_blank" rel="noreferrer">GitHub 仓库 ${icons.arrow}</a>
            </div>
          </div>
        </article>
      </div>`;
    }
    const link=d.url ? 'href="'+d.url+'" target="_blank" rel="noreferrer"' :
      note ? 'href="#notes" data-note="'+d.id+'"' : 'href="../scenes/'+d.scene+'.html" data-scene="'+d.scene+'"';
    if(d.shots){
      const coverLink=d.coverUrl ? 'href="'+d.coverUrl+'" target="_blank" rel="noreferrer"' : link;
      const shots=d.shots.map(([src,alt],index)=>{
        const img=`<img draggable="false" src="../scenes/${src}" alt="${alt}">`;
        return d.scene==='dawn' && index===1 ? '<span class="dawn-output">'+img+'</span>' : img;
      }).join('');
      return `<div class="work-carousel-slot featured-slot" data-index="${i}">
        <article class="work-showcase-card featured-project">
          <a class="project-preview preview-${d.scene}" ${coverLink} aria-label="${d.title} · ${d.coverAction || d.action}">${shots}${d.coverAction ? '<span>'+d.coverAction+' ↗</span>' : ''}</a>
          <div class="project-info">
            <div class="project-type">${d.category}<small>${[d.platform,d.version].filter(Boolean).join(' · ')}</small></div>
            <h2>${d.title}</h2><p>${d.summary}</p>
            <div class="project-actions">
              <a ${link}>${d.action}</a>
              <a href="${github}/${d.repo}" target="_blank" rel="noreferrer">GitHub 仓库 ${icons.arrow}</a>
            </div>
          </div>
        </article>
      </div>`;
    }
    const ext={coffee:'png',coat:'webp',bag:'svg'};
    const img='<img draggable="false" alt="'+d.title+'" src="covers/'+d.cover+'.'+(ext[d.cover]||'jpg')+'">';
    const cover=tool?'<div class="work-card-symbol">'+icons.github+'</div>':
      note?'<a class="note-cover" '+link+'>'+img+'</a>':'<a class="work-product-cover-link" '+link+'>'+img+'</a>';
    return '<div class="work-carousel-slot" data-index="'+i+'"><article class="work-showcase-card '+
      (note?'note-showcase-card':'work-'+key+'-card')+'">'+cover+'<div class="work-card-copy"><small>'+
      (d.meta || (note?'PRODUCT NOTES':'PRODUCT'))+' · '+two(i+1)+'</small><h2>'+d.title+'</h2>'+
      (d.lines?'<p>'+lines(d.lines)+'</p>':'')+(d.badge?'<span class="work-access-note">'+d.badge+'</span>':'')+
      '<a '+link+'>'+(d.action || '阅读手记')+' '+icons.arrow+'</a></div></article></div>';
  }
  function carousel(key){
    const rail=$('.work-carousel-rail'), prev=$('.work-carousel-prev'), next=$('.work-carousel-next');
    rail.innerHTML=decks[key].map((d,i)=>cardMarkup(d,i,key)).join('');
    const cards=[...rail.children];
    cards.forEach((card,i)=>{
      const info=card.querySelector('.repository-card .project-info');
      if(!info) return;
      const d=decks[key][i];
      info.querySelector('h2').textContent=d.title;
      info.querySelector('.project-type').firstChild.textContent=d.category;
      info.querySelector('small').textContent=d.language;
      projectCatalog.fillCover(card.querySelector('.repo-preview'),d);
      info.querySelector('p').textContent=d.summary;
    });
    function show(index){
      const current = position[key] = Math.min(cards.length-1,Math.max(0,index));
      cards.forEach((card,i)=>{
        const offset=i-current;
        card.classList.toggle('is-active',!offset);
        card.style.setProperty('--work-offset',offset);
        card.style.setProperty('--work-distance',Math.abs(offset));
        card.firstElementChild.inert=!!offset;
        card.onanimationend=()=>card.classList.add('arrived');
      });
      prev.disabled=current===0;
      next.disabled=current===cards.length-1;
      $('.work-carousel-hint').innerHTML='<span>'+two(current+1)+'</span> / '+two(cards.length)+' · ← →'+
        (key==='product' ? '　<a href="'+github+'?tab=repositories" target="_blank" rel="noreferrer">全部仓库 ↗</a>' : '');
    }
    step = change => show(position[key]+change);
    prev.onclick=()=>step(-1);
    next.onclick=()=>step(1);
    show(position[key]);
    let start=null, delta=0, stopClick=false, last=-1000;
    rail.ondragstart=()=>false;
    rail.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0) return;
      start=e.clientX;
      delta=0;
      stopClick=false;
    };
    rail.onpointermove=e=>{
      if(start===null || !e.isPrimary || !e.buttons) return;
      delta=e.clientX-start;
      if(Math.abs(delta)<6 && !stopClick) return;
      stopClick=true;
      rail.setPointerCapture(e.pointerId);
      rail.classList.add('is-dragging');
      rail.style.setProperty('--work-drag-x',Math.max(-170,Math.min(170,delta*.85))+'px');
    };
    rail.onpointerup=rail.onpointercancel=rail.onlostpointercapture=e=>{
      if(start===null) return;
      start=null;
      rail.classList.remove('is-dragging');
      rail.style.setProperty('--work-drag-x','0px');
      if(e.type==='pointerup' && Math.abs(delta)>50) step(-Math.sign(delta));
    };
    rail.onclick=e=>{
      const slot=e.target.closest('[data-index]');
      if(stopClick && e.detail){e.preventDefault();e.stopPropagation();return}
      if(slot && !slot.classList.contains('is-active')) show(+slot.dataset.index);
    };
    rail.onwheel=e=>{
      if(e.ctrlKey || (innerWidth<=900 && Math.abs(e.deltaY)>Math.abs(e.deltaX))) return;
      const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY);
      const d=horizontal?e.deltaX:e.deltaY;
      const small=Math.abs(d)<(e.deltaMode?1:7);
      // 双指轻滑起步时就拦住浏览器翻页，仍按原阈值切卡。
      if(e.cancelable && (horizontal || !small)) e.preventDefault();
      if(small) return;
      if(performance.now()-last<480) return;
      last=performance.now();
      step(Math.sign(d));
    };
  }

  // 更新项目时只替换轮播，保留已选作品和打开的演示。
  function updateProjects(){
    const rail=stage.querySelector('.work-carousel-rail');
    if(dialog.open || rail?.classList.contains('is-dragging')) return;
    const active=decks.product[position.product];
    const keep=position.product>0 || (page==='product' && rail?.contains(document.activeElement));
    const next=[...projectCatalog.current,...prototypes];
    if(JSON.stringify(next)===JSON.stringify(decks.product)) return;
    const index=next.findIndex(d=>active.repo ? d.repo===active.repo : d.scene===active.scene);
    const focus=page==='product' ? [...rail.querySelectorAll('.is-active a')].indexOf(document.activeElement) : -1;
    position.product=keep && index>=0 ? index : 0;
    decks.product=next;
    if(page==='product'){
      carousel('product');
      if(focus>=0) rail.querySelectorAll('.is-active a')[focus]?.focus({preventScroll:true});
    }
  }
  updateProjects();
  window.addEventListener('projectschange',updateProjects);
  stage.addEventListener('lostpointercapture',updateProjects);

  function preview(node,title){
    $('#demo-title').textContent=title;
    dialog.replaceChildren(header,node);
    if(!dialog.open) dialog.showModal();
    $('body').classList.add('viewing');
    $('#demo button').focus();
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[data-scene],a[data-note]');
    if(!a || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    if(a.dataset.scene){
      const s=scenes.find(item=>item.id===a.dataset.scene) ||
        {id:a.dataset.scene,name:decks.product.find(d=>d.scene===a.dataset.scene).title};
      const frame=document.createElement('iframe');
      frame.title=s.name;
      frame.src='../scenes/'+s.id+'.html';
      preview(frame,s.name);
    } else {
      const d=projects[a.dataset.note], article=document.createElement('article');
      article.innerHTML='<h2>'+decks.notes.find(n=>n.id===a.dataset.note).title+'</h2>'+
        d.text.map(s=>'<p>'+s+'</p>').join('')+
        d.scenes.map(id=>'<a data-scene="'+id+'" href="../scenes/'+id+'.html">体验'+scenes.find(s=>s.id===id).name+' →</a>').join('');
      preview(article,d.name+' · 产品手记');
    }
  });
  $('#demo button').onclick=()=>dialog.close();
  dialog.onclose=()=>{
    dialog.replaceChildren(header);
    $('body').classList.remove('viewing');
    updateProjects();
  };
  window.addEventListener('message',e=>{
    if(e.source!==$('#demo iframe')?.contentWindow) return;
    if(e.data==='shio:return' || e.data?.type==='shio:return') dialog.close();
  });

  const command=s=>'<span class="term-prompt">zhiliang@jzl-mac ~ % </span><span class="term-cmd">'+s+'</span>';
  const boot=['<span class="boot-title">zhiliang OS v1.0.0 — Clear Light</span>',
    ...['加载产品内核 decision-core.ai','挂载 /technology （技术理解）','挂载 /users （用户洞察）','挂载 /business （商业判断）',
      '同步能力：问题定义 → 方案取舍 → 落地闭环','载入产品原型 /products','载入工具与手记 /tools /notes','启动产品工作台 portfolio.app']
      .map(s=>'<span class="boot-ok">[ <span class="term-ok">OK</span> ] '+s+'</span>'),
    '<span class="boot-login">login: zhiliang</span>',command('whoami'),'<span class="term-out">志梁 · AI Product Manager</span>','&nbsp;',
    command('cat about.md'),'从具体的使用场景出发，','把产品想法做成可用的原型','AI 产品设计 · 智能体 · 模型评测','&nbsp;',
    command('echo "$motto"'),'<span class="term-gold">1 Person + AI = 1 Team</span>','&nbsp;',command('open zhiliang.os')+'<span class="os-cursor"></span>'];
  let row=0,timer;
  function print(fast=false){
    clearTimeout(timer);
    terminal.classList.remove('power-off');
    do {
      const el=document.createElement('div');
      el.className='term-line '+(row<10?'boot-line':'intro-line');
      el.innerHTML=boot[row++];
      $('#bootLines').append(el);
    } while(fast && row<boot.length);
    $('#bootView').scrollTop=$('#bootView').scrollHeight;
    if(row===boot.length) $('#bootCta').classList.add('visible');
    else timer=setTimeout(print,row<10?75:145);
  }
  function launch(animate){
    if(launched)return;
    launched=true;
    clearTimeout(timer);
    render();
    shell.classList.add('is-primed');
    shell.removeAttribute('aria-hidden');
    terminal.inert=true;
    if(animate && !reduced){
      const first=$('.boot-title').getBoundingClientRect(), end=$('.os-mark').getBoundingClientRect();
      const token=document.createElement('span');
      token.className='morph-token';
      token.textContent='JZL OS';
      document.body.append(token);
      token.animate([{left:first.x+'px',top:first.y+'px'},{left:end.x+'px',top:end.y+'px',opacity:0}],{duration:700,easing:'ease-out'}).onfinish=()=>token.remove();
      terminal.classList.add('launching');
      setTimeout(()=>shell.classList.add('is-live'),260);
      setTimeout(()=>terminal.classList.add('gone'),800);
    } else {
      terminal.classList.add('gone');
      shell.classList.add('is-live');
    }
  }
  function advance(){
    if(row<boot.length) print(true);
    else launch(true);
  }
  terminal.onclick=advance;
  $('.os-mark').onclick=()=>location.hash='about';
  window.onhashchange=()=> launched?render():launch(false);
  window.addEventListener('keydown',e=>{
    if(dialog.open || e.altKey || e.ctrlKey || e.metaKey) return;
    if(!launched && ['Enter',' '].includes(e.key)){
      e.preventDefault();
      if(!e.repeat) advance();
    } else if(step && ['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      step(e.key==='ArrowLeft'?-1:1);
    }
  });
  if(location.hash) launch(false);
  else print(reduced);
})();
