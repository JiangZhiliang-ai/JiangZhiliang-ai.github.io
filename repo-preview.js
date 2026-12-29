// 未单独编排的仓库从 README 提取纯文本、项目截图。两种目录共用。
const repoPreview = (() => {
  const clean = (value,limit) => typeof value==='string' ? value.trim().replace(/\s+/g,' ').slice(0,limit) : '';
  const plain = value => value.replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1')
    .replace(/<[^>]+>|[*`]/g,'').trim();
  const chinese = text => text.replace(/([。！？])\s*[A-Za-z][^\u4e00-\u9fff]*$/,'$1');
  const split = text => text.split(/\s+[·|—-]\s+|｜/);
  function describe(row){
    const info=row.intro || {};
    const description=chinese(clean(row.description,350));
    const [brand,...parts]=split(description);
    const named=parts.length && brand.length<=28 && !/[。！？]/.test(brand);
    const [name,category]=split(clean(info.heading,80));
    const title=name && name.length<=30 && !/[。！？，?]/.test(name) ? name : named ? brand : row.name;
    const about=clean(info.about,350);
    const summary=chinese(about && (/[\u4e00-\u9fff]/.test(about) || !description) ? about : named ? parts.join(' · ') : description);
    const label=category && category.length<=16 ? category : '公开项目';
    const pages='https://jiangzhiliang-ai.github.io/'+row.name+'/';
    return {repo:row.name,title,category:label,language:clean(row.language,24),
      summary,url:row.homepage===pages || row.homepage===pages.slice(0,-1) ? pages : null,
      images:Array.isArray(info.images) ? info.images.slice(0,4) : []};
  }
  const root=name=>'https://raw.githubusercontent.com/JiangZhiliang-ai/'+name+'/';
  function safeImage(value,name){
    try{
      const u=new URL(value);
      return (u.href.startsWith(root(name)) || u.href.startsWith('https://jiangzhiliang-ai.github.io/'+name+'/')) &&
        /\.(png|jpe?g|gif|webp|avif)$/i.test(u.pathname);
    }catch{return false}
  }
  function parse(row,markdown,base){
    const text=markdown.slice(0,100000).replace(/<!--[\s\S]*?-->|\x60\x60\x60[\s\S]*?\x60\x60\x60/g,'');
    const heading=plain(text.match(/^#\s+(.+)$/m)?.[1] || text.match(/<h1\b[^>]*>(.*?)<\/h1>/i)?.[1] || '');
    const intro=text.split(/^##\s/m)[0].replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi,'');
    const about=intro.split(/\n\s*\n/).filter(s=>!/^\s*[#|!\[\->]/.test(s)).map(plain)
      .find(s=>s.length>=14 && !/https?:|安装步骤|开源协议|版权|license/i.test(s)) || '';
    const choices=[];
    for(const m of text.matchAll(/!\[([^\]]*)\]\(<?([^\s)>]+)[^)]*\)|<img\b[^>]*>/gi)){
      const src=m[2] || m[0].match(/\ssrc\s*=\s*["']([^"']+)/i)?.[1];
      const alt=m[1] || m[0].match(/\salt\s*=\s*["']([^"']+)/i)?.[1] || '';
      if(!src || src.length>500) continue;
      const label=src+' '+alt;
      if(/badge|avatar|logo|icon|qr[-_]?code|徽章|图标|二维码|头像/i.test(label)) continue;
      let url;
      try{
        const path=src.replace('https://github.com/JiangZhiliang-ai/'+row.name+'/blob/',root(row.name));
        url=new URL(path,base).href;
      }catch{continue}
      if(!safeImage(url,row.name)) continue;
      const priority=/hero|cover|preview|demo|showcase|screenshot|演示|截图|封面|预览/i.test(label) ? 1 : 0;
      choices.push({url,priority});
    }
    const images=[...new Set(choices.sort((a,b)=>b.priority-a.priority).map(c=>c.url))].slice(0,4);
    return {heading:clean(heading,80),about:clean(about,350),images};
  }

  async function load(row){
    const base=root(row.name)+encodeURIComponent(row.branch || 'HEAD')+'/';
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),6500);
    try{
      const revision=row.pushed ? '?v='+encodeURIComponent(row.pushed) : '';
      const response=await fetch(base+'README.md'+revision,{credentials:'omit',referrerPolicy:'no-referrer',
        signal:controller.signal,cache:'no-cache'});
      if(response.status===404) return {images:[]};
      if(response.ok) return parse(row,await response.text(),base);
    }finally{clearTimeout(timer)}
  }

  function fillCover(el,project){
    el.dataset.mark=(project.title.match(/[\p{L}\p{N}]/gu) || ['+']).slice(0,2).join('').toUpperCase();
    el.style.setProperty('--tone',[...project.repo].reduce((n,c)=>(n*31+c.charCodeAt(0))%360,0));
    const urls=project.images.filter(url=>safeImage(url,project.repo));
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      urls.sort((a,b)=>Number(/\.gif/i.test(a))-Number(/\.gif/i.test(b)));
    }
    function next(){
      if(!urls.length) return;
      const img=new Image();
      img.alt=project.title+' · 项目预览';
      img.draggable=false;
      img.referrerPolicy='no-referrer';
      img.onerror=next;
      img.onload=()=>{
        if(img.naturalWidth<280 || img.naturalHeight<140) return next();
        el.replaceChildren(img);
      };
      img.src=urls.shift();
    }
    next();
  }
  return {describe,load,fillCover};
})();
