// W16 uses the W15 player styles. Keep the course player, controls, captions, downloads and score system.
(() => {
  'use strict';
  const root = document.querySelector('#video');
  const video = root?.querySelector('video');
  if (!video) return;

  // The older 100-second recording uses the same names but different cue times.
  if (location.protocol !== 'file:') {
    const version = '?v=katie-96';
    video.poster += version;
    for (const asset of video.querySelectorAll('source, track')) asset.src += version;
    for (const link of root.querySelectorAll('.animation-downloads a')) link.href += version;
    video.load();
  }

  // Times fall in the quiet gaps before the next scene. The oral activity follows the ending.
  const stops = [
    {
      at: 11.32, from: 0, label: '猜一猜',
      title: '環南市場最多的時候，大約有多少個攤位？',
      vi: 'Lúc đông nhất, chợ Hoàn Nam có khoảng bao nhiêu quầy hàng?',
      tip: '先舉手選 A、B 或 C，再聽答案。',
      choices: ['一百三十個', '一千三百個', '一萬三千個']
    },
    {
      at: 42.46, from: 22.86, label: '分一分',
      title: '哪一個攤販在做批發？',
      vi: 'Người bán nào đang bán sỉ? Hãy chú ý xem ai mua và mua để làm gì.',
      tip: '想想看，客人是誰？買回去做什麼？',
      choices: ['賣兩顆番茄給煮湯的客人。', '賣一把青菜給買晚餐食材的學生。', '賣五箱番茄給餐廳老闆。'],
      answer: 2,
      feedback: ['買兩顆回家煮湯，這是零售。再找找看，誰買了一整批食材？', '學生買回去自己吃，這是零售。哪位客人要買食材做生意？', '答對了！大量賣給餐廳是批發。賣兩顆給客人回家煮湯是零售。']
    },
    {
      at: 84.26, from: 64.31, label: '比一比',
      title: '哪一句說出了影片中兩個市場的不同？',
      vi: 'Câu nào nêu điểm khác nhau giữa hai khu chợ trong ví dụ của video?',
      tip: '先聽「都」和「但是」，再看句子在比較什麼。',
      choices: ['環南市場在室內，但是我家鄉的市場在戶外。', '兩個市場都買得到新鮮蔬菜。', '越南的市場都在戶外。'],
      answer: 0,
      feedback: ['答對了！「但是」連起兩個不同的地方。換成你家鄉的市場，你會怎麼說？', '「都」說的是相同點。再找找看，哪一句提到兩個不同的地方？', '影片只介紹一個家鄉市場。想想看，能用它代表全越南嗎？']
    },
    {
      at: 96, from: 85.16, label: '換你說',
      title: '換你比較兩個市場！',
      vi: 'So sánh chợ Hoàn Nam với một khu chợ bạn từng đến ở quê. Sau đó đổi vai.',
      tip: '兩人一組，用你自己去過的市場來說。聽的人再問一句。'
    }
  ];
  const $ = selector => root.querySelector(selector);
  const time = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  root.classList.add('night');
  const nav = document.querySelector('.nav a[href="#video"]');
  if (nav) nav.textContent = '🎬 互動影片';
  $('h2').textContent = '台越市場比一比';
  $('h2').insertAdjacentHTML('afterend', `
    <label class="night-toggle"><input type="checkbox" checked> 自動停下練習</label>`);
  const toggle = $('.night-toggle input');
  const intro = $('.lead');
  const guide = '一起逛環南市場。途中停三次，片尾換你說。';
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
    const reveal = current < 0 && guess !== null && t >= 15.46 && t < 22.86;
    const message = reveal ? (guess === 1 ? '猜對了！' : '你猜的是「' + stops[0].choices[guess] + '」。') +
      '環南市場最多時有一千三百多個攤位。' : '';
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
          <button type="button" aria-pressed="${!merged}">W16 比市場</button>
          <button type="button" aria-pressed="${merged}">W15＋16 合併</button>
        </div>
        <div class="night-lines">${merged ?
          '<p>台灣的市場＿＿，但是我家鄉的市場＿＿。</p><p>我家鄉的市場有＿＿，吃起來＿＿。</p>' :
          '<p>相同的是，兩個市場都＿＿。</p><p>不同的是，環南市場＿＿，但是我家鄉的市場＿＿。</p>'}</div>
        <p class="night-peer" aria-live="polite">${role ? '換 B 說，A 聽。' : '先由 A 說，B 聽。'}${merged ? '聽的人問「兩個市場哪裡不一樣？」' : '聽的人問「可以舉一個例子嗎？」'}</p>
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
          '看著通關單的比較表，寫五句，約 80 字。先介紹兩個市場，再寫相同點、不同點、自己的例子和感想。用到至少三個本週詞彙。'}</p>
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
    else if (guess !== null && (t < 23 || result.textContent)) displayResult();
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
