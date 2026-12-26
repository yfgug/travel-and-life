// Keep the mirror link in the PJAX footer so it follows the current page.
hexo.extend.filter.register('after_render:html', function (html, data) {
  if (!hexo.config.mirror_url) return html
  const other = new URL(hexo.config.mirror_url)
  if (other.protocol !== 'https:') throw new Error('mirror_url must use HTTPS')
  other.pathname = '/' + (data.path || 'index.html').replace(/index\.html$/, '')
  const link = '<div class="footer-domain-alias"><a href="' + other.href + '" lang="zh-CN">切换域名 ↗</a></div>'
  return html.replace('</footer>', () => link + '</footer>')
})
