// W17 uses the W15 player styles. Keep the course player, controls, captions, downloads and score system.
(() => {
  'use strict';
  const root = document.querySelector('#video');
  const video = root?.querySelector('video');
  if (!video) return;

  // The older 100-second recording uses the same names but different cue times.
  if (location.protocol !== 'file:') {
    const version = '?v=katie-plan-1';
    video.poster += version;
    for (const asset of video.querySelectorAll('source, track')) asset.src += version;
    for (const link of root.querySelectorAll('.animation-downloads a')) link.href += version;
    video.load();
  }

  // Times fall in the quiet gaps before the next scene. The oral activity follows the ending.
  const stops = [
    {
      at: 9.94, from: 0, label: '選習慣',
      title: '下星期，你想先改變哪個習慣？',
      vi: 'Tuần tới, bạn muốn thay đổi thói quen nào trước? Hãy chọn theo ý mình.',
      tip: '這題沒有標準答案。選一個你想試的，片尾再說給同學聽。',
      choices: ['吃飯的時候', '放學以後', '睡覺以前'],
      feedback: ['想想下一餐，你想多吃什麼，或換掉哪一樣飲料？', '想想放學後，你想和誰一起做什麼活動？', '想想睡前，你想幾點放下手機？']
    },
    {
      at: 43.04, from: 21.19, label: '抓大意',
      title: '哪一句最能說出剛才那段的大意？',
      vi: 'Câu nào nêu được ý chính của cả đoạn? Hãy phân biệt ý chính với ví dụ.',
      tip: '想想走路、和朋友吃飯、睡眠這幾個例子。',
      choices: ['有人走路去買菜。', '只要每天走路，就一定會長壽。', '課文介紹藍區居民的生活習慣。'],
      answer: 2,
      feedback: ['這是一個例子。哪一句也能包括和朋友吃飯、睡眠和壓力？', '「一定」說得太肯定了。課文說的是觀察到的生活習慣。', '答對了！走路、和朋友吃飯、睡覺，都是生活習慣的例子。']
    },
    {
      at: 76.89, from: 65.56, label: '找做法',
      title: '「我要多活動」怎麼改，做法最清楚？',
      vi: 'Câu nào nói rõ nhất khi nào bạn sẽ làm gì và trong bao lâu?',
      tip: '找出時間、要做的事和做多久。',
      choices: ['我要每天多活動。', '晚飯後，我要和同學一起走路十分鐘。', '我希望以後更有精神。'],
      answer: 1,
      feedback: ['「每天」說了多久做一次。還要說清楚做什麼、做多久。', '答對了！什麼時候？晚飯後。做什麼？走路。走多久？十分鐘。換你說說看。', '這是你希望看到的結果，可以放在結尾。想想看，要怎麼做呢？']
    },
    {
      at: 102.6, from: 88.99, label: '換你說',
      title: '說說你的健康飲食計畫',
      vi: 'Nói kế hoạch của bạn rồi đổi vai. Chọn ba việc cụ thể thuộc ít nhất hai mặt trong ăn uống, vận động và giấc ngủ.',
      tip: '先說一個做法，再把三個做法連起來。兩人輪流練習。'
    }
  ];
  const $ = selector => root.querySelector(selector);
  const time = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  root.classList.add('night');
  const nav = document.querySelector('.nav a[href="#video"]');
  if (nav) nav.textContent = '🎬 互動影片';
  $('h2').textContent = '我的健康計畫';
  $('h2').insertAdjacentHTML('afterend', `
    <label class="night-toggle"><input type="checkbox" checked> 自動停下練習</label>`);
  const toggle = $('.night-toggle input');
  const intro = $('.lead');
  const guide = '途中停三次，片尾把自己的計畫說給同學聽。';
  intro.textContent = guide;
  video.insertAdjacentHTML('afterend', `
    <div class="night-panel" hidden></div>
    <p class="night-result" role="status"></p>
    <div class="night-stops" role="group" aria-label="直接選擇練習">
      ${stops.map((s,i) => `<button type="button" data-stop="${i}"><span>${time(s.at)}</span>${s.label}</button>`).join('')}
    </div>`);
  const panel = $('.night-panel');
  const styles = document.createElement('style');
  styles.textContent = `@media(max-width:700px) {
    #video .night-talk .night-tools {display:grid;grid-template-columns:1fr 1fr}
    #video .night-talk .night-tools button {text-align:center}
  }`;
  document.head.appendChild(styles);
  const result = $('.night-result');
  const links = [...root.querySelectorAll('[data-stop]')];
  let current = -1;
  const habits = [null, null];
  let previous = 0;
  let frame;
  function mark(i, done) {
    links[i].classList.toggle('night-done', done);
    links[i].querySelector('span').textContent = (done ? '✓ ' : '') + time(stops[i].at);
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
    result.textContent = '';
    video.play().catch(() => { if (video.paused && current < 0) result.textContent = '請按播放鍵繼續。'; });
  }
  function talk() {
    const host = $('.night-talk');
    let full = false, role = 0, hidden = false;
    function showPrompt() {
      const rect = host.getBoundingClientRect();
      if (rect.top < 70 || rect.bottom > innerHeight) host.scrollIntoView({block:'center'});
    }
    function update() {
      const habit = habits[role];
      const start = habit === null ? '＿＿的時候' : stops[0].choices[habit];
      const ask = ['你打算在哪一餐試試看？', '你打算做多久？', '你打算幾點開始？'][habit] || '你打算什麼時候開始？';
      host.innerHTML = `
        <div class="night-modes">
          <button type="button" aria-pressed="${!full}">先說一句</button>
          <button type="button" aria-pressed="${full}">串成短文</button>
        </div>
        <div class="night-lines${hidden ? ' covered' : ''}" aria-hidden="${hidden}">
          ${full ? '<p>為了健康，我想＿＿。</p>' : ''}
          <p>${start}，我會＿＿。</p>
          ${full ? '<p>另外，＿＿。我還會＿＿。</p><p>我希望＿＿。</p>' : ''}
        </div>
        <p class="night-peer" aria-live="polite">${role ? '換 B 說，A 聽。' : '先由 A 說，B 聽。'}聽的人問「${full ? '哪個做法最容易堅持？為什麼？' : ask}」</p>
        <div class="night-tools">
          <button type="button" data-habit>換個習慣</button>
          <button type="button" data-hide>${hidden ? '顯示句型' : '藏起句型'}</button>
          <button type="button" data-swap>交換角色</button>
          <button type="button" class="night-primary" data-finish>說完了</button>
        </div>
        <div class="night-choices" data-picks hidden>${stops[0].choices.map((choice,k) =>
          `<button type="button" aria-pressed="${habit === k}">${choice}</button>`).join('')}</div>`;
      const picks = $('[data-picks]');
      $('[data-habit]').onclick = () => {
        picks.hidden = !picks.hidden;
        if (!picks.hidden) {
          picks.querySelector('button').focus({preventScroll:true});
          picks.scrollIntoView({block:'nearest'});
        }
      };
      picks.querySelectorAll('button').forEach((b,k) => b.onclick = () => {
        habits[role] = k; hidden = false; update(); showPrompt(); $('[data-habit]').focus({preventScroll:true});
      });
      host.querySelectorAll('.night-modes button').forEach((b,i) => b.onclick = () => {
        full = Boolean(i); update(); showPrompt(); host.querySelectorAll('.night-modes button')[i].focus({preventScroll:true});
      });
      $('[data-hide]').onclick = e => {
        const lines = $('.night-lines');
        hidden = lines.classList.toggle('covered');
        lines.setAttribute('aria-hidden', String(hidden));
        e.currentTarget.textContent = hidden ? '顯示句型' : '藏起句型';
      };
      $('[data-swap]').onclick = () => {
        role = 1 - role; update(); showPrompt();
        $('[data-swap]').focus({preventScroll:true});
      };
      $('[data-finish]').onclick = () => {
        mark(3,true);
        host.innerHTML = `<div class="night-lines" tabindex="-1">
            <p>寫一篇 80–100 字的〈我的健康飲食計畫〉。</p>
            <p>主題句 → 三個具體做法 → 結尾的期待</p>
            <p>三餐、運動、睡眠至少選兩方面。用兩課以上的內容和至少五個學過的詞。</p>
          </div>
          <div class="night-tools"><button type="button" data-again>再練口說</button>
          <a href="#read">回課文找線索</a>
          ${document.getElementById('write') ? '<a href="#write">開始寫短文</a>' : ''}</div>`;
        showPrompt(); $('.night-lines').focus({preventScroll:true});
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
        habits.fill(null); links.forEach((_,k) => mark(k,false)); playFrom(0);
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
        if (i === 0) habits[0] = k;
        fb.textContent = s.feedback[k];
        fb.classList.toggle('retry',!ok);
        next.classList.toggle('night-primary',ok);
        next.textContent = ok ? '繼續播放' : '先跳過，繼續播放';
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
  }
  function animate() {
    tick();
    if (!video.paused && current < 0) frame = requestAnimationFrame(animate);
  }
  video.addEventListener('playing', () => {cancelAnimationFrame(frame); animate();});
  video.addEventListener('pause', () => cancelAnimationFrame(frame));
  video.addEventListener('timeupdate', tick);
  video.addEventListener('seeked', () => {previous = video.currentTime;});
  video.addEventListener('ended', () => {if (toggle.checked) openStop(3);});
})();
