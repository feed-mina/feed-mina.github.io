(() => {
  const gallery = document.querySelector("[data-pb-gallery]");
  if (!gallery) return;

  const images = [...gallery.querySelectorAll("[data-room]")];
  const label = gallery.querySelector("[data-pb-room]");
  const controls = gallery.querySelector("[data-pb-controls]");
  const toggle = gallery.querySelector("[data-pb-toggle]");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let active = 0;
  let running = !motion.matches;
  let visible = false;
  let timer;

  function show(index) {
    const next = (index + images.length) % images.length;
    images[active].hidden = true;
    images[next].hidden = false;
    label.textContent = images[next].dataset.room;
    active = next;
  }

  function updatePlayback() {
    window.clearInterval(timer);
    toggle.textContent = running ? "일시정지" : "재생";
    if (running && visible && !document.hidden) {
      timer = window.setInterval(() => {
        const next = (active + 1) % images.length;
        if (!images[next].complete) return;
        const loaded = images
          .slice(next).concat(images.slice(0, next))
          .find(image => image.complete && image.naturalWidth > 0);
        if (loaded) show(images.indexOf(loaded));
      }, 2000);
    }
  }

  function move(offset) {
    show(active + offset);
    updatePlayback();
  }

  function updateVisibility(inView) {
    visible = inView;
    if (visible) images.forEach(image => { image.loading = "eager"; });
    updatePlayback();
  }

  gallery.querySelector("[data-pb-previous]").addEventListener("click", () => move(-1));
  gallery.querySelector("[data-pb-next]").addEventListener("click", () => move(1));
  toggle.addEventListener("click", () => {
    running = !running;
    updatePlayback();
  });
  motion.addEventListener("change", event => {
    running = !event.matches;
    updatePlayback();
  });
  document.addEventListener("visibilitychange", updatePlayback);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => updateVisibility(entry.isIntersecting));
    observer.observe(gallery);
  } else {
    updateVisibility(true);
  }
  controls.hidden = false;
  updatePlayback();
})();
