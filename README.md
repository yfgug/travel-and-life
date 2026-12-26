<div align="center">

# 旅行与生活

**写代码，也走山路。**

[翻开博客](https://luanjiahao.me/) · [看足迹地图](https://luanjiahao.me/map/) · [逛相册](https://luanjiahao.me/gallery/) · [订阅 Atom](https://luanjiahao.me/atom.xml)

</div>

[![旅行与生活 · 山谷与冰川间的首页](docs/home.png)](https://luanjiahao.me/)

从沈子村出发，背着三天的行李翻过武功山。回到桌前，又花了很久，想弄明白一枚 token 究竟经过了多少个 GPU 内核。

这两件事都值得画一张路线图。于是有了这个博客。

## 先挑一条路

| 想读什么 | 从这里开始 |
| --- | --- |
| 一段山路 | [武功山沈明线，云海之上的三天](source/_posts/wugongshan-shenming-line.md) · [从马武寨走到韩口](source/_posts/nantaihang-hiking.md) |
| 一次实验 | [从六万个 GPU kernel 还原一枚 token](source/_posts/dcu-profile-kernel-to-token.md) · [怎样读四个吞吐数](source/_posts/flagos-minicpm-benchmark.md) |
| 一组照片 | [旅行明信片](https://luanjiahao.me/gallery/travel-art-postcard/) · [旅行拼贴 Zine](https://luanjiahao.me/gallery/travel-art-zine/) |

![首页的四张旅行明信片和实验文章卡片](docs/postcards.png)

**从照片出发。** 首页的四张明信片可以直接翻到目的地相册。地图把同一个地点的照片和游记串起来。相册支持按主题筛选、键盘翻页和触屏滑动。

**坐下来读长文。** 游记展示路线、里程和爬升。实验文章可以在首页亮出关键读数，正文有目录、阅读进度和可横向滚动的表格。按 `Ctrl K` 或 `/` 可以搜全文。

<details>
<summary>看看技术文章的阅读版式</summary>

![自定义长文页，正文与右侧目录](docs/reading.png)

</details>

## 在自己的电脑上翻一遍

使用 Node.js 24 和 npm。克隆后运行下面的命令。

```sh
git clone https://github.com/yfgug/travel-and-life.git
cd travel-and-life
npm ci
npm run server
```

打开 [127.0.0.1:4000](http://127.0.0.1:4000/)。也可以直接生成静态页面并检查站内链接和相册。

```sh
npm run clean
npm run build
npm test
```

构建会先用 Lightning CSS 打包样式，再由 Hexo 生成 `public/`。把这个目录部署到站点根路径即可。仓库没有绑定部署账号。

## 改成自己的博客

| 要改的部分 | 打开这里 |
| --- | --- |
| 站名、作者、站点地址 | [站点配置](_config.yml) 中的 `title`、`author`、`url`。双域名站点可另填 `mirror_url` |
| 首页、菜单和封面 | [Butterfly 配置](_config.butterfly.yml) 和 [旅行明信片模板](themes/butterfly/layout/includes/travel-postcards.pug) |
| 文章 | [Markdown 目录](source/_posts/) · 使用 `hero_style: editorial` 和 `index_readings` 的[示例](source/_posts/flagos-minicpm-benchmark.md) |
| 相册 | [相册清单](source/gallery/albums.json) 和 [生成器](scripts/real-photo-albums.js)。更新照片时同步修改封面、单册数量及总数 |
| 足迹 | [地点、坐标与相册对应表](source/js/footprint-map.js) 和 [地图页面](source/map/index.md) |
| 颜色、排版、交互 | [样式模块](source/css/modules/) · [打包清单](style-bundles.json) · [站点交互](source/js/site-experience.js) |

公开版基于 [主站](https://luanjiahao.me/) 的 Hexo 8 和定制 Butterfly 5.5.4，收录 24 篇已发表文章、18 本相册中的 48 张预览图。完整图库留在站点上。评论、访问统计和音乐服务默认关闭。地图底图需要联网访问高德，地点列表和相册链接可独立使用。

## 代码与作品

站点代码采用 [Apache-2.0](LICENSE)。[Butterfly](https://github.com/jerryc127/hexo-theme-butterfly) 及字体、图标和前端组件的署名见 [NOTICE](NOTICE)。

原创文章沿用站内标注的 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)。图片和其他素材的权利归各自权利人，使用这套主题建站时请换成自己的作品。
