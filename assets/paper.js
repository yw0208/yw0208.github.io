(() => {
  const {text, onChange} = siteLanguage;
  const icons = {
    expand: 'M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6',
    close: 'm6 6 12 12M18 6 6 18',
    zoomIn: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 5 6 6M7 10h6m-3-3v6',
    zoomOut: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 5 6 6M7 10h6',
    copy: 'M9 9h11v12H9zM15 6V3H4v12h2',
    check: 'm4 12 5 5L20 6',
    previous: 'M20 12H4m7-7-7 7 7 7',
    next: 'M4 12h16m-7-7 7 7-7 7'
  };

  function icon(name) {
    return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
  }

  function button(label, content, action) {
    const el = document.createElement('button');
    el.type = 'button';
    if (label) onChange(() => el.setAttribute('aria-label', label()));
    el.innerHTML = content;
    el.addEventListener('click', action);
    return el;
  }

  function enableFigures() {
    if (!window.HTMLDialogElement) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'image-dialog';
    onChange(() => dialog.setAttribute('aria-label', text('Expanded figure', '查看大图')));
    dialog.innerHTML = '<div class="image-tools"></div><div class="image-view" tabindex="0"><img alt=""></div>';
    document.body.append(dialog);
    const view = dialog.querySelector('.image-view');
    const large = view.querySelector('img');
    const zoomLabel = () => view.classList.contains('zoomed') ? text('Zoom out', '缩小') : text('Zoom in', '放大');
    const zoom = button(zoomLabel, icon('zoomIn'), () => setZoom(!view.classList.contains('zoomed')));
    dialog.querySelector('.image-tools').append(zoom, button(() => text('Close', '关闭'), icon('close'), () => dialog.close()));

    function setZoom(active, x = .5, y = .5) {
      view.classList.toggle('zoomed', active);
      zoom.setAttribute('aria-label', zoomLabel());
      zoom.innerHTML = icon(active ? 'zoomOut' : 'zoomIn');
      view.scrollLeft = x * view.scrollWidth - view.clientWidth / 2;
      view.scrollTop = y * view.scrollHeight - view.clientHeight / 2;
    }

    large.addEventListener('click', event => {
      if (view.classList.contains('zoomed')) return setZoom(false);
      // Locate the click within the contained image, excluding the surrounding space.
      const scale = Math.min(view.clientWidth / large.naturalWidth, view.clientHeight / large.naturalHeight);
      const x = .5 + (event.offsetX - view.clientWidth / 2) / (scale * large.naturalWidth);
      const y = .5 + (event.offsetY - view.clientHeight / 2) / (scale * large.naturalHeight);
      if (x < 0 || x > 1 || y < 0 || y > 1) dialog.close();
      else setZoom(true, x, y);
    });
    dialog.addEventListener('click', event => {
      if (event.target === dialog || event.target === view) dialog.close();
    });
    document.querySelectorAll('.paper-main img').forEach(image => {
      const expand = button(() => text('Expand figure: ', '查看大图，') + image.alt, icon('expand'), () => {
        large.src = image.currentSrc || image.src;
        large.alt = image.alt;
        dialog.showModal();
        setZoom(false);
      });
      expand.className = 'expand-figure';
      expand.setAttribute('aria-haspopup', 'dialog');
      image.replaceWith(expand);
      expand.prepend(image);
    });
  }

  function enableCitation() {
    const heading = document.querySelector('#BibTeX h2');
    const code = document.querySelector('#BibTeX code');
    const row = document.createElement('div');
    row.className = 'citation-heading';
    let reset;
    function resetCopy() {
      clearTimeout(reset);
      copy.innerHTML = icon('copy') + text('Copy BibTeX', '复制 BibTeX');
    }
    const copy = button(null, '', async () => {
      let copied = false;
      try {
        await navigator.clipboard.writeText(code.textContent);
        copied = true;
      } catch {
        // A local file or an insecure origin may not expose the Clipboard API.
        const selection = window.getSelection();
        selection.selectAllChildren(code);
        copied = document.execCommand('copy');
        if (copied) selection.removeAllRanges();
      }
      copy.innerHTML = copied ? icon('check') + text('Copied', '已复制') : text('Select & copy', '请手动复制');
      clearTimeout(reset);
      reset = setTimeout(resetCopy, 2200);
    });
    copy.className = 'copy-citation';
    onChange(resetCopy);
    copy.setAttribute('aria-live', 'polite');
    heading.replaceWith(row);
    row.append(heading, copy);
  }

  function enableGallery(gallery) {
    const slides = [...gallery.querySelectorAll('video')];
    const controls = document.createElement('div');
    controls.className = 'gallery-controls';
    controls.setAttribute('role', 'group');
    onChange(() => controls.setAttribute('aria-label', text('Comparison videos', '对比视频')));
    let current = 0;
    const choices = slides.map((slide, i) => {
      const choice = button(() => text('Show example ', '查看示例 ') + (i + 1), String(i + 1), () => show(i));
      choice.setAttribute('aria-controls', slide.id);
      return choice;
    });
    const prev = button(() => text('Previous example', '上一个示例'), icon('previous'), () => show(current - 1));
    const next = button(() => text('Next example', '下一个示例'), icon('next'), () => show(current + 1));
    prev.className = next.className = 'step';
    controls.append(prev, ...choices, next);
    gallery.after(controls);
    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.hidden = i !== current;
        if (slide.hidden) choices[i].removeAttribute('aria-current');
        else choices[i].setAttribute('aria-current', 'true');
      });
    }
    controls.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      show(current + (event.key === 'ArrowRight' ? 1 : -1));
      choices[current].focus();
    });
    function showLinkedVideo() {
      const index = slides.findIndex(video => '#' + video.id === location.hash);
      if (index < 0) return;
      show(index);
      gallery.scrollIntoView({ block: 'center' });
    }
    show(0);
    showLinkedVideo();
    window.addEventListener('hashchange', showLinkedVideo);
  }

  function enablePlayback() {
    if (!window.IntersectionObserver) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const visible = new Set();
    const pausedByUser = new WeakSet();
    const videos = document.querySelectorAll('.paper-main video');
    function update(video) {
      if (!visible.has(video) || document.hidden || video.hidden) {
        if (!video.paused) video.pause();
      } else if (video.hasAttribute('data-autoplay') && !reduced.matches && !pausedByUser.has(video)) {
        video.play().catch(() => { /* Native controls remain available. */ });
      }
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= .18) visible.add(entry.target);
        else visible.delete(entry.target);
        update(entry.target);
      }
    }, { threshold: .18 });
    for (const video of videos) {
      video.addEventListener('pause', () => {
        if (visible.has(video) && !document.hidden && !video.hidden && !reduced.matches) {
          pausedByUser.add(video);
        }
      });
      video.addEventListener('play', () => pausedByUser.delete(video));
      observer.observe(video);
    }
    document.addEventListener('visibilitychange', () => visible.forEach(update));
    reduced.addEventListener('change', () => {
      for (const video of visible) {
        if (reduced.matches && video.hasAttribute('data-autoplay') && !video.paused) video.pause();
        else update(video);
      }
    });
  }

  enableFigures();
  enableCitation();
  document.querySelectorAll('.gallery').forEach(enableGallery);
  enablePlayback();
})();
