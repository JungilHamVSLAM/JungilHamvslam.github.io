// Keep the existing posters until a teaser enters the viewport.
(() => {
  const videos = document.querySelectorAll('.publication-video');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const states = new Map();

  const update = (video) => {
    const state = states.get(video);
    if (state.visible && !video.src && video.dataset.src) {
      video.src = video.dataset.src;
    }
    if (state.visible && !document.hidden && !reducedMotion.matches && !state.pausedByUser) {
      video.play().catch(() => {}); // The poster and controls remain if autoplay is blocked.
    } else {
      video.pause();
    }
  };

  videos.forEach((video) => {
    const state = { visible: false, pausedByUser: false };
    states.set(video, state);
    video.muted = true;
    video.addEventListener('pause', () => {
      if (state.visible && !document.hidden && !reducedMotion.matches) {
        state.pausedByUser = true;
      }
    });
    video.addEventListener('play', () => { state.pausedByUser = false; });
    video.addEventListener('error', () => {
      // Leave the original still image in place if the file cannot be loaded.
      state.pausedByUser = true;
      delete video.dataset.src;
      video.removeAttribute('src');
      video.controls = false;
      video.load();
    });
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        states.get(target).visible = isIntersecting;
        update(target);
      });
    }, { threshold: 0.1 });
    videos.forEach((video) => observer.observe(video));
  } else {
    videos.forEach((video) => {
      states.get(video).visible = true;
      update(video);
    });
  }

  const updateAll = () => videos.forEach(update);
  document.addEventListener('visibilitychange', updateAll);
  reducedMotion.addEventListener('change', updateAll);
})();
