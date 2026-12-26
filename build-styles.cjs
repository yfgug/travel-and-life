// Pinned compiler, readable modules, deterministic minified outputs.
const fs = require('fs'), path = require('path'), zlib = require('zlib')
const { transform } = require('lightningcss')
const root = process.argv[2], css = path.join(root, 'source/css')
const vendor = path.join(root, 'source/js/vendor')
fs.mkdirSync(vendor, {recursive:true})
fs.copyFileSync(require.resolve('pjax/pjax.min.js'), path.join(vendor, 'pjax.min.js'))
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'style-bundles.json')))
fs.mkdirSync(path.join(css, 'dist'), {recursive:true})
const report = {}
for (const [name, files] of Object.entries(manifest)) {
  const input = Buffer.from(files.map(file => fs.readFileSync(path.join(css, file), 'utf8')).join('\n'))
  const result = transform({ filename:name+'.css', code:input, minify:true, errorRecovery:false })
  fs.writeFileSync(path.join(css, 'dist', name+'.min.css'), result.code)
  report[name] = {source:input.length, minified:result.code.length, gzip:zlib.gzipSync(result.code).length}
}
fs.writeFileSync(path.join(root, 'style-build-report.json'), JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify(report))
