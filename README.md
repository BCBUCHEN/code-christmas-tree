# 代码圣诞树 · 自定制

一棵用 14000+ 颗粒子"长"出来的圣诞树。填上对方的名字，挂上你们的照片，选一首歌，点一下就能导出成**一个单独的 HTML 文件**——发给谁，谁就能用浏览器打开，看见漫天星河慢慢拼出他/她的名字。

纯前端实现：没有后端、没有 npm 依赖、不用联网。字体、音乐、祝福语音、手势识别模型全部内嵌在一个文件里。

![圣诞树](docs/screenshots/01-tree.jpg)

## 它长什么样

| 定制面板 | 相册环绕在树上 |
| --- | --- |
| ![面板](docs/screenshots/02-panel.jpg) | ![相册](docs/screenshots/03-album.jpg) |

| 照片特写 | 星河 |
| --- | --- |
| ![照片](docs/screenshots/04-photo.jpg) | ![星河](docs/screenshots/05-sky.jpg) |

**星河藏名**——名字被拆成上万个光点，从星云里重新聚拢，烟花和"圣诞节快乐"同时亮起：

![藏名](docs/screenshots/06-name.jpg)

手机上也是同一套界面，按钮会自己排到屏幕下方：

<img src="docs/screenshots/07-mobile.jpg" width="320" alt="手机端">

## 快速开始

不需要安装任何东西。

1. 下载或克隆本仓库
2. 用**电脑版 Chrome** 打开根目录的 `index.html`
3. 在右侧面板里填写名字、上传照片、选择音乐
4. 点 **「↓ 导出专属网页」**，浏览器会下载 `Christmas_Gift.html`
5. 把这个文件发给收件人即可——它自带全部素材，双击就能看

> 摄像头手势和麦克风需要浏览器授权；如果本地 `file://` 打开时摄像头不可用，可以在项目目录里跑一个本机服务再访问：
>
> ```sh
> python3 -m http.server 8000 --bind 127.0.0.1
> # 然后打开 http://127.0.0.1:8000/
> ```

## 怎么玩

**鼠标 / 触屏**

- 拖动旋转，双指或滚轮缩放
- 双击空白处：圣诞树 → 星河 → 揭晓名字 → 回到圣诞树
- 点一下树上的照片看大图，再点一下放回

**摄像头手势**（MediaPipe Hands，模型完全离线）

| 动作 | 效果 |
| --- | --- |
| 手停下 | 树自动缓慢旋转 |
| 右手慢移 | 跟随你的手转动视角 |
| 右手张开 | 扩散成星河 |
| 右手握拳 | 回到圣诞树 |
| 星河中快速横挥 | 显名 / 抽一张照片（方向可在面板里互换） |
| 左手捏合 | 放大当前照片，松开放回 |

## 功能一览

- **粒子圣诞树**：约 14500 个 GPGPU 风格的光点，加上 2100 个带状灯串点，随音乐低频呼吸
- **星河藏名**：用 Canvas 采样字体轮廓得到文字的像素分布，再把粒子飞过去拼成名字，支持中文
- **照片相册**：照片按宝丽来样式挂在树的外围旋转，点击放大，随机抽取
- **名字背景**：可上传一张照片作为名字显现时的模糊背景，虚化与亮度可调
- **音乐**：内置《冬夜来信》，支持上传自己的歌；名字出现时自动压低背景音乐并播放祝福语音
- **祝福录音**：最多三条录音叠在一起播放，默认是内置的"圣诞节快乐"轻快合声
- **手势控制**：完全离线的手部关键点识别，无需联网即可使用
- **录制短片**：把画布和音乐录成 WebM / MP4 直接下载
- **一键导出**：把当前配置、照片、音频、字体和模型打包进单个 HTML，约 25 MB

## 目录结构

```
index.html              构建产物：定制面板 + 内嵌观看页（约 26 MB，可直接打开）
build.py                构建脚本，纯 Python 标准库
src/
  editor.html/.css/.js  定制面板：选素材、摄像头、录制、导出
  viewer.html/.css/.js  观看页模板，导出时填入 @@PAYLOAD@@
  shared/               两个页面共用的渲染与交互代码
    name.js             字形采样、名字粒子布局
    rotation.js         自动旋转、拖拽、惯性
    scene.js            树 / 星河场景切换
    particles.js        粒子、雪花、照片、灯串贴图
    render.js           主渲染循环、烟花、交互事件
    greeting.js         祝福文字与音频对象
assets/                 内置音乐 winter.mp3、祝福 wish.wav、字体 GreatVibes.woff2
vendor/hands/           MediaPipe Hands 离线资源（模型、WASM、JS）
licenses/               Great Vibes 字体与 MediaPipe 的开源许可
tests/smoke.py          可选的端到端冒烟测试（Playwright）
docs/                   本 README 的截图，以及原始技术说明文档
```

## 修改与构建

`index.html` 是由 `src/` 生成的，直接改根目录的文件会在下次构建时被覆盖。

```sh
python3 build.py           # 按 src 重新生成 index.html
python3 build.py --check   # 只检查 index.html 是否与源码一致
```

`build.py` 做的事很简单：把 `// @include shared/xxx.js` 展开成普通脚本，把 `{{text:路径}}` / `{{base64:路径}}` 替换成文件内容，再把观看页模板内联进定制页。请保留观看页里的 `@@PAYLOAD@@` 占位符，导出时会在这里写入当前配置。

更细的模块说明见 [docs/开发文档.md](docs/开发文档.md)。

### 可选：跑一遍端到端测试

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/smoke.py
```

测试会在离线浏览器里导出临时礼物并重新打开，检查场景切换、音乐进度、藏名和礼花状态。

## 试试在线演示

也可以直接访问 GitHub Pages 部署的版本（功能和本地打开一致，摄像头需要 HTTPS + 授权）：

👉 **[在线体验](https://arryworld.github.io/code-christmas-tree/)**

> 这是**定制面板**本体。要发给别人当礼物，请先用它导出一份 `Christmas_Gift.html`，那个文件才是纯净的观看版。

## 关于隐私

- 导出的 `Christmas_Gift.html` 里包含了名字、照片和音频，**素材可以直接从文件里提取**。只发给你信任的人。
- 定制面板里的照片和录音只在你本机的内存中处理，不会上传到任何服务器。
- 摄像头画面只在浏览器本地分析，不录制、不上传（"录制短片"只会录下画布和音乐，且由你手动开始）。

## 致谢与许可

- 展示字体 [Great Vibes](https://fonts.google.com/specimen/GreatVibes)，SIL Open Font License 1.1
- 手部识别 [MediaPipe Hands](https://github.com/google-ai-edge/mediapipe)，Apache License 2.0
- 许可全文位于 `licenses/` 目录

祝你和收到它的人，圣诞快乐。
