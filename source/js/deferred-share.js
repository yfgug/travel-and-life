/* Sharing is optional and must never hold the document's load event open. */
(function () {
  'use strict'
  if (!document.querySelector('.a2a_kit')) return
  function init () {
    if (window.a2a && typeof window.a2a.init_all === 'function') {
      window.a2a.init_all()
      return
    }
    if (document.querySelector('script[data-optional-share]')) return
    var script = document.createElement('script')
    script.async = true
    script.dataset.optionalShare = '1'
    script.src = 'https://static.addtoany.com/menu/page.js'
    var timer = setTimeout(function () { script.remove() }, 6000)
    script.onload = script.onerror = function () { clearTimeout(timer) }
    document.head.appendChild(script)
  }
  if (document.readyState === 'complete') setTimeout(init, 500)
  else window.addEventListener('load', function () { setTimeout(init, 500) }, { once: true })
})()
