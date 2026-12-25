/* 寫作 II 週次表（單一來源）：目錄頁 index.html 與 lesson_engine.js 的上一週／下一週都讀這裡。
   欄位：wk 週次｜ic 圖示｜t 主題｜sk 閱讀技能｜wr 寫作任務｜f 課件檔名（空字串＝製作中）｜vg 有分段導讀影片（video-guide/wNN.html）就寫 1｜u 單元｜ex 既有教材連結 [[標籤,網址],…]
   新增一週課件：把該週的 f 填上檔名即可。 */
(function(){
  const B='https://tai-shengyeh.github.io/food-nutrition-chinese-teaching/';
  window.S2_UNITS={
    u1:{name:'單元一　食品加工的科學（W1–4）',color:'#2563EB'},
    u2:{name:'單元二　營養與健康生活（W5–8）',color:'#059669'},
    u3:{name:'單元三　未來食品與永續（W10–13）',color:'#7C3AED'},
    u4:{name:'單元四　AI 與食品科技（W14–17）',color:'#DB2777'}
  };
  window.S2_WEEKS=[
    {wk:1,vg:1,ic:'📖',t:'怎麼讀一篇食品文獻',sk:'認識文獻結構',wr:'名詞解釋造句',f:'w01_怎麼讀食品文獻.html',u:'u1',ex:[]},
    {wk:2,vg:1,ic:'🍺',t:'機能性啤酒：低碳與益生菌',sk:'找主題句與關鍵詞',wr:'寫主題句',f:'w02_機能性啤酒.html',u:'u1',
      ex:[['簡報',B+'w10-functional-beer/slides.html'],['4 遊戲',B+'w10-functional-beer/minigames/index.html']]},
    {wk:3,vg:1,ic:'🧪',t:'食品添加物與增稠劑',sk:'找研究目的句',wr:'寫研究目的句',f:'w03_食品添加物與增稠劑.html',u:'u1',ex:[]},
    {wk:4,vg:1,ic:'🦠',t:'殺菌與保存技術',sk:'找重點結果',wr:'用數字寫結果',f:'w04_殺菌與保存技術.html',u:'u1',ex:[]},
    {wk:5,vg:1,ic:'🥛',t:'發酵與優格',sk:'摘要找重點',wr:'150 字讀後摘要',f:'w05_發酵與優格.html',u:'u2',ex:[]},
    {wk:6,vg:1,ic:'🫘',t:'植物營養：黑豆',sk:'區分事實與意見',wr:'把意見改寫成事實',f:'w06_植物營養黑豆.html',u:'u2',ex:[]},
    {wk:7,vg:1,ic:'👵',t:'銀髮飲食與超高齡社會',sk:'圖表判讀',wr:'描述一張圖表',f:'w07_銀髮飲食.html',u:'u2',ex:[]},
    {wk:8,vg:1,ic:'🌍',t:'減碳飲食與低碳餐桌',sk:'因果關係',wr:'寫因果段落',f:'w08_減碳飲食.html',u:'u2',ex:[]},
    {wk:10,vg:1,ic:'🦗',t:'替代蛋白',sk:'比較與對照',wr:'寫比較段落',f:'w10_替代蛋白.html',u:'u3',
      ex:[['簡報',B+'w2-altprot-uni/slides.html'],['學生遊戲',B+'w2-altprot-uni/student_uni.html']]},
    {wk:11,vg:1,ic:'🐟',t:'培植肉與人造鰻魚',sk:'推論與預測',wr:'預測未來趨勢',f:'w11_培植肉與人造鰻魚.html',u:'u3',
      ex:[['簡報＋5 遊戲','https://tai-shengyeh.github.io/cultivated-eel-lesson/']]},
    {wk:12,vg:1,ic:'🍫',t:'無可可巧克力',sk:'作者立場與論點',wr:'論點＋表態',f:'w12_無可可巧克力.html',u:'u3',
      ex:[['互動簡報',B+'slides/w4-cocoa-free-chocolate.html']]},
    {wk:13,vg:1,ic:'🔴',t:'精準發酵與食用色素',sk:'證據評估',wr:'評估一個論點',f:'w13_精準發酵與食用色素.html',u:'u3',ex:[]},
    {wk:14,vg:1,ic:'🤖',t:'AI 與餐飲剩食革命',sk:'跨文獻整合',wr:'300 字政策建議',f:'w14_AI與餐飲剩食.html',u:'u4',
      ex:[['簡報',B+'w11-ai-food-waste/slides.html'],['4 遊戲',B+'w11-ai-food-waste/minigames/index.html'],['閱讀頁',B+'w11-ai-food-waste/index.html']]},
    {wk:15,vg:1,ic:'🥗',t:'AI 營養師與智慧飲食',sk:'批判閱讀',wr:'指出限制＋評論',f:'w15_AI營養師.html',u:'u4',ex:[]},
    {wk:16,vg:1,ic:'💉',t:'GLP-1 與飲食革命',sk:'小型文獻綜述',wr:'文獻綜述初稿',f:'w16_GLP1與飲食革命.html',u:'u4',
      ex:[['4 遊戲','https://tai-shengyeh.github.io/glp1-chinese-class/']]},
    {wk:17,vg:1,ic:'♻️',t:'永續包裝與期末統整',sk:'全學期閱讀策略統整',wr:'文獻綜述定稿＋發表',f:'w17_永續包裝與期末統整.html',u:'u4',
      ex:[['簡報',B+'w-mcd-packaging/mcd_no_plastic_deck.html'],['5 遊戲',B+'w-mcd-packaging/minigames/index.html']]}
  ];
})();
