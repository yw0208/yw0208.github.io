(() => {
  const links = [...document.querySelectorAll('#nav a')];
  const sections = links.map(link => document.querySelector(link.hash));
  function markSection() {
    let current = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= innerHeight * .3) current = i;
    });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = sections.length - 1;
    if (links[current].hasAttribute('aria-current')) return;
    links.forEach(link => link.removeAttribute('aria-current'));
    links[current].setAttribute('aria-current', 'location');
  }
  addEventListener('scroll', markSection, {passive: true});
  addEventListener('resize', markSection);
  siteLanguage.onChange(markSection);

  const filters = document.querySelectorAll('.filters button');
  const projects = document.querySelectorAll('.project');
  function filterProjects(button) {
    const topic = button.dataset.topic;
    filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
    projects.forEach(project => {
      project.hidden = !!topic && !project.dataset.topics.split(' ').includes(topic);
    });
  }
  filters.forEach(button => button.addEventListener('click', () => filterProjects(button)));
  document.querySelector('#highlights a[href="#projects"]').addEventListener('click', () => filterProjects(filters[0]));
  addEventListener('hashchange', () => {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('.project[hidden]')) {
      filterProjects(filters[0]);
      target.scrollIntoView();
    }
  });

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  function updatePreview(video) {
    const automatic = !reduce.matches && !navigator.connection?.saveData;
    if (document.hidden || !visible.has(video) || video.dataset.manual === 'paused' ||
        (!automatic && video.dataset.manual !== 'play')) {
      video.pause();
    } else {
      video.play().catch(() => {});
    }
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({target, intersectionRatio}) => {
      if (intersectionRatio >= .2) visible.add(target);
      else visible.delete(target);
      updatePreview(target);
    });
  }, {threshold: .2});
  reduce.addEventListener('change', () => visible.forEach(updatePreview));
  document.addEventListener('visibilitychange', () => visible.forEach(updatePreview));
  document.querySelectorAll('.highlight').forEach(card => {
    const video = card.querySelector('video');
    const control = card.querySelector('.playback');
    function sync() {
      const title = card.querySelector('h3').textContent;
      control.classList.toggle('playing', !video.paused);
      control.setAttribute('aria-label', siteLanguage.text(
        (video.paused ? 'Play ' : 'Pause ') + title + ' preview',
        (video.paused ? '播放' : '暂停') + title + '预览'
      ));
    }
    control.addEventListener('click', () => {
      if (video.paused) {
        video.dataset.manual = 'play';
        video.play().catch(sync);
      } else {
        video.dataset.manual = 'paused';
        video.pause();
      }
    });
    video.addEventListener('play', sync);
    video.addEventListener('pause', sync);
    siteLanguage.onChange(sync);
    observer.observe(video);
  });
})();
