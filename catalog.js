// 两个作品入口共用同一组演示。公开仓库即使还没有演示也能进入项目目录。
const projectCatalog = (() => {
  const owner = 'JiangZhiliang-ai';
  const github = 'https://github.com/'+owner;
  const featured = [
    {title:'LayerLab', scene:'layerlab', repo:'LayerLab', category:'本地 AI 拆图工具', version:'v0.1.1',
      summary:'把木柜上的金猫移到海边，书还留在原处。LayerLab 在本机拆分照片，能批量提取透明 PNG，也能导出分层 PSD，单独调整摆件、投影和背景。',
      shots:[['layerlab/room-study.png','原图，金猫摆件放在木柜上'],['layerlab/final.png','合成图，金猫和投影移到海边']],
      url:'https://jiangzhiliang-ai.github.io/LayerLab/', action:'拖动金猫试试'},
    {title:'PlaySpell 游诀', scene:'playspell', repo:'PlaySpell', category:'AI 游戏创作工具', platform:'Mac', version:'v0.1.0',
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
  const key = 'jzl-public-projects-v1';
  const interval = 10 * 60 * 1000;
  const validName = name => typeof name === 'string' && /^[\w.-]{1,100}$/.test(name) &&
    name!=='.' && name!=='..' && !excluded.has(name.toLowerCase());
  const validTag = tag => typeof tag==='string' && /^[\w.+-]{1,18}$/.test(tag);
  const clean = (value,limit) => typeof value==='string' ? value.trim().replace(/\s+/g,' ').slice(0,limit) : '';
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
      // 仅链接到该项目自己的 Pages，避免把通用作品集当作项目演示。
      const pages = 'https://'+login+'.github.io/'+name+'/';
      extra.push({repo:name,title:name,category:clean(row.language,24) || 'GitHub',
        summary:clean(row.description,350),url:row.homepage===pages ? pages : null});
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
        if(visible(r)) rows.push({name:r.name,description:r.description,language:r.language,homepage:r.homepage});
      }
      if(batch.length<100) return rows;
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
      const tags={...snapshot?.tags};
      publish({time:Date.now(),rows,tags,checked:snapshot?.checked});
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
  return {github,featured,get current(){return current}};
})();
