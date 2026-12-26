/* ============================================================
   旅行与生活 · site experience layer (Paper & Moon v4)
   ------------------------------------------------------------
   - thin reading-progress line
   - home hero: quiet entry pills + three mounted postcards
   - category hues for home cards (trail / code / gear / life)
   - Ctrl+K (or /) opens the local search
   - random-post compass in the nav
   - local profile (avatar + name, stored in this browser)
   - reveal-on-scroll, soft pjax transitions, stale-link rescue
   ============================================================ */
(function () {
  'use strict'

  var PROFILE_KEY = 'travel_blog_profile_v1'
  var DEFAULT_PROFILE = {
    name: 'YFGUG',
    avatar: '/img/avatar.svg'
  }
  var STALE_ARTICLE_ROUTES = {
    '/2026/06/13/thu-bdc2026-experiment-log/': 'content-20260613'
  }
  var CATEGORY_BUCKETS = [
    { bucket: 'gear', match: ['装备'] },
    { bucket: 'trail', match: ['徒步', '路线', '攻略', '户外'] },
    { bucket: 'code', match: ['项目', '比赛', '复盘', '日志', '技术'] },
    { bucket: 'life', match: ['随笔', '随想', '生活', '思考'] }
  ]
  var revealObserver = null
  var progressBound = false
  var profileClickBound = false
  var softNavigationBound = false
  var searchKeyBound = false
  var postIndexPromise = null
  var inkBound = false
  var themePatched = false
  var selToolsBound = false
  var shareBarBound = false
  var snackbarPatched = false
  var revealScrollBound = false
  var consoleEggShown = false
  var lastPointer = { x: 0, y: 0 }

  /* ---------- Lucide 1.5px inline SVG icons ---------- */
  var LUCIDE_PATHS = {
    check: '<polyline points="20 6 9 17 4 12"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    headphones: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    sliders: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
    'user-pen': '<path d="M11.5 15H7a4 4 0 0 0-4 4v2"/><path d="M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/><circle cx="10" cy="7" r="4"/>',
    'arrow-up': '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    'book-open': '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    list: '<line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>'
  }

  function lucideSvg (name, size) {
    var path = LUCIDE_PATHS[name] || LUCIDE_PATHS.info
    var px = size || 16
    return '<svg class="cl-lucide" viewBox="0 0 24 24" width="' + px + '" height="' + px + '" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>'
  }

  /* ---------- Sonner-style stacked toast ---------- */
  function ensureToastStack () {
    var stack = document.querySelector('.cl-toast-stack')
    if (stack) return stack
    stack = document.createElement('div')
    stack.className = 'cl-toast-stack'
    stack.setAttribute('role', 'status')
    stack.setAttribute('aria-live', 'polite')
    document.body.appendChild(stack)
    return stack
  }

  function showToast (message, options) {
    var text = String(message || '').trim()
    if (!text) return
    options = options || {}
    var duration = typeof options.duration === 'number' ? options.duration : 2200
    var tone = options.tone || 'ok'
    var stack = ensureToastStack()

    while (stack.children.length >= 3) {
      stack.firstElementChild.remove()
    }

    var toast = document.createElement('div')
    toast.className = 'cl-toast'
    toast.setAttribute('data-tone', tone)
    toast.innerHTML = '<span class="cl-toast__icon">' + lucideSvg(tone === 'warn' ? 'info' : 'check', 13) + '</span><span></span>'
    toast.lastElementChild.textContent = text
    stack.appendChild(toast)

    requestAnimationFrame(function () {
      toast.classList.add('is-visible')
    })

    var dismissed = false
    function dismiss () {
      if (dismissed) return
      dismissed = true
      toast.classList.remove('is-visible')
      toast.classList.add('is-leaving')
      window.setTimeout(function () { toast.remove() }, 240)
    }

    toast.addEventListener('click', dismiss)
    window.setTimeout(dismiss, duration)
  }

  window.clToast = showToast

  function patchSnackbar () {
    if (snackbarPatched) return
    if (typeof window.btf !== 'undefined' && typeof window.btf.snackbarShow === 'function') {
      snackbarPatched = true
      window.btf.snackbarShow = function (text, showAction, duration) {
        showToast(text, { duration: typeof duration === 'number' ? duration : 2200 })
      }
    }
  }

  function prefersReducedMotion () {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  function ready (fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, { once: true })
    } else {
      fn()
    }
  }

  function safeGet (key) {
    try { return localStorage.getItem(key) } catch (err) { return null }
  }

  function safeSet (key, value) {
    try {
      localStorage.setItem(key, value)
      return true
    } catch (err) {
      return false
    }
  }

  function safeRemove (key) {
    try { localStorage.removeItem(key) } catch (err) {}
  }

  function normalizePath (path) {
    path = path.replace(/\/index\.html$/, '/')
    return path.endsWith('/') ? path : path + '/'
  }

  function withArticleVersion (path, version) {
    return path + '?v=' + encodeURIComponent(version)
  }

  function initStaleArticleRescue () {
    var path = normalizePath(window.location.pathname)
    var version = STALE_ARTICLE_ROUTES[path]

    if (version && !window.location.search) {
      var looksLikeCached404 = document.querySelector('.type-404, .error_title') || /^404\b/.test(document.title)
      if (looksLikeCached404) {
        window.location.replace(withArticleVersion(path, version))
        return
      }
    }

    Object.keys(STALE_ARTICLE_ROUTES).forEach(function (route) {
      var routeVersion = STALE_ARTICLE_ROUTES[route]
      var versionedHref = withArticleVersion(route, routeVersion)
      document.querySelectorAll('a[href="' + route + '"], a[href="' + window.location.origin + route + '"]').forEach(function (link) {
        link.setAttribute('href', versionedHref)
      })
    })
  }

  function scrollPercent () {
    var doc = document.documentElement
    var max = Math.max(doc.scrollHeight - window.innerHeight, 1)
    return Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100)))
  }

  function removeLegacyWidgets () {
    document.querySelectorAll('.cookie-consent, .home-dock').forEach(function (item) { item.remove() })
  }

  /* ---------- category hues for home cards ---------- */
  function categoryBucket (text) {
    text = String(text || '')
    if (!text) return ''
    for (var i = 0; i < CATEGORY_BUCKETS.length; i++) {
      var entry = CATEGORY_BUCKETS[i]
      for (var j = 0; j < entry.match.length; j++) {
        if (text.indexOf(entry.match[j]) !== -1) return entry.bucket
      }
    }
    return 'trail'
  }

  function initCategoryAccents () {
    document.querySelectorAll('#recent-posts .recent-post-item').forEach(function (card) {
      var category = card.querySelector('.article-meta__categories')
      var bucket = categoryBucket(category && category.textContent)
      if (bucket) card.setAttribute('data-cat', bucket)
    })
  }

  /* ---------- cursor glow + 3D tilt on home cards ---------- */
  function initCardGlow () {
    if (window.matchMedia && window.matchMedia('(hover: none)').matches) return
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    document.querySelectorAll('#recent-posts .recent-post-item').forEach(function (card) {
      if (card.dataset.glowBound) return
      card.dataset.glowBound = '1'

      var frame = 0, pointer = null
      function updateGlow () {
        frame = 0
        if (!card.isConnected || !pointer) return
        var event = pointer
        var rect = card.getBoundingClientRect()
        var px = (event.clientX - rect.left) / Math.max(rect.width, 1)
        var py = (event.clientY - rect.top) / Math.max(rect.height, 1)

        card.style.setProperty('--glow-x', (px * 100).toFixed(2) + '%')
        card.style.setProperty('--glow-y', (py * 100).toFixed(2) + '%')
        card.style.setProperty('--tilt-x', ((0.5 - py) * 3.4).toFixed(2) + 'deg')
        card.style.setProperty('--tilt-y', ((px - 0.5) * 4.2).toFixed(2) + 'deg')
      }
      card.addEventListener('pointermove', function (event) {
        pointer = { clientX: event.clientX, clientY: event.clientY }
        if (!frame) frame = requestAnimationFrame(updateGlow)
      }, { passive: true })

      card.addEventListener('pointerleave', function () {
        cancelAnimationFrame(frame); frame = 0; pointer = null
        card.style.setProperty('--tilt-x', '0deg')
        card.style.setProperty('--tilt-y', '0deg')
      }, { passive: true })
    })
  }

  /* ---------- Ctrl+K / '/' opens the local search ---------- */
  function isTypingContext (target) {
    if (!target) return false
    if (target.isContentEditable) return true
    var tag = (target.tagName || '').toLowerCase()
    return tag === 'input' || tag === 'textarea' || tag === 'select'
  }

  function openSearchDialog () {
    var trigger = document.querySelector('#search-button .search')
    if (trigger) trigger.click()
  }

  function initSearchHotkey () {
    var searchPage = document.querySelector('#search-button .site-page')
    if (searchPage && !searchPage.querySelector('.search-kbd')) {
      var kbd = document.createElement('span')
      kbd.className = 'search-kbd'
      kbd.setAttribute('aria-hidden', 'true')
      kbd.textContent = 'Ctrl K'
      searchPage.appendChild(kbd)
    }

    if (searchKeyBound) return
    searchKeyBound = true

    document.addEventListener('keydown', function (event) {
      var searchOpen = document.querySelector('#local-search.is-show, .search-dialog[style*="display: block"]')

      if ((event.ctrlKey || event.metaKey) && String(event.key).toLowerCase() === 'k') {
        event.preventDefault()
        if (!searchOpen) openSearchDialog()
        return
      }

      if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        if (isTypingContext(event.target) || searchOpen) return
        event.preventDefault()
        openSearchDialog()
      }
    })
  }

  /* ---------- local profile ---------- */
  function cleanProfileName (value) {
    var name = String(value || '').replace(/\s+/g, ' ').trim()
    return name ? name.slice(0, 28) : DEFAULT_PROFILE.name
  }

  function cleanAvatarValue (value) {
    var avatar = String(value || '').trim()
    if (!avatar) return DEFAULT_PROFILE.avatar
    if (/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(avatar)) return avatar
    if (/^https?:\/\//i.test(avatar)) return avatar
    if (avatar.charAt(0) === '/') return avatar
    return DEFAULT_PROFILE.avatar
  }

  function normalizeProfile (profile) {
    profile = profile || {}
    return {
      name: cleanProfileName(profile.name),
      avatar: cleanAvatarValue(profile.avatar)
    }
  }

  function loadProfile () {
    var raw = safeGet(PROFILE_KEY)
    if (!raw) return normalizeProfile(DEFAULT_PROFILE)

    try {
      return normalizeProfile(JSON.parse(raw))
    } catch (err) {
      return normalizeProfile(DEFAULT_PROFILE)
    }
  }

  function storeProfile (profile) {
    return safeSet(PROFILE_KEY, JSON.stringify(normalizeProfile(profile)))
  }

  function notifyProfile (message) {
    showToast(message, { duration: 2000 })
  }

  function syncProfileModal (profile) {
    var modal = document.querySelector('.profile-modal')
    if (!modal) return

    profile = normalizeProfile(profile || loadProfile())

    var nameInput = modal.querySelector('[data-profile-name]')
    var avatarInput = modal.querySelector('[data-profile-avatar]')
    var preview = modal.querySelector('[data-profile-preview]')
    var currentName = modal.querySelector('[data-profile-current-name]')

    if (nameInput) nameInput.value = profile.name
    if (avatarInput) avatarInput.value = profile.avatar
    if (preview) preview.src = profile.avatar
    if (currentName) currentName.textContent = profile.name
  }

  function applyProfile (profile) {
    profile = normalizeProfile(profile || loadProfile())

    document.querySelectorAll('.author-info-name, .author-info__name').forEach(function (item) {
      item.textContent = profile.name
    })

    // In the file:// preview build, root-absolute avatar paths cannot resolve —
    // only rewrite images there when the visitor saved a custom avatar.
    if (window.location.protocol === 'file:' && profile.avatar === DEFAULT_PROFILE.avatar) {
      syncProfileModal(profile)
      return
    }

    document.querySelectorAll('#sidebar-menus .avatar-img img, .card-widget.card-info .avatar-img img, img[alt="avatar"]').forEach(function (image) {
      if (!image.dataset.defaultProfileAvatar) {
        image.dataset.defaultProfileAvatar = image.getAttribute('src') || DEFAULT_PROFILE.avatar
      }
      if (image.getAttribute('src') !== profile.avatar) {
        image.setAttribute('src', profile.avatar)
      }
      image.onerror = function () {
        this.onerror = null
        this.setAttribute('src', DEFAULT_PROFILE.avatar)
      }
    })

    syncProfileModal(profile)
  }

  var profileEditorPromise = null
  function openProfileModal () {
    if (!profileEditorPromise) profileEditorPromise = import('/js/modules/profile-editor.js?v=20261031-modules-1').then(function (module) {
      return module.createProfileEditor({ PROFILE_KEY, DEFAULT_PROFILE, syncProfileModal, loadProfile, normalizeProfile, safeRemove, applyProfile, notifyProfile, storeProfile, cleanAvatarValue, cleanProfileName })
    }).catch(function (error) { profileEditorPromise = null; throw error })
    profileEditorPromise.then(function (open) { open() }).catch(function () { notifyProfile('资料编辑器加载失败，请重试') })
  }

  function createProfileButton (className, withText) {
    var button = document.createElement('button')
    button.type = 'button'
    button.className = className
    button.setAttribute('title', '修改头像和用户名')
    button.setAttribute('aria-label', '修改头像和用户名')
    button.innerHTML = lucideSvg('user-pen', 15) + (withText ? '<span>&#20010;&#24615;&#35774;&#32622;</span>' : '')
    button.addEventListener('click', openProfileModal)
    return button
  }

  function initProfileControls () {
    applyProfile()

    if (!profileClickBound) {
      profileClickBound = true
      document.addEventListener('click', function (event) {
        var button = event.target.closest('.profile-settings-card-btn, .rightside-profile-btn')
        if (!button) return
        event.preventDefault()
        event.stopPropagation()
        openProfileModal()
      }, true)
    }

    document.querySelectorAll('.card-widget.card-info').forEach(function (card) {
      if (card.querySelector('.profile-settings-card-btn')) return

      var anchor = card.querySelector('.author-info-description') || card.querySelector('.author-info__description') || card.querySelector('.author-info-name') || card.querySelector('.author-info__name')
      var button = createProfileButton('profile-settings-card-btn', true)
      if (anchor && anchor.parentNode) {
        anchor.insertAdjacentElement('afterend', button)
      } else {
        card.insertBefore(button, card.firstChild)
      }
    })

    var staleFloating = document.querySelector('.profile-floating-btn')
    if (staleFloating) staleFloating.remove()

    var rightsideShow = document.querySelector('#rightside #rightside-config-show')
    if (rightsideShow && !rightsideShow.querySelector('.rightside-profile-btn')) {
      rightsideShow.insertBefore(createProfileButton('rightside-profile-btn', false), rightsideShow.firstChild)
    }

  }

  /* ---------- thin reading-progress line ---------- */
  function initProgress () {
    var progress = document.querySelector('.trail-progress')
    if (!progress) {
      progress = document.createElement('div')
      progress.className = 'trail-progress'
      progress.setAttribute('role', 'progressbar')
      progress.setAttribute('aria-label', '阅读进度')
      progress.setAttribute('aria-valuemin', '0')
      progress.setAttribute('aria-valuemax', '100')
      document.body.appendChild(progress)
    } else if (progress.firstChild) {
      progress.innerHTML = ''
    }

    function update () {
      var percent = scrollPercent()
      progress.style.setProperty('--trail-progress', percent + '%')
      progress.setAttribute('aria-valuenow', String(percent))
      progress.classList.toggle('is-active', percent > 1)
      progress.classList.toggle('is-complete', percent >= 99)
      document.documentElement.classList.toggle('cl-scrolled', window.scrollY > 60)
      var tocPct = document.querySelector('#card-toc .toc-percentage')
      if (tocPct) tocPct.textContent = String(percent)
    }

    update()
    if (!progressBound) {
      progressBound = true
      window.addEventListener('scroll', update, { passive: true })
      window.addEventListener('resize', update)
    }
  }

  /* ---------- reveal on scroll (bulletproof) ---------- */
  function revealVisibleTargets () {
    var vh = window.innerHeight || document.documentElement.clientHeight || 900
    document.querySelectorAll('#recent-posts .recent-post-item:not(.is-visible), .card-widget:not(#card-toc):not(.is-visible), .article-sort-item:not(.is-visible)').forEach(function (item) {
      var rect = item.getBoundingClientRect()
      if (rect.top <= vh + 100) {
        item.classList.add('is-visible')
        if (revealObserver) revealObserver.unobserve(item)
      }
    })
  }

  function initReveal () {
    var targets = document.querySelectorAll('#recent-posts .recent-post-item, .card-widget:not(#card-toc), .article-sort-item')
    if (revealObserver) revealObserver.disconnect()

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      targets.forEach(function (item) { item.classList.add('is-visible') })
      return
    }

    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting && entry.boundingClientRect.top > (window.innerHeight || 900)) return
        entry.target.classList.add('is-visible')
        revealObserver.unobserve(entry.target)
      })
    }, { threshold: 0.01, rootMargin: '80px 0px 80px 0px' })

    targets.forEach(function (item, index) {
      item.style.setProperty('--reveal-delay', Math.min(index * 20, 100) + 'ms')
      revealObserver.observe(item)
    })

    revealVisibleTargets()
    if (!revealScrollBound) {
      revealScrollBound = true
      var sweepTimer = 0
      window.addEventListener('scroll', function () {
        if (sweepTimer) return
        sweepTimer = window.setTimeout(function () {
          sweepTimer = 0
          revealVisibleTargets()
        }, 80)
      }, { passive: true })
    }
    window.setTimeout(revealVisibleTargets, 450)
  }

  /* ---------- home hero ---------- */
  function isHomePage () {
    var path = normalizePath(window.location.pathname)
    return path === '/' || /^\/page\/[1-9]\d*\/$/.test(path)
  }

  function removeExploreHero () {
    document.documentElement.classList.remove('explore-home')
    document.querySelectorAll('.explore-hero-scene, .explore-hero-links, .explore-hero-ridge, .hero-ambience, .hero-lower, .hero-pills, .hero-geo').forEach(function (item) {
      item.remove()
    })
  }

  function createHeroPills () {
    var pills = document.createElement('nav')
    pills.className = 'hero-pills'
    pills.setAttribute('aria-label', '快速入口')
    pills.innerHTML = [
      '<a class="hero-pill" href="/categories/%E5%BE%92%E6%AD%A5%E6%B8%B8%E8%AE%B0/">&#24466;&#27493;&#28216;&#35760;<span class="hero-pill-arrow" aria-hidden="true">&#8594;</span></a>',
      '<a class="hero-pill" href="/categories/%E9%A1%B9%E7%9B%AE/">&#39033;&#30446;&#26723;&#26696;<span class="hero-pill-arrow" aria-hidden="true">&#8594;</span></a>',
      '<a class="hero-pill" href="/categories/%E6%AF%94%E8%B5%9B%E5%A4%8D%E7%9B%98/">&#27604;&#36187;&#22797;&#30424;<span class="hero-pill-arrow" aria-hidden="true">&#8594;</span></a>'
    ].join('')

    return pills
  }

  function createHeroGeo () {
    var geo = document.createElement('div')
    geo.className = 'hero-geo'
    geo.setAttribute('aria-hidden', 'true')
    geo.innerHTML = '<span class="hero-geo__peak">&#9650;</span> YFGUG &#183; &#20889;&#20195;&#30721;&#65292;&#20063;&#36208;&#23665;&#36335; &#183; ON THE TRAIL'
    return geo
  }

  function initExploreHero () {
    if (!isHomePage()) {
      removeExploreHero()
      return
    }

    var header = document.querySelector('#page-header.full_page')
    if (!header) return

    document.documentElement.classList.add('explore-home')

    var staleLower = header.querySelector('.hero-lower')
    if (staleLower) staleLower.remove()

    var siteInfo = header.querySelector('#site-info')
    if (siteInfo && !siteInfo.querySelector('.hero-pills')) {
      siteInfo.appendChild(createHeroPills())
    }

    if (!header.querySelector('.hero-geo')) {
      header.appendChild(createHeroGeo())
    }
  }

  /* ---------- random post compass ---------- */
  function loadPostIndex () {
    if (postIndexPromise) return postIndexPromise

    postIndexPromise = window.fetch('/search.xml', { cache: 'force-cache' })
      .then(function (response) {
        if (!response.ok) throw new Error('Search index unavailable')
        return response.text()
      })
      .then(function (text) {
        var xml = new window.DOMParser().parseFromString(text, 'application/xml')
        return Array.from(xml.querySelectorAll('entry url'))
          .map(function (item) { return item.textContent.trim() })
          .filter(function (url) { return /^\/\d{4}\/\d{2}\/\d{2}\//.test(url) })
      })
      .catch(function (error) {
        postIndexPromise = null
        throw error
      })

    return postIndexPromise
  }

  function initRandomPost () {
    var nav = document.querySelector('#nav')
    var searchButton = document.querySelector('#search-button')
    if (!nav || !searchButton || document.querySelector('.random-post-nav')) return

    var button = document.createElement('button')
    button.type = 'button'
    button.className = 'random-post-nav'
    button.setAttribute('title', '随机出发')
    button.setAttribute('aria-label', '随机出发')
    button.innerHTML = lucideSvg('compass', 16)

    button.addEventListener('click', function () {
      if (button.disabled) return
      button.disabled = true
      button.classList.add('is-spinning')

      loadPostIndex()
        .then(function (posts) {
          var current = normalizePath(window.location.pathname)
          var candidates = posts.filter(function (url) { return normalizePath(url) !== current })
          if (!candidates.length) throw new Error('No random post available')

          var target = candidates[Math.floor(Math.random() * candidates.length)]
          window.setTimeout(function () { window.location.assign(target) }, 620)
        })
        .catch(function () {
          button.disabled = false
          button.classList.remove('is-spinning')
        })
    })

    searchButton.parentNode.insertBefore(button, searchButton)
  }

  /* ---------- soft pjax transitions ---------- */
  function initSoftNavigation () {
    if (softNavigationBound) return
    softNavigationBound = true

    document.addEventListener('pjax:send', function () {
      document.documentElement.classList.remove('soft-nav-entering')
      document.documentElement.classList.add('soft-nav-leaving')
    })

    document.addEventListener('pjax:complete', function () {
      document.documentElement.classList.remove('soft-nav-leaving')
      document.documentElement.classList.add('soft-nav-entering')
      window.setTimeout(function () {
        document.documentElement.classList.remove('soft-nav-entering')
      }, 340)
    })
  }

  /* ---------- ink ripple on click ---------- */
  function initInkRipple () {
    if (inkBound) return
    inkBound = true

    document.addEventListener('pointerdown', function (event) {
      lastPointer.x = event.clientX
      lastPointer.y = event.clientY

      if (prefersReducedMotion()) return
      if (event.button !== 0) return
      if (event.target.closest('.aplayer, .profile-modal, #local-search, .leaflet-container')) return

      var ink = document.createElement('span')
      ink.className = 'cl-ink'
      ink.style.left = event.clientX + 'px'
      ink.style.top = event.clientY + 'px'
      document.body.appendChild(ink)
      ink.addEventListener('animationend', function () { ink.remove() })
      window.setTimeout(function () { ink.remove() }, 900)
    }, { passive: true })
  }

  /* ---------- dark mode switch: circular reveal (View Transitions) ---------- */
  function patchThemeFn (name) {
    var original = window.btf[name]
    if (typeof original !== 'function') return

    window.btf[name] = function () {
      var args = arguments
      var self = this

      if (prefersReducedMotion() || !document.startViewTransition || document.documentElement.dataset.themeTransition) {
        return original.apply(self, args)
      }

      var x = lastPointer.x || window.innerWidth - 40
      var y = lastPointer.y || window.innerHeight - 140
      var radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))

      document.documentElement.dataset.themeTransition = '1'
      var transition = document.startViewTransition(function () {
        original.apply(self, args)
      })

      transition.ready.then(function () {
        document.documentElement.animate(
          { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 560, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
        )
      }).catch(function () {})

      transition.finished.finally(function () {
        delete document.documentElement.dataset.themeTransition
      })
    }
  }

  function initThemeRipple () {
    if (themePatched) return
    if (typeof window.btf === 'undefined' || !window.btf.activateDarkMode) return
    themePatched = true
    patchThemeFn('activateDarkMode')
    patchThemeFn('activateLightMode')
  }

  /* ---------- selection toolbar: copy / share ---------- */
  function hideSelTools () {
    var tools = document.querySelector('.sel-tools')
    if (tools) tools.classList.remove('is-visible')
  }

  function ensureSelTools () {
    var tools = document.querySelector('.sel-tools')
    if (tools) return tools

    tools = document.createElement('div')
    tools.className = 'sel-tools'
    tools.innerHTML = [
      '<button type="button" data-sel-action="copy">' + lucideSvg('copy', 14) + ' &#22797;&#21046;</button>',
      '<button type="button" data-sel-action="weibo">' + lucideSvg('share', 14) + ' &#20998;&#20139;</button>'
    ].join('')

    tools.addEventListener('pointerdown', function (event) {
      event.preventDefault()
      event.stopPropagation()

      var button = event.target.closest('[data-sel-action]')
      if (!button) return

      var text = String(window.getSelection())
      if (!text) { hideSelTools(); return }

      if (button.getAttribute('data-sel-action') === 'copy') {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            notifyProfile('已复制选中内容')
          }).catch(function () {})
        }
      } else {
        window.open(
          'https://service.weibo.com/share/share.php?url=' + encodeURIComponent(window.location.href) +
          '&title=' + encodeURIComponent('「' + text.slice(0, 100) + '」— ' + document.title),
          '_blank',
          'noopener,width=660,height=520'
        )
      }

      hideSelTools()
    })

    document.body.appendChild(tools)
    return tools
  }

  function initSelectionTools () {
    if (selToolsBound) return
    selToolsBound = true

    document.addEventListener('mouseup', function (event) {
      if (event.target.closest('.sel-tools')) return

      window.setTimeout(function () {
        var selection = window.getSelection()
        var text = selection ? String(selection).trim() : ''
        var anchor = selection && selection.anchorNode && selection.anchorNode.parentElement

        if (!text || text.length < 2 || !anchor || !anchor.closest('#article-container, #post-content')) {
          hideSelTools()
          return
        }

        var range = selection.getRangeAt(0).getBoundingClientRect()
        if (!range || (!range.width && !range.height)) { hideSelTools(); return }

        var tools = ensureSelTools()
        tools.classList.add('is-visible')

        var width = tools.offsetWidth || 156
        var height = tools.offsetHeight || 42
        var pad = 12
        var navClear = 68
        var left = Math.min(Math.max(range.left + (range.width / 2) - (width / 2), pad), window.innerWidth - width - pad)
        var placeBelow = range.top - height - 10 < navClear
        var top = placeBelow
          ? Math.min(range.bottom + 10, window.innerHeight - height - pad)
          : Math.max(range.top - height - 10, pad)

        tools.setAttribute('data-placement', placeBelow ? 'bottom' : 'top')
        tools.style.left = left + 'px'
        tools.style.top = top + 'px'
      }, 0)
    })

    document.addEventListener('scroll', hideSelTools, { passive: true })
    document.addEventListener('selectionchange', function () {
      var selection = window.getSelection()
      if (!selection || !String(selection).trim()) hideSelTools()
    })
  }

  /* ---------- console egg ---------- */
  function showConsoleEgg () {
    if (consoleEggShown) return
    consoleEggShown = true

    try {
      console.log(
        '%c\n      /\\\n     /  \\   /\\\n    /    \\ /  \\\n   /      X    \\\n  /      / \\    \\\n /______/___\\____\\_____\n%c  旅行与生活 · 山就在那里\n%c  https://github.com/yfgug/travel-and-life\n',
        'color:#3E6B54;font-family:monospace;font-size:12px;',
        'color:#C15F3C;font-weight:bold;font-size:13px;',
        'color:#9B968B;font-size:11px;'
      )
    } catch (err) {}
  }

  var mobileToolsBound = false
  function initMobileTools () {
    var hasTools = document.getElementById('mobile-reading-tools') && document.getElementById('rightside')
    document.documentElement.classList.toggle('mobile-tools-ready', !!hasTools)
    if (!hasTools || mobileToolsBound) return
    mobileToolsBound = true
    var mobile = window.matchMedia('(max-width: 768px)')
    function closeTools (restoreFocus) {
      var toggle = document.getElementById('mobile-reading-tools')
      var panel = document.getElementById('rightside')
      if (!toggle || !panel || !panel.hasAttribute('data-mobile-open')) return
      panel.removeAttribute('data-mobile-open')
      panel.querySelector('#darkmode')?.removeAttribute('aria-label')
      toggle.setAttribute('aria-expanded', 'false')
      if (restoreFocus) toggle.focus({ preventScroll: true })
    }
    function focusFirstTool (panel) {
      var first = Array.from(panel.querySelectorAll('button,a')).find(function (item) { return item.getClientRects().length })
      if (first) first.focus({ preventScroll: true })
    }
    document.addEventListener('click', function (event) {
      if (!mobile.matches) return
      var toggle = document.getElementById('mobile-reading-tools')
      var panel = document.getElementById('rightside')
      if (!toggle || !panel) return
      var toc = document.getElementById('card-toc')
      if (toggle.contains(event.target)) {
        if (panel.hasAttribute('data-mobile-open')) return closeTools(true)
        if (toc) toc.classList.remove('open')
        panel.setAttribute('data-mobile-open', '')
        toggle.setAttribute('aria-expanded', 'true')
        var mode = panel.querySelector('#darkmode')
        if (mode) {
          mode.dataset.mobileLabel = document.documentElement.dataset.theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'
          mode.setAttribute('aria-label', mode.dataset.mobileLabel)
        }
        if (event.detail === 0) focusFirstTool(panel)
      } else if (event.target.closest('#mobile-toc-button') && toc && toc.classList.contains('open')) {
        closeTools(false)
        var link = toc.querySelector('.toc-link.active, .toc-link')
        if (link) link.focus({ preventScroll: true })
      } else {
        if (toc && !toc.contains(event.target)) toc.classList.remove('open')
        closeTools(panel.contains(event.target) && !event.target.closest('#readmode, .rightside-profile-btn'))
      }
    })
    document.addEventListener('keydown', function (event) {
      if (!mobile.matches) return
      var panel = document.querySelector('#rightside[data-mobile-open]')
      if (event.key === 'Tab' && !event.shiftKey && event.target.id === 'mobile-reading-tools' && panel) {
        event.preventDefault()
        focusFirstTool(panel)
        return
      }
      if (event.key !== 'Escape') return
      var toc = document.querySelector('#card-toc.open')
      if (toc) toc.classList.remove('open')
      if (toc) document.getElementById('mobile-reading-tools')?.focus({ preventScroll: true })
      if (document.querySelector('#rightside[data-mobile-open]')) closeTools(true)
    })
    document.addEventListener('focusin', function (event) {
      if (!event.target.closest('#rightside, #mobile-reading-tools')) closeTools(false)
    })
    mobile.addEventListener('change', function () { closeTools(false) })
    document.addEventListener('pjax:send', function () { closeTools(false) })
  }

  var readingCleanup = function () {}
  document.addEventListener('pjax:send', function () { readingCleanup() })
  function initReadingEnhancements () {
    readingCleanup()
    var article = document.querySelector('#article-container')
    if (!article) return
    var tables = []
    article.querySelectorAll('table').forEach(function (table) {
      if (table.closest('figure.highlight, pre')) return
      var wrap = table.parentElement
      if (!wrap.classList.contains('table-wrap')) {
        wrap = document.createElement('div'); wrap.className = 'table-wrap'
        table.before(wrap); wrap.appendChild(table)
      }
      if (!wrap.nextElementSibling || !wrap.nextElementSibling.classList.contains('table-scroll-hint')) {
        var hint = document.createElement('span')
        hint.className = 'table-scroll-hint'
        hint.setAttribute('aria-hidden', 'true')
        hint.textContent = '左右滚动查看全表 ↔'
        wrap.after(hint)
      }
      tables.push(wrap)
    })
    var toc = document.querySelector('#card-toc .toc-content')
    var indicator = toc && document.createElement('span')
    if (indicator) {
      toc.querySelectorAll('.toc-indicator').forEach(function (el) { el.remove() })
      indicator.className = 'toc-indicator'; indicator.setAttribute('aria-hidden', 'true')
      toc.appendChild(indicator)
    }
    var frame = 0
    function update () {
      frame = 0
      tables.forEach(function (wrap) {
        var wide = wrap.scrollWidth > wrap.clientWidth + 1
        wrap.classList.toggle('is-scrollable', wide)
        wrap.classList.toggle('has-left', wide && wrap.scrollLeft > 1)
        wrap.classList.toggle('has-right', wide && wrap.scrollWidth - wrap.clientWidth - wrap.scrollLeft > 1)
        if (wide) {
          wrap.tabIndex = 0; wrap.setAttribute('role', 'region')
          wrap.setAttribute('aria-label', '数据表格，可左右滚动')
        } else {
          wrap.removeAttribute('tabindex'); wrap.removeAttribute('role'); wrap.removeAttribute('aria-label')
        }
      })
      if (toc && toc.isConnected) {
        var active = toc.querySelector('.toc-link.active')
        indicator.hidden = !active
        if (active) {
          indicator.style.transform = 'translateY(' + (active.getBoundingClientRect().top - toc.getBoundingClientRect().top + toc.scrollTop) + 'px)'
          indicator.style.height = active.offsetHeight + 'px'
        }
      }
    }
    function schedule () { if (!frame) frame = requestAnimationFrame(update) }
    tables.forEach(function (wrap) { wrap.addEventListener('scroll', schedule, { passive: true }) })
    var resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null
    if (resize) { resize.observe(article); tables.forEach(function (wrap) { resize.observe(wrap) }) }
    var observer = toc && new MutationObserver(schedule)
    if (observer) observer.observe(toc, { subtree:true, attributes:true, attributeFilter:['class'] })
    window.addEventListener('resize', schedule, { passive:true })
    readingCleanup = function () {
      cancelAnimationFrame(frame)
      tables.forEach(function (wrap) { wrap.removeEventListener('scroll', schedule) })
      if (resize) resize.disconnect()
      if (observer) observer.disconnect()
      window.removeEventListener('resize', schedule)
    }
    schedule()
  }

  /* ---------- Lucide icon upgrade & bespoke share bar ---------- */
  function syncDarkModeIcon () {
    var btn = document.getElementById('darkmode')
    if (!btn) return
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark'
    btn.innerHTML = lucideSvg(isDark ? 'sun' : 'moon', 16)
  }

  function initLucideIcons () {
    syncDarkModeIcon()
    var map = [
      ['.cl-music__trigger', 'headphones', 17],
      ['#mobile-reading-tools', 'sliders', 17],
      ['#rightside-config', 'settings', 16],
      ['#readmode', 'book-open', 16],
      ['#mobile-toc-button', 'list', 16]
    ]
    map.forEach(function (item) {
      var el = document.querySelector(item[0])
      if (el && !el.querySelector('svg.cl-lucide')) {
        el.innerHTML = lucideSvg(item[1], item[2])
      }
    })
    var goUpIcon = document.querySelector('#go-up i')
    if (goUpIcon) {
      var wrap = document.createElement('span')
      wrap.innerHTML = lucideSvg('arrow-up', 16)
      goUpIcon.replaceWith(wrap.firstChild)
    }
  }

  function initShareBar () {
    if (shareBarBound) return
    shareBarBound = true
    document.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-share-action]')
      if (!btn) return
      var action = btn.getAttribute('data-share-action')
      var url = (document.querySelector('link[rel="canonical"]') && document.querySelector('link[rel="canonical"]').href) || window.location.href
      var title = document.title
      if (action === 'native' && navigator.share) {
        navigator.share({ title: title, url: url }).catch(function () {})
        return
      }
      var text = action === 'native' ? (title + ' ' + url) : url
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          showToast(action === 'native' ? '已复制标题和链接' : '文章链接已复制')
        }).catch(function () {
          showToast('复制失败，请手动复制地址栏', { tone: 'warn' })
        })
      }
    })
  }

  /* ---------- boot ---------- */
  function initSiteExperience () {
    document.documentElement.classList.add('blog-js-ready')
    patchSnackbar()
    removeLegacyWidgets()
    initSoftNavigation()
    initStaleArticleRescue()
    initProgress()
    initExploreHero()
    initCategoryAccents()
    initCardGlow()
    initInkRipple()
    initThemeRipple()
    if (document.querySelector('#post')) initSelectionTools()
    initShareBar()
    showConsoleEgg()
    initSearchHotkey()
    initRandomPost()
    initProfileControls()
    initLucideIcons()
    initReveal()
    initReadingEnhancements()
    initMobileTools()
  }

  var darkObs = new MutationObserver(syncDarkModeIcon)
  darkObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

  ready(initSiteExperience)
  document.addEventListener('pjax:complete', initSiteExperience)
})()
