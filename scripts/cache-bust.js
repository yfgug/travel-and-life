// Inject cache-control meta tags into HTML files during rendering
hexo.extend.filter.register('after_render:html', function(str, data) {
  if (!str.includes('http-equiv="Cache-Control"')) {
    return str.replace(
      '<head>',
      '<head>\n<meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">\n<meta http-equiv="Pragma" content="no-cache">\n<meta http-equiv="Expires" content="0">'
    );
  }
  return str;
});
