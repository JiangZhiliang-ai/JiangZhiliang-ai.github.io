// 本站原型、工具和手记。GitHub 项目由两个入口共用的 catalog.js 提供。
const github = projectCatalog.github;
const layerLab = projectCatalog.featured.find(d=>d.repo==='LayerLab');
const prototypes = [
    {title:'FOLD 流动衣橱', cover:'fold', scene:'fold', badge:'互动原型',
      lines:['从整套穿搭开始逛一家服装店。','选中模特，左右拖动看侧面与背面。','再换一套，比较版型和比例。'], action:'进入秀场'},
    {title:'星轨手办馆',cover:'tide',scene:'tide',badge:'角色互动',
      lines:['指尖划过水面，金鱼会跟着你游。','把它引到汐夏的鼻尖，','看看她会有什么反应。'],action:'体验潮汐来信'},
    {title:'拾单',cover:'order',scene:'order',badge:'示例规则试算',
      lines:['客户说想订八十到一百个帆布袋。','哪些信息已经明确，哪些还需要追问？','改动一句话，看看报价怎么变。'],action:'试算一笔订单'}
];
const decks = {
  product: [...projectCatalog.current,...prototypes],
  tool: [
    ...layerLab ? [{title:'LayerLab 批量拆图',meta:'LOCAL AI / PSD',url:layerLab.url+'#batch',
      lines:['两张照片里的摆件和花瓶，','一次提取，分别放到不同图层。','下载六层 PSD，试着重新摆放。'],action:'查看批量拆图实录'}] : [],
    {title:'AgentNotch 刘海提醒',meta:'MACOS / AI WORKSPACE',scene:'desk',
      lines:['鼠标移到刘海，查看额度和任务消息。','单击刘海，展开完整工作台。','还可以试试只让需要处理的消息弹出来。'],action:'打开交互演示'},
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
