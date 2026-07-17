# StarWords 星星英语

StarWords 是一个面向儿童的英语启蒙学习应用，用“每周 5 个单词”的节奏帮助孩子循序渐进地听、读、跟读和复习常用英文词汇。

## 主要功能

- 每周学习 5 个单词，目前内置 200 个儿童常用词汇，共 40 周。
- 单词学习流程包含听发音、跟读、评分和完成反馈。
- 首页展示本周词卡、学习进度和当前待学习单词。
- 复习页支持拼写挑战和学习记录查看。
- 每日动画每天只展示一部英文儿歌，避免一次看太多。
- 登录、积分、连续学习天数和学习记录都保存在本地浏览器。
- 支持 GitHub Pages 子路径部署：`/starwords-english-learning/`。

## 词库说明

词库位于 `src/data/wordData.ts`。

- 总词量：200 个
- 学习节奏：每周 5 个
- 周数：40 周
- 前 20 个单词配有本地图片和 MP3 音频
- 后续单词使用 SVG 字母卡片兜底，并通过浏览器语音合成播放英文发音

完成一周的 5 个单词后，回到首页会自动进入下一周。

## 技术栈

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- Vitest
- Playwright

## 本地运行

安装依赖：

```bash
npm install
```

启动开发服务器：

```bash
npm run dev
```

默认访问地址：

```text
http://127.0.0.1:3000/starwords-english-learning/
```

## 常用命令

代码检查：

```bash
npm run lint
```

单元测试：

```bash
npm test
```

生产构建：

```bash
npm run build
```

端到端测试：

```bash
npm run test:e2e
```

## 浏览器权限说明

跟读评分依赖浏览器的语音识别能力和麦克风权限。建议使用 Chrome 或 Edge，并在浏览器提示时允许麦克风访问。

如果在嵌入式预览窗口中无法录音，请使用独立浏览器打开本地地址。部分内置预览环境不支持 `SpeechRecognition` 或麦克风权限。

## 部署说明

项目已经在 `vite.config.ts` 中设置：

```ts
base: '/starwords-english-learning/'
```

因此适合部署到 GitHub Pages 的仓库子路径。构建产物位于 `dist/`。

## 数据存储

应用当前不依赖后端服务，用户数据存储在浏览器 `localStorage` 中，包括：

- 当前学习周
- 单词学习记录
- 分数
- 连续学习天数
- 本地账号信息

清除浏览器数据或点击应用内“重置进度”会删除这些本地记录。

## 项目结构

```text
src/
  components/   通用组件、学习流程组件、复习组件
  data/         单词库和每日动画数据
  hooks/        本地存储、认证、语音播放/识别逻辑
  lib/          静态资源路径和通用工具
  pages/        首页、学习页、进度页、复习页、每日动画页
  types/        TypeScript 类型定义
```

## 当前状态

项目已修复子路径部署下的图片和音频路径问题，并补充了词库规模、每日动画限制、首页按钮稳定性和关键测试覆盖。
