// 列表只负责分组。展厅、目录、手记与详情共用下面的内容。
const projects = {
  fold: {
    name:'FOLD', type:'服饰搭配', cover:'fold', scenes:['fold','rail'],
    url:'https://github.com/JiangZhiliang-ai/fold-wardrobe',
    title:'先看一件衣服，还是先看一身搭配？',
    text:[
      '走进服装店，有人被橱窗里的一整套吸引，也有人只想找一件衬衫。到了线上，这两种逛法往往被迫从同一个商品列表开始。',
      'FOLD 留了两个入口。看秀场时，视线落在整身比例上，转过去还能看衣服背面的轮廓。拨动衣架时，视线先落在一件衣服上，把它往下一拉，就能看到穿上它的样子。',
      '这件事最容易做错的地方在“返回”。如果每次看完搭配，衣架都回到第一件，用户就得重新找一遍。把衣服挂回原位，刚才逛到的地方还在，才值得多看几件。'
    ]
  },
  camera: {
    name:'商品图 Agent', type:'AI 图像应用', cover:'camera', scenes:['camera'],
    title:'照片好看了，还是同一台相机吗？',
    text:[
      '一张白底商品照，换到咖啡馆的窗边。桌面上多了一杯咖啡，手握相机的姿势也很自然。如果只看气氛，我会把它留下来。',
      '把两张图摆到一起，盯着镜头上方看。生成图在机身上加了一行原图里没有的字。桌上的杯子能换，商品上的标识却不能随意变。',
      '所以我更愿意把结果分开用。拿它讨论光线、构图和使用场景很方便。要放到详情页，先把标识、按键位置和配件逐项对回原图。对不上，就停在参考图这一步。'
    ],
    url:'https://github.com/JiangZhiliang-ai/product-image-agent'
  },
  gallery: {
    name:'星轨手办馆', type:'角色互动', cover:'tide', scenes:['tide','keys'],
    title:'手办看到你的手指，会怎么回应？',
    text:[
      '转一圈，看清侧脸和衣摆，接下来呢？如果只能继续旋转，摆在展台上的不同角色，玩起来其实都一样。',
      '汐夏身边有一尾鱼。手指在水里移动，鱼跟着游。把鱼引到她的鼻尖附近，注意看她的表情。绯夜的入口则是一段琴键，按下哪一个，听到的音就不同。',
      '这里最重要的细节，是让人看得出刚才的变化和自己的动作有关。鱼要跟手，也要有一点游动的惯性。如果它自己把所有动作都演完，访客就只能在旁边看了。'
    ]
  },
  order: {
    name:'拾单', type:'定制接单工具', cover:'order', scenes:['order'],
    title:'“大约八十个”，可以直接报价吗？',
    text:[
      '客户说“八十到一百个帆布袋，月底前要”。如果直接填上八十个，表单看起来很完整，双方却没有确认同一个数量。',
      '在拾单的示例规则里，八十个和一百个恰好跨过一个价格档。按标准款、原色、单面丝印算，八十个是每个二十元，一百个是每个十八元。猜错数量，连单价也跟着变了。',
      '所以有歧义的字段会留在“待确认”。客户把话说清楚，工具再按商品规则试算。商家还要核对交期和实际工艺，才给出最终承诺。'
    ]
  },
  desk: {
    name:'AgentNotch', type:'Mac AI 工作台', cover:'desk', scenes:['desk'],
    url:'https://github.com/JiangZhiliang-ai/AgentNotch',
    title:'两个 AI 都有消息，哪条值得打断你？',
    text:[
      '假设你正在写方案。Codex 整理完了发布清单，Claude 却停在下一步，等你确认。两条消息一起弹出来，你得停笔读完才知道哪条着急。要是全关了，等你写完才发现，Claude 也等了你半个小时。',
      '这两条消息的区别，在于你晚点看会发生什么。清单可以晚点读，确认却会影响下一步。在 AgentNotch 里，你可以给不同软件分别设置提醒。选「仅需处理时弹窗」后，普通完成消息留在收件箱。',
      '想知道任务进展，把鼠标移到 Mac 屏幕顶部的刘海，小窗就会显示最近的消息和剩余额度。扫一眼就够了，移开鼠标，小窗自动收起。',
      '要接着处理任务，就单击刘海，或者点小窗右下角的「打开主面板」。展开工作台后，可以查看额度何时重置，从剪贴历史找回截图，再从指令库复制常用的检查要求。'
    ]
  }
};
const scenes = [
  {id:'fold', name:'流动秀场', project:'fold', action:'拖动模特看不同角度', cover:'fold.webp'},
  {id:'tide', name:'潮汐来信', project:'gallery', action:'把小鱼引到汐夏的鼻尖', cover:'tide.jpg'},
  {id:'order', name:'一句话报价', project:'order', action:'改一改数量，看报价怎么变', cover:'bag.svg'},
  {id:'camera', name:'给相机换景', project:'camera', action:'拖动分界线，找出机身的变化', cover:'camera-scene.png'},
  {id:'desk', name:'AI 工作台', project:'desk', action:'悬停看额度，单击展开工作台'},
  {id:'keys', name:'黑键夜曲', project:'gallery', action:'轻触琴键，等猫咪接奏', cover:'keys.jpg'},
  {id:'rail', name:'会动的衣架', project:'fold', action:'拨动衣架，下拉看上身效果', cover:'rail.jpg'}
];
const profile = {github:'https://github.com/JiangZhiliang-ai', email:''};

// 旧展厅只为已有可体验内容的项目建立场景，手记独立维护。
for(const item of projectCatalog.featured){
  const id=item.scene;
  if(projects[id]) continue;
  projects[id]={name:item.title,type:item.category,scenes:[id],url:projectCatalog.github+'/'+item.repo};
  scenes.push({id,project:id,name:item.title,action:item.action,url:item.url,shots:item.shots});
}
