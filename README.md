# 志梁的个人网站

[志梁版](JZL-OS/index.html) · [跳过开机](JZL-OS/index.html#about) · [之前的展厅版](index.html)

线上地址：https://jiangzhiliang-ai.github.io/JZL-OS/#about

开机画面可以点击或按回车快进，提示出现后再按一次进入。产品、工具、手记支持滑动、滚轮和左右方向键。关闭作品后保留所在卡片。

## 作品目录

[产品页](https://jiangzhiliang-ai.github.io/JZL-OS/#product) 和 [展厅目录](https://jiangzhiliang-ai.github.io/#work) 共用 `catalog.js`。打开网站时，浏览器从 GitHub 读取公开仓库，页面保持可见期间每 10 分钟复查。已标注版本的演示每小时检查一次正式版。连接失败时优先使用 24 小时内的本机缓存，再回退到内置作品。

- 自动收录本人名下的公开非空仓库，排除主页、本站、`.github`、分叉、归档、已禁用及带 `profile-hide` 主题的仓库。
- 新项目可在默认分支的根目录添加 `README.md`。首行可写成 `# 产品名 · 用途`，首段用一句话说明能做什么。放一张相对路径引用的实机图，例如 `![创作界面](docs/preview.png)`，两个入口会优先展示它。项目有新提交时重新读取。
- 封面支持 Markdown 和 HTML 图片，选取本仓库或对应 GitHub Pages 中的 PNG、JPEG、WebP、GIF 或 AVIF。没有合适图片时使用项目字母封面。Website 指向项目专属 GitHub Pages 时同时展示项目主页。
- 专属封面和演示在 `catalog.js` 的 `featured` 中配置。工具、互动场景和手记按内容单独编排。移除已有演示时也要处理独立场景和相关手记。

## 目录结构

- `JZL-OS/` — 志梁版主页：介绍、决策图和联系渠道。公开留言会打开 GitHub Issue 编辑页，需自行提交。
  - `JZL-OS/portfolio.js` 管理本站原型、工具、手记入口与决策图说明。
  - `JZL-OS/desktop.js` 管理启动、切页、照片、卡片和作品窗口。
  - 样式位于 `JZL-OS/layout.css`、`JZL-OS/projects.css` 和 `JZL-OS/base.css`。
- `content.js` — 手记正文和互动场景索引（志梁版与展厅版共用）。
- `scenes/`、`assets/` — 互动场景与共用素材，和 `JZL-OS/`、`content.js` 保持相对路径引用。
- `index.html` — 之前的展厅版。

## 设计参考与致谢

页面样式、图标与部分页面结构参考了 [HiWhaleW 的个人主页](https://hiwhalew.github.io/)（[源仓库](https://github.com/HiWhaleW/HiWhaleW.github.io)），仅作设计研究参考。参考站点的照片、经历、作品与联系方式均属于原作者本人，本仓库不包含其任何素材副本。参考仓库未附明确的复用许可，如原作者对引用部分有异议，可联系替换。