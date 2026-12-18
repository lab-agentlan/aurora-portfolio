# Aurora

Aurora 是一个面向数字人 IP 与 AI 视觉设计师的单页作品集，使用 React、Vite 和 TypeScript 构建。

网站以旅行摄影为视觉档案，包含全屏影像首屏、三组灵感采样、可拖拽的三维影像球、沉浸式穹顶、图片灯箱、视觉吊牌生成器以及响应式移动端布局。

## 在线访问

GitHub Pages：<https://lab-agentlan.github.io/aurora-portfolio/>

## 本地运行

需要 Node.js 20 或更高版本。

```powershell
npm install
npm run dev
```

Windows 用户也可以双击 `启动Aurora.cmd`。

## 构建与检查

```powershell
npm run build
npm run verify:ui
```

GitHub Pages 使用独立的基础路径构建：

```powershell
npm run build:pages
```

## 素材说明

网站只使用 `public/assets` 中转换为英文路径的 WebP 图片和本地 MP4 短片。原始照片不会进入 Git 仓库。邮箱 `hello@aurora.digital` 为可替换的作品集演示地址。

## 技术

- React 19 + TypeScript
- Vite 6
- CSS 3D Transform、Canvas 与原生 Pointer Events
- GitHub Actions + GitHub Pages
