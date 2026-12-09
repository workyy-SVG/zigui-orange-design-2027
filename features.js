'use strict';
const industryUrl = 'https://nyt.hubei.gov.cn/dtyw/202502/t20250212_5538927.shtml';
const seasonsUrl = 'https://www.forestry.gov.cn/c/www/dfdt/660027.jhtml';
const weatherUrl = 'https://archive-api.open-meteo.com/v1/archive?latitude=30.82&longitude=110.98&start_date=2020-01-01&end_date=2025-12-31&daily=temperature_2m_mean,precipitation_sum&timezone=Asia%2FShanghai&models=era5';
$('#evidence').innerHTML = `<section class="card research"><h3>秭归产业与物候资料</h3>
<div class="evidence-switch" role="group" aria-label="选择产业资料">
<button type="button" data-evidence="industry" aria-pressed="true">县域产业规模</button>
<button type="button" data-evidence="growth" aria-pressed="false">四季生长资料</button>
<button type="button" data-evidence="feedback" aria-pressed="false">消费者反馈</button>
</div>
<div id="evidence-industry" class="evidence-panel">
<dl class="industry-figures">
<div><dt><svg class="industry-icon" viewBox="0 0 24 26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17l8-8 8 8-8 5Z M4 17l-2 3 10 5 10-5-2-3 M8 14l8 5 M12 11l7 6"/><path d="M12 10V3m0 4Q6 7 6 3q6 0 6 4m0 0q6 0 6-4-6 0-6 4"/></svg>种植面积</dt><dd>40 万亩</dd></div>
<div><dt><svg class="industry-icon" viewBox="0 0 24 26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11h18l-2 12H5Z M4 15h16 M5 19h14"/><circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M16 5l2-3"/></svg>年产量</dt><dd>100 万吨</dd></div>
<div><dt><svg class="industry-icon" viewBox="0 0 24 26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 23h19 M5 20v-5h3v5m3 0v-8h3v8m3 0V9h3v11 M4 11l6-5 4 1 6-5m-4 0h4v4"/></svg>综合产值</dt><dd>近 200 亿元</dd></div>
</dl>
<a href="${industryUrl}">湖北省农业农村厅，2025 年 2 月 12 日</a>
</div>
<div id="evidence-growth" class="evidence-panel" hidden></div>
<div id="evidence-feedback" class="evidence-panel" hidden><h4>直播消费问卷 · 147 份有效问卷</h4><p><label>最信任主播推荐 · <strong>67.35%</strong><br><meter min="0" max="100" value="67.35" style="width:100%"></meter></label></p><p><label>报告称存在从众心理 · <strong>63.27%</strong><br><meter min="0" max="100" value="63.27" style="width:100%"></meter></label></p><p><label>限时促销话术影响力 · <strong>34.69%</strong><br><meter min="0" max="100" value="34.69" style="width:100%"></meter></label></p><p>对象为农产品直播观众。三个指标来自同一份调查，各自独立。</p><p><a href="https://jr.whxy.edu.cn/info/1072/9356.htm">查看武汉学院调研报道</a></p><h4>平台口碑摘要</h4><dl><dt><strong>伦晚</strong></dt><dd>到货新鲜、汁水较足；同箱果实大小有差异</dd><dt><strong>九月红</strong></dt><dd>皮薄多汁；有买家觉得果实偏小</dd><dt><strong>纽荷尔</strong></dt><dd>部分规格反馈新鲜、甜度合适；也有果肉偏干或大小不齐的反馈</dd></dl><p>平台未披露逐条评论和样本量。<a href="https://dir.jd.com/guide/jd-geo-guide-zi-gui-qi-cheng-v1">查看京东消费决策中心原文</a></p></div></section>`;
window.ziguiDemo.mount(document.getElementById('evidence-growth'), 'growth');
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

const studioForm=document.createElement('details');
studioForm.className='card research';
studioForm.innerHTML='<summary>按品种制作插画提示词</summary><label>品种 <select id="art-fruit">'+varieties.map((v,i)=>`<option value="${i}">${v.name}</option>`).join('')+'</select></label> <label>文化主题 <select id="art-culture"><option>峡江山水</option><option>橘颂文脉</option><option>山地橙园</option></select></label><p><label>插画提示词<textarea id="art-prompt" readonly></textarea></label></p>';
$('#creative').before(studioForm);
function artPrompt(){
  const v=varieties[Number($('#art-fruit').value)];
  $('#art-prompt').value=`为秭归${v.name}设计竖版包装插画，以${v.season}季光线表现${$('#art-culture').value}。以“${v.flavor}”作为创作联想，采用山水青绿与脐橙橙，预留品牌标题与二维码区域。避免添加未经核验的地理标志或品质数值。`;
}
studioForm.addEventListener('change',artPrompt);artPrompt();
