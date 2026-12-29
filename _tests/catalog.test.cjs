const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = ['repo-preview.js','catalog.js'].map(file=>
  require('node:fs').readFileSync(require.resolve('../'+file),'utf8')).join('\n');

const owner = 'JiangZhiliang-ai';
function repo(name, overrides={}){
  return {name,owner:{login:owner},visibility:'public',size:1,topics:[],...overrides};
}

// 用独立浏览器环境复现首次访问、刷新、后台标签页和同源缓存。
async function load(pages, storage=new Map(), markdown=()=>null){
  const events = new EventTarget();
  const document = new EventTarget();
  document.hidden=true;
  let now=Date.now(), tick, calls=0;
  const context=vm.createContext({
    document,window:events,Event,URL,AbortController,console:{warn(){}},
    Date:{now:()=>now},setTimeout:fn=>{tick=fn},clearTimeout(){},
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
    fetch:async (url,opts)=>{
      assert.equal(opts.credentials,'omit');
      calls++;
      const path=new URL(url);
      if(path.hostname==='raw.githubusercontent.com'){
        const text=markdown(path);
        return text===null ? {status:404} : {ok:true,text:async()=>text};
      }
      const response=path.pathname.includes('/releases/') ?
        {tag_name:'v2.0.0'} : pages[Number(path.searchParams.get('page'))-1];
      return {ok:!!response,status:403,json:async()=>response};
    }
  });
  const api=vm.runInContext(source+'\nprojectCatalog',context);
  assert.equal(calls,0);
  document.hidden=false;
  document.dispatchEvent(new Event('visibilitychange'));
  await new Promise(resolve=>setImmediate(resolve));
  return {
    names:()=>Array.from(api.current,d=>d.repo),api,
    advance:async()=>{now+=600000;await tick()}
  };
}

test('新增项目和分页不会挤掉精选项目，重复、隐藏和分叉仓库不收录',async()=>{
  const batch=[repo('LayerLab'),repo('new'),repo('NEW'),repo('fork',{fork:true}),
    repo('skip',{topics:['profile-hide']}),repo('hidden',{visibility:'private'}),
    repo('old',{archived:true}),repo('none',{disabled:true}),repo(owner),
    repo(owner+'.github.io'),repo('.github'),repo('bad/name')];
  while(batch.length<100) batch.push(repo('empty',{size:0}));
  const pages=[batch,[repo('second',{homepage:'javascript:alert(1)'})]];
  const site=await load(pages);
  assert.deepEqual(site.names(),['new','second','LayerLab']);
  assert.equal(site.api.current[1].url,null);
  assert.equal(site.api.current[2].version,'v2.0.0');
  pages[0]=[repo('latest'),repo('LayerLab')];
  await site.advance();
  assert.deepEqual(site.names(),['latest','LayerLab']);
});

test('限流、空响应、分页中断不覆盖完整缓存，首次离线显示内置演示',async()=>{
  const storage=new Map();
  const initial=await load([],storage);
  assert.ok(initial.names().includes('LayerLab'));
  await load([[repo('saved')]],storage);
  for(const pages of [[],[[]],[Array(100).fill(repo('partial'))]]){
    assert.deepEqual((await load(pages,storage)).names(),['saved']);
  }
});

test('从新仓库的首段和实机图生成展示，过滤徽章、外链、注释和代码示例',async()=>{
  const pages=[[repo('Studio',{default_branch:'main',pushed_at:'a'})]];
  let reads=0;
  const site=await load(pages,new Map(),()=>{
    reads++;
    return [
      '# 小画室 · 图片编辑',
      '选中照片里的物件，拖到另一张照片里。 An image editor.',
      '![徽章](badge.png)',
      '![无关图片](https://example.org/demo.png)',
      '![跨仓库](https://raw.githubusercontent.com/JiangZhiliang-ai/other/main/demo.png)',
      '<!-- ![旧稿](old.png) -->',
      '```\n![样例](example.png)\n```',
      '<img src="docs/preview'+reads+'.webp" alt="实机图">',
      '![编辑过程](docs/how.gif)'
    ].join('\n\n');
  });
  const latest=()=>site.api.current[0];
  assert.equal(latest().title,'小画室');
  assert.equal(latest().category,'图片编辑');
  assert.equal(latest().summary,'选中照片里的物件，拖到另一张照片里。');
  assert.deepEqual(Array.from(latest().images),['preview1.webp','how.gif'].map(f=>
    'https://raw.githubusercontent.com/JiangZhiliang-ai/Studio/main/docs/'+f));
  await site.advance();
  assert.equal(reads,1);
  pages[0][0].pushed_at='b';
  await site.advance();
  assert.match(latest().images[0],/preview2\.webp$/);
});

test('缺少 README 时保留仓库的中文介绍，精选项目不重复也不多读 README',async()=>{
  let reads=0;
  const site=await load([[repo('fold-wardrobe'),repo('dawn'),repo('Dawn'),
    repo('small-tool',{description:'小工具 · 输入一句话，生成一幅画。 A drawing tool.'})]],new Map(),()=>{reads++;return null});
  assert.equal(reads,1);
  assert.deepEqual(site.names(),['small-tool','fold-wardrobe','dawn']);
  assert.equal(site.api.current[0].title,'小工具');
  assert.equal(site.api.current[0].summary,'输入一句话，生成一幅画。');
  assert.ok(site.api.current.slice(1).every(p=>p.shots.length));
});
