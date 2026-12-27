// 展示顺序、封面、链接和简介。scene 指向个人网站目录里的本地体验。
const github = 'https://github.com/JiangZhiliang-ai';
const decks = {
  product: [
    {title:'PlaySpell 游诀', scene:'playspell', repo:'PlaySpell', category:'AI 游戏创作工具', version:'Mac · v0.1.0',
      summary:'用一句话描述游戏，AI 生成能直接试玩的版本。断桥跳不过去？告诉游诀「桥别改，让我在空中冲刺一次」，改完就能接着玩。',
      shots:[['playspell/sky-gate.webp','逐光之跃，星门前的最后一跳']], action:'看 53 秒实机演示'},
    {title:'AgentNotch', scene:'desk', repo:'AgentNotch', category:'AI 多任务工作台', version:'Mac · v1.0.0',
      summary:'多个 AI 同时跑，可以让 Mac 刘海只在任务失败或等你确认时弹窗。展开工作台，看各平台剩余额度、找回截图或复制常用指令。',
      shots:[['agentnotch/notch-confirm.png','Claude 等待确认'],['agentnotch/notch-done.png','Codex 已完成']], action:'体验刘海提醒'},
    {title:'商品图 Agent', scene:'camera', repo:'product-image-agent', category:'AI 电商商品图生成工具', version:'Dify',
      summary:'上传商品照，选好场景、画幅和数量，批量生成场景图，自动去重后预览、下载。看看这台相机从白底换到咖啡馆后，机身细节有没有变。',
      shots:[['../assets/gallery/camera-original.jpg','白底原图'],['../assets/gallery/camera-scene.png','咖啡馆场景生成图']], action:'拖动对比原图与成图'},
    {title:'FOLD 流动衣橱', cover:'fold', scene:'fold', badge:'互动原型',
      lines:['从整套穿搭开始逛一家服装店。','选中模特，左右拖动看侧面与背面。','再换一套，比较版型和比例。'], action:'进入秀场'},
    {title:'星轨手办馆',cover:'tide',scene:'tide',badge:'角色互动',
      lines:['指尖划过水面，金鱼会跟着你游。','把它引到汐夏的鼻尖，','看看她会有什么反应。'],action:'体验潮汐来信'},
    {title:'拾单',cover:'order',scene:'order',badge:'示例规则试算',
      lines:['客户说想订八十到一百个帆布袋。','哪些信息已经明确，哪些还需要追问？','改动一句话，看看报价怎么变。'],action:'试算一笔订单'}
  ],
  tool: [
    {title:'AgentNotch 刘海提醒',meta:'MACOS / AI WORKSPACE',scene:'desk',
      lines:['你在写方案，两个 AI 先后发来消息。','一个已经做完，一个在等你确认。','试试只让需要你处理的消息弹出来。'],action:'打开交互演示'},
    {title:'商品图核对清单',meta:'IMAGE / CHECKLIST',url:github+'/JiangZhiliang-ai/blob/main/camera-check.md',
      lines:['换了背景，商品也可能悄悄变样。','从一台相机开始，','对照检查标识、按键和配件，','再判断图片能用在哪里。'],action:'查看 GitHub 清单'},
    {title:'product-image-agent',meta:'JAVASCRIPT / DIFY',url:github+'/product-image-agent',
      lines:['把商品照送入 Dify Chatflow，','对生成图片去重，预览并下载。','仓库内附本地运行说明。'],action:'打开 GitHub 仓库'}
  ],
  notes: [
    {id:'desk',cover:'desk',title:'两个 AI 都有消息，哪条值得打断你？'},
    {id:'camera',cover:'coffee',title:'给相机换了一个场景，还是同一台相机吗？'},
    {id:'fold',cover:'coat',title:'先看一件衣服，还是先看一身搭配？'},
    {id:'order',cover:'bag',title:'“大约八十个”，可以直接报价吗？'},
    {id:'gallery',cover:'fish',title:'手办看到你的手指，会怎么回应？'}
  ]
};
const cases = [
  ['生成图里多了一行字。','把商品标识单独拿出来，和原图逐项核对。'],
  ['一件衣服挂在眼前，','下拉就能看上身效果，挂回去还能接着逛。'],
  ['八十个和一百个帆布袋的单价不同。','先确认数量，再按商家的规则报价。']
];
