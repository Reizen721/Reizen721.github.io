# REIZEN // 721 — Hexo 黑白高定个人博客

基于 **Hexo 8 + Butterfly 5.7.3** 深度定制的黑白双模态（玄黑 Noir / 素白 Alabaster）个人技术博客，部署于 [https://reizen721.github.io](https://reizen721.github.io)。

## 分支结构

- `main`：GitHub Pages 静态发布分支（由 `public/` 构建产物构成）。
- `hexo-source`：Hexo 完整博客源码分支（包含配置文件、Markdown 文章、黑白定制样式与动效引擎）。

## 常用命令

```bash
# 安装依赖
npm install

# 新建文章
npx hexo new "你的文章标题"

# 本地预览（http://localhost:4000）
npm run server

# 清理并重新构建静态站点
npm run clean && npm run build

# 一键部署到 Reizen721.github.io 的 main 分支
npm run deploy
```

## 定制结构说明

- `_config.yml`：Hexo 站点主配置（站名、URL、本地搜索、Git 部署目标）。
- `_config.butterfly.yml`：Butterfly 主题黑白调性配置、导航菜单、侧边栏与动效注入。
- `source/_posts/kaggle-learning-notes.md`：保留并完整迁移的 Kaggle 4 大入门竞赛学习记录。
- `source/css/monochrome-luxe.css`：玄黑 / 素白双模态设计系统、卡片光影、表格排版与滚动进度条样式。
- `source/js/monochrome-motion.js`：开场双幕动画、流动银丝波浪与星轨粒子画布、3D 卡片倾角、磁吸光标与一键动效开关。
