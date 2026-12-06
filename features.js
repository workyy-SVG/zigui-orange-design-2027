'use strict';
const industryUrl = 'https://nyt.hubei.gov.cn/dtyw/202502/t20250212_5538927.shtml';
const seasonsUrl = 'https://www.forestry.gov.cn/c/www/dfdt/660027.jhtml';
const weatherUrl = 'https://archive-api.open-meteo.com/v1/archive?latitude=30.82&longitude=110.98&start_date=2020-01-01&end_date=2025-12-31&daily=temperature_2m_mean,precipitation_sum&timezone=Asia%2FShanghai&models=era5';
$('#evidence').innerHTML = `<section class="card research"><h3>秭归产业与物候资料</h3>
<div class="evidence-switch" role="group" aria-label="选择产业资料">
<button type="button" data-evidence="industry" aria-pressed="true">县域产业规模</button>
<button type="button" data-evidence="growth" aria-pressed="false">伦晚生长过程</button>
<button type="button" data-evidence="feedback" aria-pressed="false">消费者反馈</button>
</div>
<div id="evidence-industry" class="evidence-panel">
<dl class="industry-figures">
<div><dt>种植面积</dt><dd>40 万亩</dd></div>
<div><dt>年产量</dt><dd>100 万吨</dd></div>
<div><dt>综合产值</dt><dd>近 200 亿元</dd></div>
</dl>
<a href="${industryUrl}">湖北省农业农村厅，2025 年 2 月 12 日</a>
</div>
<div id="evidence-growth" class="evidence-panel" hidden>
<ol class="growth-stages">
<li><strong>3 月</strong>开花</li>
<li><strong>9 月初</strong>果实转黄</li>
<li><strong>次年 3 月</strong>果实成熟</li>
</ol>
<p>湖北省农业农村厅转载报道所载的参考物候，具体时间因果园和年份而异。</p>
<a href="https://nyt.hubei.gov.cn/bmdt/yw/mtksn/202205/t20220512_4124708.shtml">阅读报道《大器晚“橙”分外甜》</a>
</div>
<div id="evidence-feedback" class="evidence-panel" hidden><h4>直播消费问卷 · 147 份有效问卷</h4><p><label>最信任主播推荐 · <strong>67.35%</strong><br><meter min="0" max="100" value="67.35" style="width:100%"></meter></label></p><p><label>报告称存在从众心理 · <strong>63.27%</strong><br><meter min="0" max="100" value="63.27" style="width:100%"></meter></label></p><p><label>限时促销话术影响力 · <strong>34.69%</strong><br><meter min="0" max="100" value="34.69" style="width:100%"></meter></label></p><p>对象为农产品直播观众。三个指标来自同一份调查，各自独立。</p><p><a href="https://jr.whxy.edu.cn/info/1072/9356.htm">查看武汉学院调研报道</a></p><h4>平台口碑摘要</h4><dl><dt><strong>伦晚</strong></dt><dd>到货新鲜、汁水较足；同箱果实大小有差异</dd><dt><strong>九月红</strong></dt><dd>皮薄多汁；有买家觉得果实偏小</dd><dt><strong>纽荷尔</strong></dt><dd>部分规格反馈新鲜、甜度合适；也有果肉偏干或大小不齐的反馈</dd></dl><p>平台未披露逐条评论和样本量。<a href="https://dir.jd.com/guide/jd-geo-guide-zi-gui-qi-cheng-v1">查看京东消费决策中心原文</a></p><details><summary>分析自己的匿名评论</summary><label>粘贴已获授权的匿名评价，每行一条<textarea id="reviews" maxlength="12000"></textarea></label><button class="suggestion" id="analyse">分析当前样本</button><p id="review-result" aria-live="polite">本地词典统计，仅分析本次输入。</p></details></div></section>`;
const evidenceButtons = document.querySelectorAll('[data-evidence]');
evidenceButtons.forEach(button => {
  button.onclick = () => {
    evidenceButtons.forEach(option => {
      const selected = option === button;
      option.setAttribute('aria-pressed', String(selected));
      $(`#evidence-${option.dataset.evidence}`).hidden = !selected;
    });
  };
});
$('#climate-tab').innerHTML = `<section class="card" id="weather-panel" aria-labelledby="weather-heading"><h4 id="weather-heading">六年气象与伦晚物候</h4><div id="zigui-climate"><p>正在加载六年气象数据…</p></div><a href="${weatherUrl}">来源：Open-Meteo ERA5 · 查看原始日值</a><p class="source">伦晚参考物候：<a href="https://nyt.hubei.gov.cn/bmdt/yw/mtksn/202205/t20220512_4124708.shtml">湖北省农业农村厅转载报道</a></p></section>`;
$('#analyse').onclick = () => {
  const lines = $('#reviews').value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  const tally = [0,0,0], words = new Map();
  for (const line of lines) {
    const hits = line.match(/不新鲜|不好吃|不满意|不甜|太酸|干瘪|破损|好吃|满意|新鲜|多汁|清甜|回购/g) || [];
    let score = 0;
    for (const word of hits) {
      score += /^(不|太酸|干瘪|破损)/.test(word) ? -1 : 1;
      words.set(word,(words.get(word)||0)+1);
    }
    tally[Math.sign(score)+1]++;
  }
  const top = [...words].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([w,n])=>w+' × '+n);
  $('#review-result').textContent = lines.length ? `共 ${lines.length} 条：正向 ${tally[2]}，负向 ${tally[0]}，中性或未判定 ${tally[1]}。命中词：${top.join('、')||'无'}。` : '请先输入至少一条匿名评价。';
};
let countyMap;
document.querySelectorAll('[data-ask]').forEach(button => button.onclick = () => {
  $('#chatform input').value = button.dataset.ask;
  $('#chatform').requestSubmit();
});
$('#open-map').onclick = () => {
  const el = $('#county-map');
  el.hidden = !el.hidden;
  $('#open-map').textContent = el.hidden ? '打开交互地图' : '收起交互地图';
  if (el.hidden) return;
  if (!window.L) { $('#map-status').textContent = '地图组件未能加载，请刷新页面或阅读下方产区资料。'; return; }
  if (!countyMap) {
    countyMap = L.map(el).setView([30.82,110.98],10);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).on('tileerror', () => { $('#map-status').textContent = '部分底图未能加载。可刷新页面重试，或直接阅读下方产区资料。'; }).addTo(countyMap);
    L.circleMarker([30.82,110.98],{radius:9,color:'#bd5b10',fillOpacity:.85}).addTo(countyMap).bindPopup('秭归县城附近 · 气象数据查询参考点（30.82°N，110.98°E）').openPopup();
  }
  countyMap.invalidateSize();
};
// Retrieve only relevant published records. Browser model support varies by device.
const evidenceCards = [
  {terms:['产业','产量','面积','产值'],text:'湖北省农业农村厅 2025 年 2 月报道，秭归县脐橙种植规模 40 万亩，产量 100 万吨，综合产值近 200 亿元。',url:industryUrl},
  {terms:['四季橙','四季脐橙','四季品种','橙子品种','脐橙品种','不同品种','有哪些品种'],text:varieties.map(v=>v.season+'季'+v.name).join('、')+'。',url:seasonsUrl},
  {terms:['橘颂','屈原'],text:'《橘颂》借橘树表达扎根故土的品格。项目将这一文化主题与四季品种、峡江摄影和包装展示相连。',url:'https://www.miluo.gov.cn/28041/28046/31065/content_2295868.html'},
  ...varieties.map((v,i)=>({terms:[v.name,v.season+'季'],text:v.name+'的项目参考上市期为'+v.time+'，'+v.flavor+'。',url:seasonPaths[i]+'/'+seasonPaths[i]+'.html'}))
];
$('#chatform').onsubmit = async e => {
  e.preventDefault();
  const input = $('#chatform input'), q = input.value.trim();
  if (!q) return;
  input.value = '';
  const records = evidenceCards.map(card=>({card,score:card.terms.filter(t=>q.includes(t)).length})).filter(r=>r.score).sort((a,b)=>b.score-a.score).slice(0,3).map(r=>r.card);
  
  const box = $('#messages'), question = document.createElement('div'), reply = document.createElement('div');
  question.className = 'bubble user'; question.textContent = q;
  reply.className = 'bubble'; const body = document.createElement('p'); body.textContent=records.length ? records.map(c=>c.text).join(' ') : '当前资料未收录这个问题。可以查询具体品种的上市期、秭归脐橙产量或《橘颂》文化。';
  reply.append(body); box.append(question,reply);
  records.forEach((c,i)=>{const link=document.createElement('a');link.href=c.url;link.textContent='资料 '+(i+1)+' ';reply.append(link);});
  reply.scrollIntoView({block:'nearest'});
  if (!records.length) return;
  let session;
  try {
    if (globalThis.LanguageModel && await LanguageModel.availability({expectedOutputs:[{type:'text',languages:['zh']}]})==='available') {
      session=await LanguageModel.create({expectedOutputs:[{type:'text',languages:['zh']}]});
      const answer=await session.prompt('仅依据以下资料用中文简短回答，资料不足请说明。资料：'+records.map(c=>c.text).join('\n')+'\n问题：'+q);
      body.textContent='本机 AI 生成 · '+answer;
    }
  } catch { /* Retrieved records remain readable when the device model is unavailable. */ }
  finally { session?.destroy(); }
};
document.querySelector('.chat > .source').textContent='优先显示可核对的知识资料；支持中文本机模型的浏览器可生成回答。';
const purchaseMonth = document.createElement('label');
purchaseMonth.className='field';
purchaseMonth.innerHTML='精确到购买月份 <select id="month-choice"><option value="">按上方季节</option>'+Array.from({length:12},(_,i)=>`<option value="${i+1}">${i+1} 月</option>`).join('')+'</select>';
$('#recommend').before(purchaseMonth);
$('#recommend').onclick = () => {
  const month=Number($('#month-choice').value);
  if (!month) { recommendOrange(); return; }
  const taste=$('[data-group="0"] .active').textContent, use=$('[data-group="2"] .active').textContent;
  const candidates=varieties.filter(v=>v.months.includes(month));
  const rank=v=>taste==='浓郁' ? Number(/浓郁|馥郁/.test(v.flavor)) : taste==='清甜' ? Number(/甜|甘醇/.test(v.flavor)) : 0;
  candidates.sort((a,b)=>rank(b)-rank(a));
  $('#result').innerHTML=candidates.length ? `<h3>${month} 月可选品种</h3><p>口味偏好：${taste}。按上市窗口筛选，再按档案风味文字匹配。用途建议：${{送礼:'提前确认礼盒规格和到货时间',家庭食用:'按家庭食用量选择份量',办公分享:'按分享人数选择果数'}[use]}。</p>`+candidates.map(v=>`<p><b>${v.name}</b> · ${v.time}<br>${v.flavor}</p><button class="suggestion" data-variety="${varieties.indexOf(v)}">查看${v.name}档案</button>`).join('') : `<p>${month} 月没有落在这四个品种的项目参考上市窗口内，可更换月份。</p>`;
};
document.querySelector('[data-group="1"]').addEventListener('click',()=>{$('#month-choice').value='';});
const studioForm=document.createElement('details');
studioForm.className='card research';
studioForm.innerHTML='<summary>按品种制作插画提示词</summary><label>品种 <select id="art-fruit">'+varieties.map((v,i)=>`<option value="${i}">${v.name}</option>`).join('')+'</select></label> <label>文化主题 <select id="art-culture"><option>峡江山水</option><option>橘颂文脉</option><option>山地橙园</option></select></label><p><label>插画提示词<textarea id="art-prompt" readonly></textarea></label></p>';
$('#creative').before(studioForm);
function artPrompt(){
  const v=varieties[Number($('#art-fruit').value)];
  $('#art-prompt').value=`为秭归${v.name}设计竖版包装插画，以${v.season}季光线表现${$('#art-culture').value}。以“${v.flavor}”作为创作联想，采用山水青绿与脐橙橙，预留品牌标题与二维码区域。避免添加未经核验的地理标志或品质数值。`;
}
studioForm.addEventListener('change',artPrompt);artPrompt();
