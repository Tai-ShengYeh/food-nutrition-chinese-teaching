// Mobile video is too small for native subtitle text. Keep the VTT cues
// on the media timeline and display the selected text below the picture.
(() => {
  const track = document.querySelector('video track[srclang="vi"]').track;
  const narrow = matchMedia('(max-width: 720px)');
  const bar = document.querySelector('.mobile-sub');
  const button = bar.querySelector('button');
  const words = bar.querySelector('span');
  function paint() {
    words.textContent = Array.from(track.activeCues || [], cue => cue.text).join(' ');
  }
  function update() {
    const on = button.getAttribute('aria-pressed') === 'true';
    bar.hidden = !narrow.matches;
    words.hidden = !on;
    track.mode = !on ? 'disabled' : narrow.matches ? 'hidden' : 'showing';
    paint();
  }
  button.onclick = () => {
    button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
    update();
  };
  track.addEventListener('cuechange', paint);
  narrow.addEventListener('change', update);
  update();
})();
