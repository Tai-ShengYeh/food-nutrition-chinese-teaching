// W15 only. Keep the course player, controls, captions, downloads and score system.
(() => {
  'use strict';
  const root = document.querySelector('#video');
  const video = root?.querySelector('video');
  if (!video) return;

  // The older 102-second recording uses the same names but different cue times.
  if (location.protocol !== 'file:') {
    const version = '?v=katie-87';
    video.poster += version;
    for (const asset of video.querySelectorAll('source, track')) asset.src += version;
    for (const link of root.querySelectorAll('.animation-downloads a')) link.href += version;
    video.load();
  }

  // Times fall in the quiet gaps before the next scene. The oral activity follows the ending.
  const stops = [
    {
      at: 16.55, from: 8.2, label: '猜一猜',
      title: '在台北萬華，走路可以連逛幾個夜市？',
      vi: 'Ở Vạn Hoa, Đài Bắc, bạn có thể đi bộ qua mấy chợ đêm liên tiếp?',
      tip: '先舉手選 A、B 或 C，再聽導遊怎麼說。',
      choices: ['一個', '三個', '十個']
    },
    {
      at: 36.35, from: 26.66, label: '抓大意',
      title: '哪一句最能說出「老味道」這一段的大意？',
      vi: 'Câu nào nêu đúng ý chính của đoạn nói về hương vị xưa?',
      tip: '先和同學說一句，再選最接近的答案。',
      choices: ['夜市有賣胡椒餅。', '我最愛吃蚵仔煎。', '老小吃記錄了人們的生活故事。'],
      answer: 2,
      feedback: ['胡椒餅是其中一個例子。這幾種小吃有什麼共同點？', '這是個人的喜好。想想看，導遊為什麼說「好幾十年」？', '答對了！小吃的名字是例子。「老味道記錄生活故事」能說明整段。']
    },
    {
      at: 65.75, from: 56.45, label: '聽口感',
      title: '哪一句在說蚵仔煎的口感？',
      vi: 'Câu nào tả cảm giác khi nhai món hàu chiên trứng?',
      tip: '想一想，咬下去是什麼感覺？',
      choices: ['吃起來軟軟的。', '用平底鍋煎熟。', '材料有蚵仔和蛋。'],
      answer: 0,
      feedback: ['答對了！「軟軟的」是口感。換一道小吃，你會說「脆脆的」還是「QQ 的」？', '「煎熟」是做法。再找找看，哪一句在說吃進嘴裡的感覺？', '蚵仔和蛋是材料。哪一句可以接在「吃起來」後面？']
    },
    {
      at: 87, from: 75.74, label: '換你說',
      title: '換你介紹家鄉小吃！',
      vi: 'Hãy giới thiệu một món ăn quê bạn. Nói trước, rồi đổi vai với bạn cùng lớp.',
      tip: '兩人一組。一個人介紹，另一個人聽完再回問。'
    }
  ];
  const $ = selector => root.querySelector(selector);
  const time = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  root.classList.add('night');
  const nav = document.querySelector('.nav a[href="#video"]');
  if (nav) nav.textContent = '🎬 互動影片';
  $('h2').textContent = '夜市小導遊';
  $('h2').insertAdjacentHTML('afterend', `
    <label class="night-toggle"><input type="checkbox" checked> 自動停下練習</label>`);
  const toggle = $('.night-toggle input');
  const intro = $('.lead');
  const guide = '跟著導遊逛萬華。途中停三次，片尾換你說。';
  intro.textContent = guide;
  video.insertAdjacentHTML('afterend', `
    <div class="night-panel" hidden></div>
    <p class="night-result" role="status"></p>
    <div class="night-stops" role="group" aria-label="直接選擇練習">
      ${stops.map((s,i) => `<button type="button" data-stop="${i}"><span>${time(s.at)}</span>${s.label}</button>`).join('')}
    </div>`);
  const panel = $('.night-panel');
  const result = $('.night-result');
  const links = [...root.querySelectorAll('[data-stop]')];
  let current = -1;
  let guess = null;
  let previous = 0;
  let frame;
  function mark(i, done) {
    links[i].classList.toggle('night-done', done);
    links[i].querySelector('span').textContent = (done ? '✓ ' : '') + time(stops[i].at);
  }
  function displayResult() {
    const t = video.currentTime;
    const reveal = current < 0 && guess !== null && t >= 21.25 && t < 26.66;
    const message = reveal ? (guess === 1 ? '猜對了！' : '你猜的是「' + stops[0].choices[guess] + '」。') +
      '萬華有三個夜市可以連著逛。' : '';
    if (result.textContent !== message) result.textContent = message;
  }
  function showVideo() {
    current = -1;
    links.forEach(b => b.removeAttribute('aria-current'));
    panel.hidden = true;
    video.hidden = false;
    video.focus({preventScroll:true});
  }
  function playFrom(t) {
    showVideo();
    // Normal continuation needs no seek, even on hosts without byte-range support.
    if (t !== undefined) video.currentTime = t;
    previous = video.currentTime;
    displayResult();
    video.play().catch(() => { if (video.paused && current < 0) result.textContent = '請按播放鍵繼續。'; });
  }
  function talk() {
    const host = $('.night-talk');
    let merged = false, role = 0;
    function update() {
      host.innerHTML = `
        <div class="night-modes">
          <button type="button" aria-pressed="${!merged}">W15 小吃介紹</button>
          <button type="button" aria-pressed="${merged}">W15＋16 比較</button>
        </div>
        <div class="night-lines">${merged ?
          '<p>台灣的市場＿＿，但是我家鄉的市場＿＿。</p><p>我家鄉的市場有＿＿，吃起來＿＿。</p>' :
          '<p>它叫＿＿，是＿＿的小吃。吃起來＿＿。</p><p>我推薦給＿＿，因為＿＿。</p>'}</div>
        <p class="night-peer" aria-live="polite">${role ? '換 B 說，A 聽。' : '先由 A 說，B 聽。'}${merged ? '聽的人問「兩個市場哪裡不一樣？」' : '聽的人問「你為什麼推薦它？」'}</p>
        <div class="night-tools"><button type="button" data-hide>藏起句型</button>
        <button type="button" data-swap>交換角色</button>
        <button type="button" class="night-primary" data-finish>說完了</button></div>`;
      host.querySelectorAll('.night-modes button').forEach((b,i) => b.onclick = () => {
        merged = Boolean(i); update(); host.querySelectorAll('.night-modes button')[i].focus({preventScroll:true});
      });
      $('[data-hide]').onclick = e => {
        const lines = $('.night-lines');
        const hide = lines.classList.toggle('covered');
        lines.setAttribute('aria-hidden', String(hide));
        e.currentTarget.textContent = hide ? '顯示句型' : '藏起句型';
      };
      $('[data-swap]').onclick = () => {
        const hidden = $('.night-lines').classList.contains('covered');
        role = 1 - role; update();
        if (hidden) $('[data-hide]').click();
        $('[data-swap]').focus({preventScroll:true});
      };
      $('[data-finish]').onclick = () => {
        mark(3,true);
        host.innerHTML = `<p class="night-lines" tabindex="-1">${merged ?
          '接著不看紙，把兩句話說給老師聽。老師簽名後，再寫下剛才說的句子。' :
          '拿出通關單，把名字、材料、做法、味道、推薦各寫成一句。記得說明推薦的原因。'}</p>
          <div class="night-tools"><button type="button" data-again>再練口說</button>
          <a href="#read">回課文找線索</a></div>`;
        $('.night-lines').focus({preventScroll:true});
        $('[data-again]').onclick = () => { update(); $('.night-modes button').focus(); };
      };
    }
    update();
  }
  function openStop(i) {
    video.pause();
    if (document.fullscreenElement === video) document.exitFullscreen().catch(() => {});
    if (video.webkitDisplayingFullscreen) video.webkitExitFullscreen?.();
    const s = stops[i];
    current = i;
    video.hidden = true;
    result.textContent = '';
    links.forEach((b,k) => b.setAttribute('aria-current', k === i ? 'step' : 'false'));
    panel.hidden = false;
    panel.innerHTML = `
      <div class="night-step"><strong>${i+1} / 4　${s.label}</strong>
      <button type="button" data-replay>↶ 再聽這段</button></div>
      <h3 tabindex="-1">${s.title}</h3>
      <p>${s.tip}</p>
      <details><summary lang="vi">Gợi ý tiếng Việt</summary><p lang="vi">${s.vi}</p></details>
      ${s.choices ? `<div class="night-choices">${s.choices.map((choice,k) =>
        `<button type="button" aria-pressed="false"><b>${'ABC'[k]}</b>${choice}</button>`).join('')}</div>
        <p class="night-fb" role="status"></p>` : '<div class="night-talk"></div>'}
      <div class="night-next"><button type="button" data-resume>${i === 3 ? '從頭再看' : '先跳過，繼續播放'}</button></div>`;
    const next = $('[data-resume]');
    next.onclick = () => {
      if (i === 3) {
        guess = null; links.forEach((_,k) => mark(k,false)); playFrom(0);
      } else playFrom(video.currentTime >= s.at && video.currentTime < s.at + .8 ? undefined : s.at + .25);
    };
    $('[data-replay]').onclick = () => {
      toggle.checked = true; intro.textContent = guide;
      playFrom(s.from);
    };
    if (s.choices) {
      const options = [...panel.querySelectorAll('.night-choices button')];
      options.forEach((b,k) => b.onclick = () => {
        options.forEach(option => option.setAttribute('aria-pressed',String(option === b)));
        const ok = i === 0 || k === s.answer;
        const fb = $('.night-fb');
        if (i === 0) guess = k;
        fb.textContent = i === 0 ? '你猜「' + s.choices[k] + '」。聽聽下一句，看看猜對了嗎？' : s.feedback[k];
        fb.classList.toggle('retry',!ok);
        next.classList.toggle('night-primary',ok);
        next.textContent = ok ? (i === 0 ? '聽答案' : '繼續播放') : '先跳過，繼續播放';
        mark(i,ok);
      });
    } else talk();
    const heading = panel.querySelector('h3');
    heading.focus({preventScroll:true});
    if (panel.getBoundingClientRect().top < 64 || panel.getBoundingClientRect().bottom > innerHeight)
      panel.scrollIntoView({block:'start'});
  }
  links.forEach((b,i) => b.onclick = () => openStop(i));
  toggle.onchange = () => {
    intro.textContent = toggle.checked ? guide : '連續播放中不會停下。也可以點選影片下方的練習。';
    if (!toggle.checked && current >= 0) {
      if (current === 3) showVideo();
      else playFrom(stops[current].at + .25);
    }
  };
  // Compare crossings, so replaying a passage offers its question again.
  // Scrubbing skips intervening questions and never opens a backlog of prompts.
  function tick() {
    if (current >= 0 || video.seeking || video.paused) return;
    const t = video.currentTime;
    const i = stops.findIndex((s,k) => k < 3 && previous < s.at && t >= s.at);
    previous = t;
    if (toggle.checked && i >= 0) openStop(i);
    else if (guess !== null && (t < 27 || result.textContent)) displayResult();
  }
  function animate() {
    tick();
    if (!video.paused && current < 0) frame = requestAnimationFrame(animate);
  }
  video.addEventListener('playing', () => {cancelAnimationFrame(frame); animate();});
  video.addEventListener('pause', () => cancelAnimationFrame(frame));
  video.addEventListener('timeupdate', tick);
  video.addEventListener('seeked', () => {previous = video.currentTime; displayResult();});
  video.addEventListener('ended', () => {if (toggle.checked) openStop(3);});
})();
