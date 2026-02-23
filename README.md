# Tina Nova Defense (Tina新星防御)

这是一个基于 React + Vite + Tailwind CSS 开发的经典导弹防御塔防游戏。

## 部署到 Vercel 指南

### 第一步：上传到 GitHub
1. 在 GitHub 上创建一个新的仓库。
2. 在本地项目目录运行：
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <您的仓库URL>
   git push -u origin main
   ```

### 第二步：连接到 Vercel
1. 登录 [Vercel 控制台](https://vercel.com/)。
2. 点击 **"Add New"** -> **"Project"**。
3. 导入您刚才创建的 GitHub 仓库。
4. 在 **Build & Development Settings** 中，确认：
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. 点击 **"Deploy"**。

## 开发环境运行
```bash
npm install
npm run dev
```
