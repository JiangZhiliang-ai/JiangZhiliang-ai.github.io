// 两个作品入口共用同一组演示。公开仓库即使还没有演示也能进入项目目录。
const projectCatalog = (() => {
  const owner = 'JiangZhiliang-ai';
  const github = 'https://github.com/'+owner;
  const featured = [
    {title:'FOLD 流动衣橱', scene:'fold', repo:'fold-wardrobe', category:'互动穿搭与购物', platform:'网页版',
      summary:'一件酒红开衫，搭出三种穿法。从通勤换到看展，两套只差 729 元，为什么还要花 1,198 元？选「午后看展」，看看还缺哪两件。',
      shots:[['wardrobe/hero-light-still.webp','FOLD 环形秀场里的六套穿搭']],
      coverUrl:'https://jiangzhiliang-ai.github.io/fold-wardrobe/', coverAction:'走进秀场',
      url:'https://jiangzhiliang-ai.github.io/fold-wardrobe/wear/', action:'算算还要添多少'},
    {title:'Dawn', scene:'dawn', repo:'dawn', category:'AI 创作工作台', platform:'Mac · Apple 芯片', version:'v1.0.0',
      summary:'几篇报道都在说同一件事，消息最早从哪来？在 Dawn 里对照原文，写成标明出处的长文，再把要点拆成一组小红书卡片。',
      shots:[['dawn/article.png','Dawn 长文编辑界面'],['dawn/card.png','同一篇文章生成的小红书卡片示例']], action:'看创作过程'},
    {title:'LayerLab', scene:'layerlab', repo:'LayerLab', category:'本地 AI 拆图工具', version:'v0.1.4',
      summary:'把木柜上的金猫移到海边，书还留在原处。LayerLab 在本机拆分照片，能批量提取透明 PNG，也能导出分层 PSD，单独调整摆件、投影和背景。',
      shots:[['layerlab/room-study.png','原图，金猫摆件放在木柜上'],['layerlab/final.png','合成图，金猫和投影移到海边']],
      url:'https://jiangzhiliang-ai.github.io/LayerLab/', action:'拖动金猫试试'},
    {title:'PlaySpell 游诀', scene:'playspell', repo:'PlaySpell', category:'AI 游戏创作工具', platform:'Mac', version:'v0.2.0',
      summary:'用一句话描述游戏，AI 生成能直接试玩的版本。断桥跳不过去？告诉游诀「桥别改，让我在空中冲刺一次」，改完就能接着玩。',
      shots:[['playspell/sky-gate.webp','逐光之跃，星门前的最后一跳']], action:'看 53 秒实机演示'},
    {title:'AgentNotch', scene:'desk', repo:'AgentNotch', category:'AI 多任务工作台', platform:'Mac', version:'v1.0.0',
      summary:'鼠标移到 Mac 刘海，小窗自动显示各平台的剩余额度和最近的任务消息。单击刘海展开工作台，查看额度重置时间、找回截图或复制常用指令。',
      shots:[['agentnotch/notch-inbox.png','鼠标悬停时的额度和消息小窗，右下角可打开主面板']], action:'试试悬停和点击'},
    {title:'商品图 Agent', scene:'camera', repo:'product-image-agent', category:'AI 电商商品图生成工具', platform:'Dify',
      summary:'上传商品照，选好场景、画幅和数量，批量生成场景图，自动去重后预览、下载。看看这台相机从白底换到咖啡馆后，机身细节有没有变。',
      shots:[['../assets/gallery/camera-original.jpg','白底原图'],['../assets/gallery/camera-scene.png','咖啡馆场景生成图']], action:'拖动对比原图与成图'},
  ];

  const login = owner.toLowerCase();
  const excluded = new Set([login,login+'.github.io','.github']);
  const key = 'jzl-public-projects-v2';
  const interval = 10 * 60 * 1000;
  const validName = name => typeof name === 'string' && /^[\w.-]{1,100}$/.test(name) &&
    name!=='.' && name!=='..' && !excluded.has(name.toLowerCase());
  const validTag = tag => typeof tag==='string' && /^[\w.+-]{1,18}$/.test(tag);
  function visible(r){
    return validName(r.name) && r.owner?.login?.toLowerCase()===login &&
      r.visibility==='public' && !r.private && !r.fork && !r.archived && !r.disabled &&
      r.size>0 && !r.topics?.includes('profile-hide');
  }
  function build(rows,tags){
    const names = new Set(), extra = [];
    for(const row of rows){
      if(!validName(row?.name)) continue;
      const name = row.name, id = name.toLowerCase();
      if(names.has(id)) continue;
      names.add(id);
      if(featured.some(d=>d.repo.toLowerCase()===id)) continue;
      extra.push(repoPreview.describe(row));
    }
    const examples = featured.filter(d=>names.has(d.repo.toLowerCase())).map(d=>
      validTag(tags?.[d.repo]) ? {...d,version:tags[d.repo]} : d);
    return [...extra,...examples];
  }
  function read(){
    try{
      const data=JSON.parse(localStorage.getItem(key));
      const age=Date.now()-data?.time;
      if(age>=0 && age<86400000 && Array.isArray(data.rows)) return data;
    }catch{} // 隐私模式下也能直接打开内置演示。
  }
  async function api(path){
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),8000);
    try{
      const res=await fetch('https://api.github.com/'+path,{
        credentials:'omit',cache:'no-cache',referrerPolicy:'no-referrer',signal:controller.signal
      });
      if(!res.ok) throw new Error('GitHub HTTP '+res.status);
      return await res.json();
    }finally{clearTimeout(timeout)}
  }
  async function repositories(){
    const rows=[];
    for(let page=1;;page++){
      const batch=await api('users/'+owner+'/repos?type=owner&sort=created&direction=desc&per_page=100&page='+page);
      if(!Array.isArray(batch) || (page===1 && !batch.length) ||
         batch.some(r=>!r?.name || r.owner?.login?.toLowerCase()!==login || !r.visibility))
        throw new Error('Invalid GitHub list');
      for(const r of batch){
        if(visible(r)) rows.push({name:r.name,description:r.description,language:r.language,homepage:r.homepage,
          branch:r.default_branch,pushed:r.pushed_at});
      }
      if(batch.length<100) return rows;
    }
  }

  // 已有图集优先。只为新增或有新提交的普通仓库取 README，失败时保留先前预览。
  async function enrich(rows){
    const pending=rows.filter(row=>!featured.some(d=>d.repo.toLowerCase()===row.name.toLowerCase()) &&
      (!row.intro || row.intro.pushed!==row.pushed || Date.now()-row.intro.time>=86400000));
    for(let i=0;i<pending.length;i+=4){
      await Promise.all(pending.slice(i,i+4).map(async row=>{
        try{
          const info=await repoPreview.load(row);
          if(info) row.intro={...info,pushed:row.pushed,time:Date.now()};
        }catch{} // 单个 README 暂时不可用时不影响其余项目。
      }));
      publish({...snapshot,rows});
    }
  }

  let snapshot=read();
  let current=snapshot ? build(snapshot.rows,snapshot.tags) : featured;
  let busy=false, nextCheck=0, timer;
  function publish(data){
    snapshot=data;
    try{localStorage.setItem(key,JSON.stringify(data))}catch{}
    const next=build(data.rows,data.tags);
    if(JSON.stringify(next)===JSON.stringify(current)) return;
    current=next;
    window.dispatchEvent(new Event('projectschange'));
  }
  async function refresh(){
    if(busy || document.hidden || Date.now()<nextCheck) return;
    busy=true;
    clearTimeout(timer);
    nextCheck=Date.now()+interval;
    try{
      const rows=await repositories();
      const previous=new Map(snapshot?.rows.map(r=>[r.name,r.intro]));
      for(const row of rows) row.intro=previous.get(row.name);
      const tags={...snapshot?.tags};
      publish({time:Date.now(),rows,tags,checked:snapshot?.checked});
      await enrich(rows);
      // 正式版独立查询，不阻塞新项目上架。只有已标注版本的演示需要查询。
      if(Date.now()-(snapshot.checked||0)<3600000) return;
      const versions=current.filter(d=>d.version);
      await Promise.all(versions.map(async d=>{
        try{
          const release=await api('repos/'+owner+'/'+d.repo+'/releases/latest');
          if(!release.draft && !release.prerelease && validTag(release.tag_name)) tags[d.repo]=release.tag_name;
        }catch{} // 单个版本查询失败时保留原标签。
      }));
      publish({...snapshot,tags,checked:Date.now()});
    }catch(error){
      if(!/HTTP (403|429)/.test(error.message)) nextCheck=Date.now()+60000;
      console.warn('暂时无法读取公开项目，保留已加载的目录。',error);
    }finally{
      busy=false;
      timer=setTimeout(refresh,Math.max(0,nextCheck-Date.now()));
    }
  }
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',refresh);
  window.addEventListener('online',refresh);
  refresh();
  return {github,featured,fillCover:repoPreview.fillCover,get current(){return current}};
})();
