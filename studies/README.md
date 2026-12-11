# ari.haus · 首页探索

在 ari-haus 仓库根目录启动 24 小时本机预览。

```sh
yy resource start arihaus-studies --task th_da128b8a --ttl 86400 -- python3 -m http.server 28761 --bind 127.0.0.1 --directory "$PWD"
```

打开 [原型总览](http://127.0.0.1:28761/studies/)。点缩略图进入单版，按左右方向键切换，按 F 收藏，按 Esc 退出。右上角 ↗ 可以单独打开当前首页。点「已选」后可以仅在收藏之间翻看，选中至少两版时生效。并排比较可以独立选择任意两版，按桌面比例缩放。

收藏保存在当前浏览器的 localStorage，换浏览器、端口或清除站点数据后不会自动迁移。可用「复制编号」保留清单。

每版的 ari/desk 在新标签打开仓库现有的交互沙盒。ari/design 和 ari/home 仅提供开发中介绍。文案和视觉均为探索稿。

字体随附于 fonts 目录，各自授权见相邻 LICENSE 文件。图案由 art.js 用 SVG 或 Canvas 绘制。thumbs 为各版 1440 × 900 浏览器截图的 WebP 缩略图。无需安装依赖。

## 第二轮

[08 文件树 · Ari](http://127.0.0.1:28761/studies/page.html?v=8) 中，点空白处让 Ari 跑过去，点 Ari 摸摸它，拖动可以拎起来。点粉色房子叫它回家。启用系统减少动态效果后会停用自动漫游。

[21–26 新作](http://127.0.0.1:28761/studies/#new) 分别可以拖星号到门上、挪动窗口看字标、撕票、用鼠标改变文字光迹、拨动悬窗、悬停看房间分层。`overview.jpg` 是首轮 20 版的存档。

## 08 与 26 的概念介绍分支

在分支 `design/ari-haus-08-26` 的仓库根目录运行以下命令，单独预览这两版。

```sh
yy resource start arihaus-rooms --task th_da128b8a --ttl 86400 -- python3 -m http.server 28762 --bind 127.0.0.1 --directory "$PWD"
```

[08 文件树](http://127.0.0.1:28762/studies/rooms/?v=8) 和 [26 玩具屋](http://127.0.0.1:28762/studies/rooms/?v=26) 共享产品介绍和独立的 #desk、#design、#home 地址。点击左下角切换版本，Esc 收起介绍。拖动像素 Ari 到文件名可以打开对应介绍。玩具屋的 Ari 可以串门，右上角切换昼夜。

仅 Desk 介绍页链接到现有交互沙盒。Design 和 Home 为概念介绍。旧版 08 和 26 仍从选稿页访问。
