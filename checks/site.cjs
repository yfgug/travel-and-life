const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '../public')
const exists = name => {
  const file = path.join(root, name)
  assert.ok(fs.existsSync(file) && fs.statSync(file).size, 'Missing ' + name)
  return file
}
const read = name => fs.readFileSync(exists(name), 'utf8')
const albums = require('../source/gallery/albums.json')
const bundles = require('../style-bundles.json')
for (const name of ['index.html', 'map/index.html', 'gallery/index.html', 'archives/index.html',
  'about/index.html', 'atom.xml', 'sitemap.xml', 'search.xml', 'js/vendor/pjax.min.js']) exists(name)
for (const name of Object.keys(bundles)) exists('css/dist/' + name + '.min.css')
assert.ok(read('index.html').includes('travel-postcards'))
assert.ok(read('map/index.html').includes('footprint-map'))
const gallery = read('gallery/index.html')
let count = 0
for (const album of albums.albums) {
  assert.equal(album.count, album.photos.length, album.slug)
  assert.ok(gallery.includes('/gallery/' + album.slug + '/'), album.slug)
  const page = read('gallery/' + album.slug + '/index.html')
  for (const photo of album.photos) {
    for (const url of [photo.src, photo.thumb]) {
      if (url.startsWith('/')) exists(url)
      assert.ok(page.includes(url), 'Photo missing from ' + album.slug)
    }
    count++
  }
}
assert.equal(count, albums.total)
const pages = fs.readdirSync(root, { recursive: true }).filter(name => name.endsWith('.html'))
const missing = new Set()
for (const name of pages) {
  const html = read(name)
  for (const [,raw] of html.matchAll(/\b(?:href|src)=["'](\/[^"'?#]*)/gi)) {
    if (raw.startsWith('//')) continue
    const p = decodeURIComponent(raw)
    const file = path.join(root, p.endsWith('/') ? p + 'index.html' : p)
    if (!fs.existsSync(file)) missing.add(p)
  }
}
assert.deepEqual([...missing], [])
console.log('Checked %d pages, %d albums and %d photographs.', pages.length, albums.albums.length, count)
