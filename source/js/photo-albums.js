/* Accessible album filtering and a self-contained viewer, including PJAX visits. */
(() => {
  if (window.__realPhotoAlbumsLoaded === 3) return
  window.__realPhotoAlbumsLoaded = 3
  let dialog, photos = [], current = 0, priorFocus, priorOverflow = '', startX = null
  const close = () => { if (dialog?.open) dialog.close() }
  const show = index => {
    current = (index + photos.length) % photos.length
    const photo = photos[current]
    const image = dialog.querySelector('.photo-viewer-image')
    image.src = photo.href
    image.alt = photo.dataset.photoLabel || ''
    dialog.querySelector('.photo-viewer-title').textContent = photo.dataset.photoLabel || '照片'
    dialog.querySelector('.photo-viewer-caption').textContent = `${current + 1} / ${photos.length}`
  }
  const getDialog = () => {
    if (dialog?.isConnected) return dialog
    dialog = document.createElement('dialog')
    dialog.className = 'photo-viewer'
    dialog.setAttribute('aria-label', '照片大图浏览')
    dialog.innerHTML = '<div class="photo-viewer-bar"><span class="photo-viewer-title"></span><button type="button" class="photo-close" aria-label="关闭大图">×</button></div><div class="photo-viewer-stage"><button type="button" class="photo-prev" aria-label="上一张">‹</button><img class="photo-viewer-image" alt="" decoding="async"><button type="button" class="photo-next" aria-label="下一张">›</button></div><p class="photo-viewer-caption" aria-live="polite"></p>'
    document.body.append(dialog)
    dialog.querySelector('.photo-close').addEventListener('click', close)
    dialog.querySelector('.photo-prev').addEventListener('click', () => show(current - 1))
    dialog.querySelector('.photo-next').addEventListener('click', () => show(current + 1))
    dialog.addEventListener('close', () => {
      document.body.style.overflow = priorOverflow
      dialog.querySelector('.photo-viewer-image').removeAttribute('src')
      priorFocus?.focus({ preventScroll: true })
    })
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        show(current + (event.key === 'ArrowLeft' ? -1 : 1))
      }
    })
    dialog.addEventListener('pointerdown', event => { if (event.pointerType === 'touch') startX = event.clientX })
    dialog.addEventListener('pointerup', event => {
      if (event.pointerType === 'touch' && startX !== null && Math.abs(event.clientX - startX) > 55) show(current + (event.clientX < startX ? 1 : -1))
      startX = null
    })
    dialog.addEventListener('click', event => { if (event.target.classList.contains('photo-viewer-stage')) close() })
    return dialog
  }
  const openPhoto = link => {
    photos = Array.from(link.closest('.photo-library').querySelectorAll('[data-photo-link]'))
    priorFocus = link
    priorOverflow = document.body.style.overflow
    getDialog()
    show(photos.indexOf(link))
    document.body.style.overflow = 'hidden'
    dialog.showModal()
  }
  // Capture before PJAX's earlier, per-link bubble listeners can send an image
  // request. Delegation also survives replaced DOM and history restoration.
  document.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement
    const link = target?.closest('.photo-library [data-photo-link]')
    if (link) {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      event.stopImmediatePropagation()
      openPhoto(link)
      return
    }
    const button = target?.closest('[data-album-filter]')
    if (!button) return
    const library = button.closest('.photo-library')
    if (!library) return
    const filter = button.dataset.albumFilter
    library.querySelectorAll('[data-album-filter]').forEach(item => item.setAttribute('aria-pressed', String(item === button)))
    library.querySelectorAll('[data-album-category]').forEach(card => { card.hidden = filter !== '全部' && card.dataset.albumCategory !== filter })
  }, true)
  // PJAX also handles Enter on keyup; do not let it navigate to an image URL.
  document.addEventListener('keyup', event => {
    if (event.key !== 'Enter' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    const link = event.target instanceof Element && event.target.closest('.photo-library [data-photo-link]')
    if (!link) return
    event.preventDefault()
    event.stopImmediatePropagation()
    if (!dialog?.open) openPhoto(link)
  }, true)
  document.addEventListener('pjax:send', close)
})()
