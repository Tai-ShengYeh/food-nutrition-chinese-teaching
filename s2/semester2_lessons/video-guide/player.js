// Stops are placed in the silence between sentences in the published MP4.
const $ = selector => document.querySelector(selector);
const video = $('video');
const stops = [...document.querySelectorAll('section[data-stop]')];
const seen = new Set();
let active = video ? 'movie' : $('section').id;

function show(id) {
  active = id;
  if (id !== 'movie') video?.pause();
  document.querySelectorAll('section').forEach(el => el.hidden = el.id !== id);
  document.querySelectorAll('nav button').forEach(el => {
    el.setAttribute('aria-current', String(el.dataset.page === id));
  });
  window.scrollTo(0, 0);
  if (id === 'movie') {
    video.play().catch(() => {}); // The native controls remain available.
  } else {
    const title = $('#' + id + ' h2');
    title.tabIndex = -1;
    title.focus({preventScroll:true});
  }
}

function checkTime() {
  if (active !== 'movie' || video.paused || video.seeking) return;
  for (const step of stops) {
    if (seen.has(step) || video.currentTime < Number(step.dataset.stop)) continue;
    seen.add(step);
    step.dispatchEvent(new Event('guidepause'));
    show(step.id);
    break;
  }
}
video?.addEventListener('seeked', () => {
  for (const step of stops) {
    const delta = video.currentTime - Number(step.dataset.stop);
    if (delta < -.5) seen.delete(step);
    if (delta > .55) seen.add(step);
  }
  checkTime();
});
video?.addEventListener('timeupdate', checkTime);
video?.addEventListener('play', () => {
  if (active !== 'movie') video.pause();
});
video?.addEventListener('ended', () => seen.clear());
document.querySelectorAll('[data-page]').forEach(button => {
  button.onclick = () => show(button.dataset.page);
});

// Match the course's keyboard controls even while the frame has focus.
if (window.parent !== window && !document.body.hasAttribute('data-review')) {
  window.addEventListener('message', event => {
    if (event.source === parent && event.origin === location.origin && event.data === 'guide-pause') video?.pause();
  });
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    if (!['ArrowRight','ArrowLeft','PageDown','PageUp','t','T','h','H'].includes(event.key)) return;
    event.preventDefault();
    parent.postMessage({guideKey:event.key}, location.origin);
  });
}
document.querySelectorAll('.check').forEach(check => {
  const choices = check.querySelectorAll('button[data-right]');
  const feedback = check.querySelectorAll('.feedback');
  function clear() {
    choices.forEach(button => button.removeAttribute('aria-pressed'));
    feedback.forEach(item => item.hidden = true);
  }
  check.closest('section').addEventListener('guidepause', clear);
  choices.forEach(button => {
    button.onclick = () => {
      clear();
      button.setAttribute('aria-pressed', 'true');
      feedback[button.dataset.right === 'true' ? 0 : 1].hidden = false;
    };
  });
});
document.querySelectorAll('.choices').forEach(row => {
  row.addEventListener('click', event => {
    if (!event.target.closest('button')) return;
    const footer = row.closest('section').querySelector('footer');
    if (footer.getBoundingClientRect().bottom > innerHeight) footer.scrollIntoView({block:'nearest'});
  });
});
