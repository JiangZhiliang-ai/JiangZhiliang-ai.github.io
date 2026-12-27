const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(require.resolve('../catalog.js'),'utf8');

const owner = 'JiangZhiliang-ai';
function repo(name, overrides={}){
  return {name,owner:{login:owner},visibility:'public',size:1,topics:[],...overrides};
}

// 用独立浏览器环境复现首次访问、刷新、后台标签页和同源缓存。
async function load(pages, storage=new Map()){
  const events = new EventTarget();
  const document = new EventTarget();
  document.hidden=true;
  let now=Date.now(), tick, calls=0;
  const context=vm.createContext({
    document,window:events,Event,AbortController,console:{warn(){}},
    Date:{now:()=>now},setTimeout:fn=>{tick=fn},clearTimeout(){},
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
    fetch:async (url,opts)=>{
      assert.equal(opts.credentials,'omit');
      calls++;
      const path=new URL(url);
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
