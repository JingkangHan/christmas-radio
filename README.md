# 🎄 圣诞夜私人电台 · 壁炉黑胶八音盒

专为手机微信打开设计的浪漫圣诞虚拟礼物网页：零外部依赖、加载快、自带八音盒旋律与壁炉柴火白噪音。

## 目录结构

- `index.html`：主页面（针对微信移动端安全区与声音解锁优化）
- `styles.css`：复古暖冬壁炉黑胶视觉样式
- `config.js`：**专属个性化配置文件**（改昵称、歌词情话、信件、歌单和封面照片都在这里）
- `audio-engine.js`：内置 3 首圣诞八音盒旋律 + 拟真壁炉柴火声 + 自定义 MP3/语音支持
- `scene.js`：实时冬夜飘雪窗景、流星烟花、摇曳壁炉火焰画布
- `app.js`：交互与同步情话歌词控制器

## 如何个性化定制

打开 `config.js`，按中文注释修改即可：
1. **称呼与电台频率**：修改 `recipientName`（她的昵称）、`senderName`（你的署名）、`stationCode`（如纪念日 `FM 05.20`）。
2. **唱片中心合照**：把合照放进 `assets/cover.jpg`，在 `config.js` 里填写 `vinylCoverImage: "./assets/cover.jpg"`。
3. **替换为你们的歌或语音祝福**：把 `.mp3` 或 `.m4a` 文件放进 `audio/` 文件夹，并在对应曲目里填写 `audioSrc: "./audio/你的歌名.mp3"`。留空则自动播放内置八音盒。
4. **情话歌词与手写信**：直接修改 `tracks[].notes` 与 `letter` 里的内容。

## 如何发给她（微信点击即看）

把整个文件夹上传到任意免费静态托管平台即可得到 HTTPS 链接（也可以转成二维码印在贺卡上）：
- **Cloudflare Pages** / **Vercel** / **GitHub Pages** / **腾讯云 EdgeOne Pages**（国内微信打开速度快）
