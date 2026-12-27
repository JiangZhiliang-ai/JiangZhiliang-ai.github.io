const $ = selector => document.querySelector(selector);
const desktop = $('.desktop');
const island = $('#island');
const notch = $('#notch');
const panel = $('#panel');
const openPanel = $('#open-panel');
const views = [
  ['首页', 'home', '顶部显示各平台的额度、余额和重置时间。下方是待办、剪贴和常用指令。'],
  ['待办', 'todo', '按项目整理待办，临近截止时间时直接看倒计时。'],
  ['剪贴', 'clip', '刚复制的截图被新文字顶掉了？按来源和时间找回来。'],
  ['笔记', 'notes', '把截图贴进笔记，在旁边写下要改的地方。'],
  ['指令', 'commands', '把提示词按用途分类，下次搜到标题就能复制全文。'],
  ['录音', 'recordings', '录音保存在本机，需要文字时再开启在线转写。'],
  ['设置', 'settings', '每个应用都能单独选择提醒方式。']
];
let enterTimer, leaveTimer;
function setState(state) {
  clearTimeout(enterTimer);
  clearTimeout(leaveTimer);
  const peek = state === 'peek', open = state === 'open';
  desktop.dataset.state = state;
  $('.invitation').hidden = state !== 'idle';
  $('.next').hidden = $('#inbox').hidden = !peek;
  island.hidden = open;
  panel.hidden = $('#controls').hidden = !open;
  $('#restart').hidden = !peek;
  notch.setAttribute('aria-label', peek ? '单击刘海展开工作台' : '刘海，预览额度与消息');
  notch.setAttribute('aria-expanded', String(peek));
  if (open) showView(0);
  else $('#caption').textContent = '';
}
function reset(event) {
  setState('idle');
  if (event?.detail === 0 || event?.key === 'Escape') notch.focus({preventScroll:true});
}

// The physical notch stays in place as the preview drops down around it.
notch.addEventListener('pointerenter', e => {
  if (e.pointerType !== 'mouse' || desktop.dataset.state !== 'idle') return;
  enterTimer = setTimeout(() => setState('peek'), 180);
});
notch.addEventListener('pointerleave', () => clearTimeout(enterTimer));
island.addEventListener('pointerenter', () => clearTimeout(leaveTimer));
island.addEventListener('pointerleave', e => {
  if (e.pointerType !== 'mouse' || desktop.dataset.state !== 'peek') return;
  leaveTimer = setTimeout(() => {
    if (desktop.dataset.state === 'peek') reset();
  }, 260);
});
function expand(event) {
  setState('open');
  if (desktop.getBoundingClientRect().top < 0) window.scrollTo(0, desktop.offsetTop);
  if (event.detail === 0) $('nav button').focus({preventScroll:true});
}
notch.onclick = e => desktop.dataset.state === 'idle' ? setState('peek') : expand(e);
openPanel.onclick = expand;
$('#restart').onclick = $('#reset').onclick = $('#close').onclick = reset;
desktop.onclick = e => {
  if (!panel.contains(e.target) && !island.contains(e.target)) reset();
};
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || $('dialog').open || desktop.dataset.state === 'idle') return;
  e.preventDefault();
  reset(e);
});

function showView(index) {
  const [title, file, text] = views[index];
  document.querySelectorAll('nav button').forEach((btn,i) => btn.setAttribute('aria-pressed', String(i === index)));
  $('#shot').src = 'agentnotch/' + file + '.png';
  $('#shot').alt = 'AgentNotch · ' + title;
  $('#caption').textContent = text;
}
views.forEach(([title, file], i) => {
  const button = document.createElement('button');
  button.textContent = title;
  button.onclick = () => showView(i);
  $('nav').append(button);
  // The seven public screenshots share the same 1060-point title bar.
  if (file === 'settings') $('#settings').onclick = button.onclick;
  else {
    const tab = document.createElement('button');
    tab.setAttribute('aria-label', title);
    tab.style.left = (12 + 50 * i) / 1060 * 100 + '%';
    tab.onclick = button.onclick;
    $('.panel-tabs').append(tab);
  }
});
$('#zoom').onclick = () => {
  $('#zoom-title').textContent = $('#shot').alt;
  $('.detail img').src = $('#shot').src;
  $('.detail img').alt = $('#shot').alt;
  $('dialog').showModal();
  $('.detail').scrollTo(0,0);
};
const modes = document.querySelectorAll('.modes button');
modes.forEach((button, i) => button.onclick = () => {
  modes.forEach((item,j) => item.setAttribute('aria-pressed', String(i === j)));
  $('#done').hidden = Boolean(i);
  $('#status').textContent = i ? '只弹出 Claude 的确认请求' : '两条消息都会弹出';
});
