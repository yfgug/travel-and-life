// Refresh previously cached English scripts/styles after the Chinese sync.
hexo.extend.filter.register('after_render:html', function(s) {
 return s.replace(/(<(?:script|link)\b[^>]*?\b(?:src|href)=["'])(\/[^"']+\.(?:js|css)(?:\?[^"']*)?)(["'])/gi, function(all, start, path, end) {
   if (path.startsWith('/js/main.js')) path += (path.includes('?') ? '&' : '?') + 'modules=20261130';
   if (/^\/css\/dist\/(core|reading|photo-albums)\.min\.css(?:\?|$)/.test(path)) path += (path.includes('?') ? '&' : '?') + 'visual=20261031-3';
   if (/^\/(?:css\/dist\/(?:core|home|reading|responsive|footprint-map|photo-albums)\.min\.css|js\/site-experience\.js|js\/footprint-map\.js)(?:\?|$)/.test(path)) path += (path.includes('?') ? '&' : '?') + 'layout=20261216-5';
   return start+path+(path.includes('?') ? '&' : '?')+'content_sync=20261030'+end;
 });
});
