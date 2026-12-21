const STORAGE_KEY = 'shidan-mvp-v1';
const LABELS = { quantity: '定制数量', size: '袋型尺寸', color: '袋身颜色', craft: '印刷工艺', sides: '印刷面数', deadline: '期望交期' };
const STATUS = { review: '待商家确认', quoted: '待客户确认', confirmed: '待模拟付款', paid: '待制作', producing: '制作中', completed: '已完成' };
const OPTIONS = { size: { standard: '标准款 35 × 40 cm', large: '加大款 40 × 45 cm' }, color: { natural: '原色', white: '白色', black: '黑色' }, craft: { screen: '单色丝印', transfer: '彩色热转印' }, sides: { single: '单面', double: '双面' } };
const DEFAULT_RULES = { merchant: '布野定制', product: '日常帆布袋', material: '12 安加厚棉帆布', minQty: 30, maxQty: 2000, tier1: 18, tier2: 16, tier3: 14, screenFee: 2, transferFee: 5, doubleFee: 3, largeFee: 3, blackFee: 2, leadMin: 7, leadMax: 15, shipping: 0, note: '报价含印刷、含税及中国大陆普通快递；偏远地区运费、特殊图案需商家另行确认。' };
const money = n => Number(n || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function addDays(date, n) { const d = new Date(`${date}T12:00:00`); d.setDate(d.getDate()+n); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function validDate(value) { return /^\d{4}-\d{2}-\d{2}$/.test(value || '') && !Number.isNaN(new Date(`${value}T12:00:00`).getTime()) && addDays(value, 0) === value; }
function daysBetween(a,b) { return Math.round((new Date(`${b}T12:00:00`) - new Date(`${a}T12:00:00`)) / 86400000); }
function sampleText(base = today()) { return `你好，我们想定制 80 个帆布袋，用于公司线下活动。要标准款 35×40cm、原色、单面单色丝印，印公司 logo，参考图见附件。希望 ${addDays(base,12)} 收到，麻烦确认能否制作，以及最终价格和交期。`; }
function cnNumber(s) { const chars = { 零:0, 一:1, 二:2, 两:2, 三:3, 四:4, 五:5, 六:6, 七:7, 八:8, 九:9 }; let total=0, n=0; for (const c of s) { if (c in chars) n=chars[c]; else if(c==='十') {total+=(n||1)*10;n=0;} else if(c==='百'){total+=(n||1)*100;n=0;} else if(c==='千'){total+=(n||1)*1000;n=0;} } return total+n; }
function extractRequirements(input, rules=DEFAULT_RULES, base=today()) {
  const text = String(input).trim();
  const fields = {};
  const set = (key, values, evidence='', reason='') => { const unique=[...new Set(values.filter(v=>v!==null&&v!==undefined))]; fields[key]={ value:unique.length===1?unique[0]:null, status:reason || unique.length>1?'ambiguous':unique.length?'known':'missing', evidence, reason: reason || (unique.length>1?'存在多个不同说法，请确认一个最终值。':unique.length?'':'需求中还没有明确说明。') }; };
  const quantities=[...text.matchAll(/(\d+)\s*(?:个|只|件|条|pcs)/gi)].map(m=>Number(m[1]));
  for (const m of text.matchAll(/([一二两三四五六七八九十百千]+)\s*(?:个|只|件)/g)) quantities.push(cnNumber(m[1]));
  const range=text.match(/(\d+)\s*(?:[-~～到至]|或者?|至于)\s*(\d+)\s*(?:个|只|件)/);
  if(range) quantities.push(Number(range[1]),Number(range[2]));
  set('quantity',quantities, quantities.length?quantities.join(' / ')+' 个':'', range?'数量是范围，需确定实际下单数量。':/(?:约|大概|大约|至少|最多)\s*\d+\s*(?:个|只|件)|\d+\s*(?:个|只|件)\s*(?:左右|上下)/.test(text)?'数量包含估计或上下限，请确定实际下单数量。':'');
  const sizes=[]; if(/标准款|标准尺寸|35\s*[x×*＊]\s*40/i.test(text))sizes.push('standard'); if(/加大款|大号|40\s*[x×*＊]\s*45/i.test(text))sizes.push('large');
  const dim=text.match(/(\d+(?:\.\d+)?)\s*[x×*＊]\s*(\d+(?:\.\d+)?)/i);
  set('size',sizes, dim?dim[0]:sizes.map(x=>OPTIONS.size[x]).join(' / '), dim&&!['35x40','40x45'].includes(dim[1]+'x'+dim[2])?'该尺寸不在当前商品规则中，需确认可选尺寸。':'');
  const positive=text.replace(/(?:不要|不选|不做|不是)(?:黑色|白色|原色|双面|单面|丝印|热转印)/g,'').replace(/(?:黑色|白色|原色|双面|单面)(?:不要|不做|不选)/g,'');
  const colors=[]; if(/原色|本色|米白/.test(positive))colors.push('natural'); if(/(?<!米)白色/.test(positive))colors.push('white'); if(/黑色/.test(positive))colors.push('black'); set('color',colors,colors.map(x=>OPTIONS.color[x]).join(' / '));
  const crafts=[]; if(/丝印|丝网印/.test(positive))crafts.push('screen'); if(/热转印|全彩|彩印/.test(positive))crafts.push('transfer'); set('craft',crafts,crafts.map(x=>OPTIONS.craft[x]).join(' / '));
  const sides=[]; if(/单面|一面/.test(positive))sides.push('single'); if(/双面|两面|二面/.test(positive))sides.push('double'); set('sides',sides,sides.map(x=>OPTIONS.sides[x]).join(' / '));
  const dates=[]; const matches=[...text.matchAll(/(20\d{2})[年\-/](\d{1,2})[月\-/](\d{1,2})(?:日|号)?/g)];
  for(const m of matches) dates.push(`${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`);
  if(!matches.length) for(const m of text.matchAll(/(\d{1,2})月(\d{1,2})(?:日|号)?/g))dates.push(`${base.slice(0,4)}-${m[1].padStart(2,'0')}-${m[2].padStart(2,'0')}`);
  const week=text.match(/(下周|本周|这周|下星期|本星期)([一二三四五六日天])/);
  if(week) { const day=new Date(`${base}T12:00:00`).getDay()||7; const wd='一二三四五六日'.indexOf(week[2]==='天'?'日':week[2])+1; dates.push(addDays(base,wd-day+(/下/.test(week[1])?7:0))); }
  if(/后天/.test(text))dates.push(addDays(base,2)); else if(/明天/.test(text))dates.push(addDays(base,1)); else if(/今天/.test(text))dates.push(base);
  const after=text.match(/(\d+)天后/); if(after)dates.push(addDays(base,Number(after[1])));
  let dateReason=''; if(dates.some(d=>!validDate(d))) dateReason='日期无效，请重新选择。'; else if(/尽快|左右|大概|月底|不确定|待定/.test(text)&&!dates.length)dateReason='交期还不明确，请选择具体日期。'; else if(dates.length&&/(?:周[一二三四五六日天]|\d[日号]?)左右/.test(text))dateReason='交期包含“左右”，需确认具体日期。';
  set('deadline',dates,dates.join(' / '),dateReason);
  const issues=[];
  if(fields.quantity.value!==null&&(fields.quantity.value<rules.minQty||fields.quantity.value>rules.maxQty))issues.push(`数量超出可接范围 ${rules.minQty}–${rules.maxQty} 个，请商家核实。`);
  if(fields.deadline.value&&fields.deadline.value<base)issues.push('期望交期已过去，需要重新确认。');
  else if(fields.deadline.value&&daysBetween(base,fields.deadline.value)<rules.leadMin)issues.push(`期望交期少于常规 ${rules.leadMin} 天，须商家确认，系统不会承诺加急。`);
  return { fields, issues, source:text, parser:'deterministic-v1', parsedAt:new Date().toISOString() };
}
function specsFrom(analysis) { return Object.fromEntries(Object.entries(analysis.fields).map(([k,v])=>[k,v.status==='known'?v.value:''])); }
function validateSpecs(specs, rules=DEFAULT_RULES, base=today()) {
  const errors={}; const q=Number(specs.quantity);
  if(!Number.isInteger(q)||q<rules.minQty||q>rules.maxQty)errors.quantity=`请填写 ${rules.minQty}–${rules.maxQty} 之间的整数。`;
  for(const key of ['size','color','craft','sides']) if(!Object.hasOwn(OPTIONS[key],specs[key]))errors[key]=`请选择${LABELS[key]}。`;
  if(!validDate(specs.deadline))errors.deadline='请选择有效日期。'; else if(specs.deadline<base)errors.deadline='交期不能早于今天。';
  return errors;
}
function estimate(specs, rules=DEFAULT_RULES) {
  const q=Number(specs.quantity); if(!q||!['size','color','craft','sides'].every(k=>Object.hasOwn(OPTIONS[k],specs[k])))return null;
  const unitBase=q>=300?rules.tier3:q>=100?rules.tier2:rules.tier1;
  const lines=[{label:`帆布袋（${q>=300?'300 个起':q>=100?'100–299 个':`${rules.minQty}–99 个`}）`,unit:unitBase},{label:OPTIONS.craft[specs.craft],unit:specs.craft==='screen'?rules.screenFee:rules.transferFee}];
  if(specs.sides==='double')lines.push({label:'双面印刷',unit:rules.doubleFee});
  if(specs.size==='large')lines.push({label:'加大袋型',unit:rules.largeFee});
  if(specs.color==='black')lines.push({label:'黑色袋身',unit:rules.blackFee});
  const unit=Math.round(lines.reduce((s,l)=>s+Number(l.unit),0)*100)/100;
  return { quantity:q, unit, lines, shipping:Number(rules.shipping), total:Math.round((unit*q+Number(rules.shipping))*100)/100 };
}
