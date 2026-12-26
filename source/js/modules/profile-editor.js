export function createProfileEditor(api) {
  var { PROFILE_KEY, DEFAULT_PROFILE, syncProfileModal, loadProfile, normalizeProfile, safeRemove, applyProfile, notifyProfile, storeProfile, cleanAvatarValue, cleanProfileName } = api
  var profileKeyBound = false
  function closeProfileModal () {
    var modal = document.querySelector('.profile-modal')
    if (!modal) return

    modal.classList.remove('is-visible')
    modal.setAttribute('aria-hidden', 'true')
    document.documentElement.classList.remove('profile-modal-open')
  }

  function openProfileModal () {
    var modal = ensureProfileModal()
    syncProfileModal(loadProfile())
    modal.classList.add('is-visible')
    modal.setAttribute('aria-hidden', 'false')
    document.documentElement.classList.add('profile-modal-open')

    var nameInput = modal.querySelector('[data-profile-name]')
    if (nameInput) {
      setTimeout(function () { nameInput.focus() }, 80)
    }
  }

  function resizeAvatarDataUrl (dataUrl, callback) {
    var image = new Image()

    image.onload = function () {
      try {
        var canvas = document.createElement('canvas')
        var size = 512
        var side = Math.min(image.naturalWidth || image.width, image.naturalHeight || image.height)
        var sourceX = ((image.naturalWidth || image.width) - side) / 2
        var sourceY = ((image.naturalHeight || image.height) - side) / 2
        var context = canvas.getContext('2d')

        canvas.width = size
        canvas.height = size
        context.imageSmoothingQuality = 'high'
        context.drawImage(image, sourceX, sourceY, side, side, 0, 0, size, size)

        var output = canvas.toDataURL('image/webp', 0.86)
        if (!output || output.length > 1800000) {
          output = canvas.toDataURL('image/jpeg', 0.82)
        }
        callback(output || dataUrl)
      } catch (err) {
        callback(dataUrl)
      }
    }

    image.onerror = function () { callback(dataUrl) }
    image.src = dataUrl
  }

  function readAvatarFile (file, callback) {
    if (!file || !/^image\//i.test(file.type || '')) {
      notifyProfile('请选择图片文件')
      return
    }

    var reader = new FileReader()
    reader.onload = function () {
      resizeAvatarDataUrl(String(reader.result || ''), callback)
    }
    reader.onerror = function () {
      notifyProfile('图片读取失败')
    }
    reader.readAsDataURL(file)
  }

  function ensureProfileModal () {
    var modal = document.querySelector('.profile-modal')
    if (modal) return modal

    modal = document.createElement('div')
    modal.className = 'profile-modal'
    modal.setAttribute('aria-hidden', 'true')
    modal.innerHTML = [
      '<div class="profile-modal__backdrop" data-profile-close></div>',
      '<section class="profile-modal__panel" role="dialog" aria-modal="true" aria-label="Profile settings">',
      '  <div class="profile-modal__shine"></div>',
      '  <button class="profile-modal__close" type="button" data-profile-close aria-label="Close"><i class="fas fa-xmark"></i></button>',
      '  <div class="profile-modal__header">',
      '    <img class="profile-modal__avatar" data-profile-preview src="' + DEFAULT_PROFILE.avatar + '" alt="avatar preview">',
      '    <div class="profile-modal__title">',
      '      <div class="profile-modal__eyebrow">LOCAL PROFILE</div>',
      '      <h2>&#20010;&#24615;&#36164;&#26009;</h2>',
      '      <p>&#22836;&#20687;&#21644;&#29992;&#25143;&#21517;&#20250;&#20445;&#23384;&#22312;&#24403;&#21069;&#27983;&#35272;&#22120;&#12290;</p>',
      '    </div>',
      '  </div>',
      '  <div class="profile-modal__body">',
      '    <label class="profile-modal__field">',
      '      <span>&#29992;&#25143;&#21517;&#31216;</span>',
      '      <input type="text" maxlength="28" autocomplete="off" data-profile-name placeholder="YFGUG">',
      '    </label>',
      '    <label class="profile-modal__field">',
      '      <span>&#22836;&#20687;&#38142;&#25509;</span>',
      '      <input type="url" data-profile-avatar placeholder="/img/avatar.svg">',
      '    </label>',
      '    <label class="profile-modal__file">',
      '      <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-profile-file>',
      '      <i class="fas fa-image"></i>',
      '      <span>&#36873;&#25321;&#26412;&#22320;&#22836;&#20687;</span>',
      '    </label>',
      '    <div class="profile-modal__hint">&#26412;&#22320;&#22270;&#29255;&#20250;&#33258;&#21160;&#35009;&#20999;&#24182;&#21387;&#32553;&#65292;&#19981;&#20250;&#19978;&#20256;&#21040;&#26381;&#21153;&#22120;&#12290;</div>',
      '  </div>',
      '  <div class="profile-modal__actions">',
      '    <button type="button" class="profile-modal__button profile-modal__button--ghost" data-profile-action="reset">&#24674;&#22797;&#40664;&#35748;</button>',
      '    <button type="button" class="profile-modal__button" data-profile-close>&#21462;&#28040;</button>',
      '    <button type="button" class="profile-modal__button profile-modal__button--primary" data-profile-action="save">&#20445;&#23384;</button>',
      '  </div>',
      '</section>'
    ].join('')

    modal.addEventListener('click', function (event) {
      if (event.target.closest('[data-profile-close]')) {
        closeProfileModal()
        return
      }

      var action = event.target.closest('[data-profile-action]')
      if (!action) return

      if (action.getAttribute('data-profile-action') === 'reset') {
        safeRemove(PROFILE_KEY)
        applyProfile(DEFAULT_PROFILE)
        syncProfileModal(DEFAULT_PROFILE)
        notifyProfile('已恢复默认资料')
        return
      }

      if (action.getAttribute('data-profile-action') === 'save') {
        var nextProfile = normalizeProfile({
          name: modal.querySelector('[data-profile-name]').value,
          avatar: modal.querySelector('[data-profile-avatar]').value
        })

        if (storeProfile(nextProfile)) {
          applyProfile(nextProfile)
          closeProfileModal()
          notifyProfile('个性资料已保存')
        } else {
          notifyProfile('保存失败，可能是图片太大了')
        }
      }
    })

    modal.querySelector('[data-profile-avatar]').addEventListener('input', function () {
      var preview = modal.querySelector('[data-profile-preview]')
      if (preview) preview.src = cleanAvatarValue(this.value)
    })

    modal.querySelector('[data-profile-name]').addEventListener('input', function () {
      var currentName = modal.querySelector('[data-profile-current-name]')
      if (currentName) currentName.textContent = cleanProfileName(this.value)
    })

    modal.querySelector('[data-profile-file]').addEventListener('change', function () {
      var file = this.files && this.files[0]
      readAvatarFile(file, function (avatar) {
        var avatarInput = modal.querySelector('[data-profile-avatar]')
        var preview = modal.querySelector('[data-profile-preview]')
        if (avatarInput) avatarInput.value = avatar
        if (preview) preview.src = avatar
        notifyProfile('头像已读取，点击保存生效')
      })
    })

    if (!profileKeyBound) {
      profileKeyBound = true
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') closeProfileModal()
      })
    }

    document.body.appendChild(modal)
    return modal
  }


  return openProfileModal
}
