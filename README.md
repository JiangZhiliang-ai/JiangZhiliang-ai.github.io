# 志梁的个人网站

[志梁版](JZL-OS/index.html) · [跳过开机](JZL-OS/index.html#about) · [之前的展厅版](index.html)

线上地址：https://jiangzhiliang-ai.github.io/JZL-OS/#about

开机画面可以点击或按回车快进，提示出现后再按一次进入。产品、工具、手记支持滑动、滚轮和左右方向键。关闭作品后保留所在卡片。

## 目录结构

- `JZL-OS/` — 志梁版主页：介绍、决策图和联系渠道。公开留言会打开 GitHub Issue 编辑页，需自行提交。
  - `JZL-OS/portfolio.js` 管理卡片、封面、外链与决策图说明。
  - `JZL-OS/desktop.js` 管理启动、切页、照片、卡片和作品窗口。
  - 样式位于 `JZL-OS/layout.css` 和 `JZL-OS/base.css`。
- `content.js` — 手记正文和互动场景索引（志梁版与展厅版共用）。
- `scenes/`、`assets/` — 互动场景与共用素材，和 `JZL-OS/`、`content.js` 保持相对路径引用。
- `index.html` — 之前的展厅版。

## 设计参考与致谢

页面样式、图标与部分页面结构参考了 [HiWhaleW 的个人主页](https://hiwhalew.github.io/)（[源仓库](https://github.com/HiWhaleW/HiWhaleW.github.io)），仅作设计研究参考。参考站点的照片、经历、作品与联系方式均属于原作者本人，本仓库不包含其任何素材副本。参考仓库未附明确的复用许可，如原作者对引用部分有异议，可联系替换。