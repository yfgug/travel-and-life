/* Local photo albums for the existing Hexo/Butterfly site. */
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const version = '20261021-3'
const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]))
const manifest = () => {
  const data = JSON.parse(fs.readFileSync(path.join(hexo.source_dir, 'gallery/albums.json'), 'utf8'))
  data.albums.forEach(album => {
    if (album.slug === 'guangzhou-dameisha') {
      album.title = '深圳大梅沙'
      if (album.cover && album.cover.alt) album.cover.alt = album.cover.alt.replace('广州大梅沙', '深圳大梅沙')
      if (Array.isArray(album.photos)) {
        album.photos.forEach(p => { if (p.alt) p.alt = p.alt.replace('广州大梅沙', '深圳大梅沙') })
      }
    }
  })
  return data
}
const assets = () => `<link rel="stylesheet" href="/css/dist/photo-albums.min.css?v=20261031-modules-1"><script src="/js/photo-albums.js?v=${version}" defer data-pjax></script>`
const stories = {
  'wugongshan-shenming': ['武功山沈明线游记', '/2026/04/26/wugongshan-shenming-line/'],
  'wugongshan-scenic': ['武功山沈明线游记', '/2026/04/26/wugongshan-shenming-line/'],
  nantaihang: ['南太行重装穿越记', '/2026/03/20/nantaihang-hiking/']
}
const related = album => {
  if (album.kind === 'artwork') return `<p class="photo-library-note">${escape(album.description)}</p>`
  if (album.category === '日常记录') return ''
  const links = ['<a href="/map/">在足迹地图中查看目的地</a>']
  const story = stories[album.slug]
  if (story) links.push(`<a href="${story[1]}">${escape(story[0])}</a>`)
  return `<p class="photo-library-note">${links.join(' · ')}</p>`
}

hexo.extend.tag.register('photoAlbumLibrary', () => {
  const data = manifest()
  const categories = ['全部', ...new Set(data.albums.map(album => album.category))]
  return `${assets()}<section class="photo-library" aria-label="照片相册">
    <div class="photo-library-intro"><p class="photo-library-eyebrow">在路上，也在日常里</p>
      <p>把走过的山野、停留的城市，还有身边的小日子，收进相册。</p>
      <p class="photo-library-count">${data.albums.length} 本相册 · ${data.total} 张照片</p></div>
    <div class="photo-filters" role="group" aria-label="按主题筛选相册">${categories.map((category, index) => `<button type="button" data-album-filter="${escape(category)}" aria-pressed="${index === 0}">${escape(category)}</button>`).join('')}</div>
    <div class="photo-album-cards">${data.albums.map((album, index) => `<a class="photo-album-card" href="/gallery/${album.slug}/" data-album-category="${escape(album.category)}" aria-label="打开${escape(album.title)}，${album.count}张照片">
      <div class="photo-album-cover"><img class="no-lightbox" src="${album.cover.thumb}" alt="${escape(album.title)}相册封面" width="${album.cover.thumbWidth}" height="${album.cover.thumbHeight}" loading="${index < 3 ? 'eager' : 'lazy'}" decoding="async"><span>${album.count} 张</span></div>
      <div class="photo-album-heading"><span class="photo-album-category">${escape(album.category)}</span><h2>${escape(album.title)}</h2><span class="photo-album-open" aria-hidden="true">翻开相册 ↗</span></div>
    </a>`).join('')}</div>
    <p class="photo-library-note">点击相册浏览，点击照片看大图。也可以从<a href="/map/">足迹地图</a>按地点查找。</p>
  </section>`
})

hexo.extend.generator.register('real-photo-albums', () => {
  const data = manifest()
  return data.albums.map(album => ({
    path: `gallery/${album.slug}/index.html`,
    layout: 'page',
    data: {
      title: album.title,
      description: `${album.title} · ${album.count} 张照片`,
      comments: false,
      aside: false,
      top_img: false,
      type: 'page',
      content: `${assets()}<section class="photo-library photo-library-detail" aria-label="${escape(album.title)}照片">
        <a class="photo-album-back" href="/gallery/">← 返回全部相册</a>
        <div class="photo-album-detail-intro"><p>${escape(album.category)} · ${album.count} 张照片</p><p>点击查看大图，也可以用左右方向键翻阅。</p></div>
        ${related(album)}
        <div class="photo-masonry${album.category === '山野徒步' ? ' photo-trail-rows' : ''}">${album.photos.map((photo, index) => `<a class="photo-tile" href="${photo.src}"${album.category === '山野徒步' ? ` style="--photo-ratio:${photo.thumbWidth / photo.thumbHeight}"` : ''} data-photo-link data-photo-label="${escape(photo.alt)}" aria-label="查看大图：${escape(photo.alt)}">
          <img class="no-lightbox" src="${photo.thumb}" alt="${escape(photo.alt)}" width="${photo.thumbWidth}" height="${photo.thumbHeight}" loading="${index < 3 ? 'eager' : 'lazy'}" decoding="async">${album.category === '山野徒步' ? '' : `<span aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>`}
        </a>`).join('')}</div>
        <p class="photo-library-note">本相册共 ${album.count} 张照片 · <a href="/gallery/">回到相册目录</a></p>
      </section>`
    }
  }))
})
