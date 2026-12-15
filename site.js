(() => {
  const $ = (s, root = document) => root.querySelector(s)
  const all = (s, root = document) => [...root.querySelectorAll(s)]
  const home = document.body.dataset.home
  const url = new URL(location.href)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  if (home === 'design' && location.hash === '#engineering') {
    location.replace('index.html')
    return
  }
  if (!home && url.searchParams.get('mode') === 'engineering') {
    all('a.home').forEach(a => a.href = a.getAttribute('href').replace('design.html', 'index.html'))
    all('.cvl').forEach(a => a.href = 'CV_Ying_Lu_Engineering.pdf')
    const next = $('.nextp')
    next.href = next.dataset.engineering + '.html?mode=engineering'
    $('b', next).textContent = next.dataset.label + ' →'
  }
  if (home) {
    const buttons = all('.filters button')
    // The preview button is a sibling of the project link, including on touch screens.
    const addPreview = sample => {
      const card = sample.closest('.card')
      const box = document.createElement('div')
      box.className = 'tile' + (card.classList.contains('big') ? ' featured' : '')
      card.before(box)
      box.append(card)
      const btn = document.createElement('button')
      box.append(btn)
      const video = $('video',sample)
      const label = $('h3',card).textContent
      let pinned = false
      let hovered = false
      const show = () => {
        const open = pinned || hovered
        box.classList.toggle('reveal',open)
        btn.textContent = pinned ? '↶ Sketch' : video ? '▷ Preview' : '＋ Preview'
        btn.setAttribute('aria-label', (pinned ? 'Show sketch for ' : 'Preview ') + label)
        btn.setAttribute('aria-pressed',String(pinned))
        if (!video) return
        if (!open) {
          video.pause()
          video.classList.remove('playing')
        } else if (pinned || !reduced.matches) {
          if (video.ended || pinned) video.currentTime = 0
          video.play().catch(() => video.classList.remove('playing'))
        }
      }
      if (video) video.onplaying = () => video.classList.add('playing')
      btn.onclick = () => { pinned = !pinned; hovered = false; show() }
      box.onpointerenter = e => {
        if (e.pointerType === 'mouse' && !reduced.matches && !pinned) {
          hovered = true
          show()
        }
      }
      box.onpointerleave = () => { if (hovered) { hovered = false; show() } }
      show()
    }
    all('.sample').forEach(addPreview)
    const grid = $('.grid')
    const more = $('#archive .more')
    const archive = all('.mcard',more)
    const projects = all('[data-cat]')
    const total = document.createElement('span')
    total.className = 'result-count'
    total.setAttribute('role','status')
    $('.filters').append(total)
    const tablet = matchMedia('(max-width:860px)')
    const updateLead = () => {
      const first = $('.lead,.odd-lead',grid)
      if(first) first.classList.toggle('wide',first.classList.contains(tablet.matches?'odd-lead':'lead'))
    }
    tablet.addEventListener('change',updateLead)
    const filter = (button, update) => {
      const key = button.dataset.f
      const filtered = key !== 'all'
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)))
      // Keep one copy of each link and illustration, including its preview state.
      archive.forEach(card => {
        if (filtered === card.classList.contains('card')) return
        const art = card.firstElementChild
        art.classList.toggle('ph', !filtered)
        art.classList.toggle('art', filtered)
        card.classList.toggle('mcard', !filtered)
        card.classList.toggle('card', filtered)
        if (filtered) {
          const details = $('.details',card).content.cloneNode(true)
          const sample = $('.sample',details)
          if (sample) art.append(sample)
          card.append(details)
          grid.append(card)
          if (sample) addPreview(sample)
        } else {
          const tile = card.closest('.tile')
          $('video',art)?.pause()
          $('.sample',art)?.remove()
          $('.txt',card).remove()
          tile?.remove()
          more.append(card)
        }
      })
      const results = []
      projects.forEach(card => {
        const cell = card.closest('.tile') || card
        const hide = filtered && !card.dataset.cat.split(' ').includes(key)
        cell.hidden = hide
        cell.classList.remove('lead','pair','warm','odd-lead','wide')
        if (hide) {
          const pin = $('button[aria-pressed=true]',cell)
          if (pin) pin.click()
          $('video',card)?.pause()
        } else if (filtered) results.push(cell)
      })
      const count = results.length
      results.forEach((cell,i) => {
        // Avoid a single undersized card left over at the end of the grid.
        cell.classList.toggle('lead', count%3===1 && count>4 && i===0)
        cell.classList.toggle('odd-lead', count%2===1 && i===0)
        cell.classList.toggle('pair', count===4 || (count%3===2 && i<2))
        cell.classList.toggle('warm', i%4===1 || i%4===2)
      })
      updateLead()
      total.textContent = filtered ? count + (count===1?' project':' projects') : ''
      $('#archive').hidden = filtered
      document.body.classList.toggle('filtered',filtered)
      if (update) {
        key === 'all' ? url.searchParams.delete('filter') : url.searchParams.set('filter', key)
        url.hash = 'work'
        try { history.replaceState(null, '', url) } catch {}
      }
    }
    buttons.forEach(b => b.onclick = () => filter(b,true))
    filter(buttons.find(b => b.dataset.f === url.searchParams.get('filter')) || buttons[0], false)

  }
  const visible = new IntersectionObserver(entries => entries.forEach(({target,isIntersecting}) => {
    if (target.tagName === 'VIDEO') {
      if (!isIntersecting) target.pause()
      else if (!reduced.matches) target.play().catch(()=>{})
    } else if (isIntersecting) {
      target.classList.add('on')
      visible.unobserve(target)
    }
  }))
  all('.art,.ph').forEach(el => visible.observe(el))
  all('.content video[loop]').forEach(v => {
    v.controls = true
    v.pause()
    visible.observe(v)
  })
  all('.vplay').forEach(a => a.onclick = e => {
    e.preventDefault()
    const v = $('#demo video')
    v.scrollIntoView({block:'center'})
    v.play().catch(()=>v.focus())
  })
  const demo = $('#demo video')
  if (demo) {
    const preview = document.createElement('button')
    preview.className = 'clip'
    preview.textContent = '▷ 5-second preview'
    $('#demo figcaption').append(preview)
    preview.onclick = () => {
      const dialog = document.createElement('dialog')
      dialog.className = 'zoom'
      dialog.setAttribute('aria-label','Short demo')
      dialog.innerHTML = '<button aria-label="Close preview">×</button><video controls muted playsinline></video>'
      const video = $('video',dialog)
      video.style.cssText = 'display:block;width:min(92vw,840px);max-height:86dvh;background:#17161c'
      video.src = demo.poster.replace(/\.jpg$/,'.mp4')
      demo.pause()
      document.body.append(dialog)
      dialog.onclose = () => { video.pause(); dialog.remove() }
      $('button',dialog).onclick = () => dialog.close()
      dialog.showModal()
      video.play().catch(()=>video.focus())
    }
  }
  const article = $('article.content')
  if (article) {
    const headings = all(':scope > h2',article)
    if (headings.length >= 3) {
      const nav = document.createElement('nav')
      nav.className = 'chapters'
      nav.setAttribute('aria-label','In this project')
      headings.forEach((h,i) => {
        h.id ||= 'part-' + (i+1)
        const a = document.createElement('a')
        a.href = '#' + h.id
        a.textContent = h.textContent
        nav.append(a)
      })
      article.before(nav)
    }
    all('.fig .it img,.cd .ci img,.ptop img', article).forEach(img => {
      if (img.closest('button,a')) return
      img.tabIndex = 0
      img.setAttribute('role','button')
      const description = img.alt || img.closest('figure')?.querySelector('figcaption')?.textContent || $('h1').textContent
      img.setAttribute('aria-label','Enlarge ' + description)
      img.onkeydown = e => { if (['Enter',' '].includes(e.key)) { e.preventDefault(); img.click() } }
      img.onclick = () => {
        const d = document.createElement('dialog')
        d.className = 'zoom'
        d.setAttribute('aria-label',description)
        d.innerHTML = '<button aria-label="Close image">×</button><img alt="">'
        $('img',d).src = img.currentSrc || img.src
        $('img',d).alt = description
        d.onclick = () => d.close()
        d.onclose = () => d.remove()
        document.body.append(d)
        d.showModal()
      }
    })
  }
  const lab = $('#lab')
  if (lab) {
    lab.innerHTML = `<div class="plot"><span>High arousal</span><span>Low arousal</span><i></i></div>
      <div><small>Interactive redesign · simulated input</small><h3>Operator override</h3>
      <label>Valence <output></output><input type="range" min="-100" max="100" value="36"></label>
      <label>Arousal <output></output><input type="range" min="-100" max="100" value="48"></label>
      <button>Reset to neutral</button></div>`
    const sliders = all('input',lab)
    const update = () => {
      const [x,y] = sliders.map(s => Number(s.value))
      Object.assign($('i',lab).style,{left:50+x/2+'%',top:50-y/2+'%'})
      all('output',lab).forEach((o,i) => o.value = (sliders[i].value/100).toFixed(2))
    }
    sliders.forEach(s => s.oninput = update)
    $('button',lab).onclick = () => { sliders.forEach(s => s.value = 0); update() }
    update()
  }
})()
