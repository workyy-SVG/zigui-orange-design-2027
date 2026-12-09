'use strict';
(async function mountClimateDashboard() {
const root = document.getElementById('zigui-climate');
if (!root) return;
let monthlyData;
try {
  const response = await fetch('climate-2020-2025.json');
  if (!response.ok) throw new Error('气象数据下载失败');
  monthlyData = await response.json();
  if (monthlyData.length !== 72 || !window.ziguiClimateDetail) throw new Error('气象数据不完整');
} catch {
  root.textContent = '气象数据未能加载，请刷新页面后重试。';
  return;
}
const {elevation: elevationGrid, boxes: temperatureSummary} = window.ziguiClimateDetail;
root.innerHTML = `

<div id="zc-view-buttons" role="group" aria-label="选择气象图表">
  <button type="button" data-view="stats" aria-pressed="true">降水统计</button>
  <button type="button" data-view="3d" aria-pressed="false">三维地形</button>
  <button type="button" data-view="heat" aria-pressed="false">热力图</button>
  <button type="button" data-view="delta" aria-pressed="false">距平图</button>
  <button type="button" data-view="season" aria-pressed="false">物候时间轴</button>
</div>
<div class="viz-controls">
<label class="form-label">指标 <select class="form-select" id="zc-metric"><option value="rain">累计降水</option><option value="temperature">平均气温</option></select></label>
<label class="form-label">年份 <select class="form-select" id="zc-year"></select></label>
<label class="form-label">月份 <select class="form-select" id="zc-month"></select></label>
<label class="form-label" id="zc-angle-label" style="display:none">三维旋转 <input type="range" min="-180" max="180" value="-30" id="zc-angle"></label>
</div>
<div id="zc-playback" hidden>
  <button type="button" id="zc-play" style="min-height:40px;padding:6px 14px;border:1px solid #bfd4d6;border-radius:8px">播放</button>
  <label for="zc-progress">月份进度</label>
  <input id="zc-progress" type="range" min="0" step="1" style="display:block;width:100%;accent-color:#11765c">
</div>
<p id="zc-read" aria-live="polite"></p>
<div id="zc-plot"></div>
<p id="zc-note" class="source"></p><a id="zc-terrain-source" href="https://registry.opendata.aws/terrain-tiles/" hidden>查看公开高程数据来源</a>
`;


const q = id => root.querySelector('#zc-' + id);
const data = monthlyData;
const dataTable=document.createElement('details');dataTable.style.overflow='auto';dataTable.innerHTML='<summary>查看气象数据表（2020—2025）</summary><table><caption>ERA5历史网格月值，非实时监测</caption><thead><tr><th scope="col">年月</th><th scope="col">平均气温（℃）</th><th scope="col">累计降水（mm）</th></tr></thead><tbody>'+data.map(r=>`<tr><th scope="row">${r.year}-${String(r.month).padStart(2,'0')}</th><td>${r.temperature}</td><td>${r.rain}</td></tr>`).join('')+'</tbody></table><a href="climate-2020-2025.json" download>下载原始月值JSON</a>';root.append(dataTable);
const years = [2020,2021,2022,2023,2024,2025];
const months = Array.from({length:12},(_,i)=>i+1);
q('year').innerHTML = years.map(y=>'<option>'+y+'</option>').join('');
q('month').innerHTML = months.map(m=>'<option>'+m+'</option>').join('');
let activeView = 'stats'; q('year').value = '2025'; q('month').value = '7';
const frames = [...data].sort((a,b)=>a.year-b.year || a.month-b.month);
q('progress').max = String(frames.length - 1);
let playbackTimer = null;
function pausePlayback() {
  clearInterval(playbackTimer);
  playbackTimer = null;
  q('play').textContent = '播放';
  q('read').setAttribute('aria-live', 'polite');
}
function showFrame(index) {
  const frame = frames[index];
  q('year').value = String(frame.year);
  q('month').value = String(frame.month);
  draw();
}
q('progress').addEventListener('input', () => {
  pausePlayback();
  showFrame(Number(q('progress').value));
});
q('play').addEventListener('click', () => {
  if (playbackTimer !== null) { pausePlayback(); return; }
  if (+q('progress').value === frames.length - 1) showFrame(0);
  q('play').textContent = '暂停';
  q('read').setAttribute('aria-live', 'off');
  playbackTimer = setInterval(() => {
    if (document.hidden || !root.getClientRects().length) { pausePlayback(); return; }
    const next = Number(q('progress').value) + 1;
    showFrame(next);
    if (next === frames.length - 1) pausePlayback();
  }, 650);
});
const format = n => Number(n.toFixed(2)).toString();
const rect=(x,y,w,h,fill,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const label=(x,y,s,anchor='start')=>`<text x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`;
const boxData = temperatureSummary;

const demoTerrain = document.createElement('div');
demoTerrain.hidden = true;
q('plot').after(demoTerrain);
let terrainFrame;
function syncTerrainWeather() {
  terrainFrame?.contentWindow?.postMessage({
    channel:'zigui-demo-host', weather:{
      year:q('year').value, month:q('month').value, metric:q('metric').value
    }
  }, location.origin);
}
function showDemoTerrain() {
  if (!terrainFrame.isConnected) return;
  syncTerrainWeather();
}
function mountDemoTerrain() {
  if (!terrainFrame) {
    terrainFrame = window.ziguiDemo.mount(demoTerrain, 'terrain', weather => {
      if (years.includes(Number(weather.year))) q('year').value = String(Number(weather.year));
      if (months.includes(Number(weather.month))) q('month').value = String(Number(weather.month));
      if (['temperature','rain'].includes(weather.metric)) q('metric').value = weather.metric;
    });
    terrainFrame.addEventListener('load', showDemoTerrain);
  }
  syncTerrainWeather();
}
function statistics(w,year) {
  let marks='';
  const totals=years.map(y=>data.filter(r=>r.year===y).reduce((s,r)=>s+r.rain,0));
  const top=Math.max(...totals), sw=(w-48)/6;
  marks+=label(12,17,'年累计降水（mm）');
  totals.forEach((v,i)=>{
    const x=34+i*sw, bh=85*v/top;
    marks+=rect(x,126-bh,sw*.62,bh,years[i]===year?'#c47936':'#398b79',`data-year="${years[i]}" data-tooltip="${years[i]} 年累计降水 ${format(v)} mm"`);
    marks+=label(x+sw*.31,120-bh,Math.round(v),'middle')+label(x+sw*.31,145,years[i],'middle');
  });
  const max=Math.max(...data.map(r=>r.rain)), x=m=>44+(m-1)*(w-65)/11, y=v=>324-v/max*104;
  const series=data.filter(r=>r.year===year);
  marks+=label(12,184,`${year} 年逐月降水与六年同月范围（mm）`);
  for(const m of months){
    const v=data.filter(r=>r.month===m).map(r=>r.rain), lo=Math.min(...v),hi=Math.max(...v);
    marks+=`<line x1="${x(m)}" x2="${x(m)}" y1="${y(hi)}" y2="${y(lo)}" stroke="#9cbcae" stroke-width="5"/>`;
    marks+=label(x(m),348,m,'middle');
  }
  marks+=label(37,328,'0','end')+label(37,224,Math.round(max),'end');
  marks+=`<polyline points="${series.map(r=>[x(r.month),y(r.rain)].join(',')).join(' ')}" fill="none" stroke="#a85e25" stroke-width="2"/>`;
  for(const r of series)marks+=`<circle cx="${x(r.month)}" cy="${y(r.rain)}" r="${r.month===Number(q('month').value)?7:4}" fill="#a85e25" data-cell="${r.year}-${r.month}" data-tooltip="${r.month}月 ${r.rain} mm"/>`;
  const peak=totals.indexOf(top);
  return {marks,summary:`${years[peak]} 年降水最多 · ${format(top)} mm　｜　${year} 年 ${format(totals[years.indexOf(year)])} mm`};
}
function temperatureBoxes(w,month,year) {
  const rows=years.map(y=>boxData[y+'-'+String(month).padStart(2,'0')]);
  const low=Math.min(...rows.map(r=>r[0])),high=Math.max(...rows.map(r=>r[4]));
  const y=v=>491-(v-low)/(high-low)*92;
  const step=(w-52)/6;
  let marks=label(12,379,month+' 月逐日均温分布（℃）');
  marks+=label(29,y(high)+4,format(high),'end')+label(29,y(low)+4,format(low),'end');
  rows.forEach(([min,q1,mid,q3,max],i)=>{
    const x=43+step*(i+.5), bw=step*.49, color=years[i]===year?'#b37139':'#398b79';
    const attr=`data-cell="${years[i]}-${month}" data-tooltip="${years[i]}年 · 最低 ${min} · Q1 ${q1} · 中位 ${mid} · Q3 ${q3} · 最高 ${max}℃"`;
    marks+=`<line x1="${x}" x2="${x}" y1="${y(min)}" y2="${y(max)}" stroke="${color}"/>`;
    marks+=rect(x-bw/2,y(q3),bw,Math.max(1,y(q1)-y(q3)),color,attr);
    marks+=`<line x1="${x-bw/2}" x2="${x+bw/2}" y1="${y(mid)}" y2="${y(mid)}" stroke="white" pointer-events="none"/>`;
    marks+=label(x,513,years[i],'middle');
  });
  return marks;
}


const heatStops = [[238,245,252],[130,178,217],[20,61,109]];
function heatFill(value, low, high) {
  const intensity = high === low ? 0 : Math.min(1, Math.max(0, (value - low) / (high - low)));
  const start = intensity < .5 ? 0 : 1;
  const blend = intensity * 2 - start;
  const channels = heatStops[start].map((channel, i) =>
    Math.round(channel + (heatStops[start + 1][i] - channel) * blend));
  return 'rgb(' + channels.join(',') + ')';
}
const heatRamp = '<defs><linearGradient id="zc-heat-ramp">' +
  heatStops.map((rgb,i)=>'<stop offset="'+(i*50)+'%" stop-color="rgb('+rgb.join(',')+')"/>').join('') +
  '</linearGradient></defs>';

function draw() {
 const mode=activeView, key=q('metric').value;
 q('playback').hidden = mode !== 'season';
 const isTerrain = mode === '3d';
 root.classList.toggle('demo-terrain-active', isTerrain);
 demoTerrain.hidden = !isTerrain;
 if (isTerrain) {
   mountDemoTerrain();
   return;
 }
 const year=+q('year').value, month=+q('month').value;
 const unit=key==='rain'?'mm':'℃', metric=key==='rain'?'累计降水':'平均气温';
 const baseline=months.map(m=>data.filter(r=>r.month===m).reduce((s,r)=>s+r[key],0)/6);
 const delta=r=>r[key]-baseline[r.month-1];
 const selected=r=>r.year===year && r.month===month;
 const focus=data.find(selected);
 if (mode === 'season') {
   q('progress').value = String(frames.findIndex(selected));
   q('progress').setAttribute('aria-valuetext', year+' 年 '+month+' 月');
 }
 const value=r=>mode==='delta'?delta(r):r[key];
 const ref=mode==='delta'?Math.max(...data.map(r=>Math.abs(delta(r)))):Math.max(...data.map(r=>r[key]));
 const w=Math.floor(q('plot').clientWidth);
 if (!w) return;
 const h=mode==='stats'?535:mode==='3d'?310:245;
 const ink='#074957', neutral='#bfd4d6';
 const attr=r=>`data-cell="${r.year}-${r.month}" data-tooltip="${r.year}年${r.month}月 · ${format(value(r))} ${unit}"`;
 const low = mode==='heat' ? Math.min(...data.map(r=>r[key])) : 0;
 const color=v=>mode==='delta'? `hsl(${v<0?206:24} 72% ${94-52*Math.abs(v)/ref}%)`:heatFill(v,low,ref);
 q('angle-label').style.display=mode==='3d'?'':'none';
 q('plot').style.touchAction=mode==='3d'?'none':'';
 q('plot').style.cursor=mode==='3d'?'grab':'';
 q('metric').disabled=mode==='stats';
 q('read').textContent=`${year} 年 ${month} 月 · ${metric} ${format(focus[key])} ${unit} · 较六年同月均值 ${delta(focus)>=0?'+':''}${format(delta(focus))} ${unit}`;
 let marks='';
 if(mode==='heat'||mode==='delta'){
   const step=(w-60)/12;
   for(const r of data){
     const x=47+(r.month-1)*step,y=27+(r.year-2020)*29;
     marks+=rect(x,y,step-2,25,color(value(r)),attr(r)+(selected(r)?` stroke="${mode==='heat'?'#c6531d':ink}" stroke-width="${mode==='heat'?'1.5':'2'}"`:''));
   }
   for(const m of months) marks+=label(47+(m-.5)*step,18,m,'middle');
   years.forEach((y,i)=>{marks+=label(39,44+i*29,y,'end')});
   marks+=label(w-12,238,'月份','end');
   marks+=mode==='delta' ? label(47,222,'蓝：低于基准　橙：高于基准') :
     heatRamp + label(47,224,'较低') + rect(73,214,71,9,'url(#zc-heat-ramp)',' rx="3"') + label(150,224,'较高');
 } else if(mode==='stats'){
   const result=statistics(w,year);
   marks=result.marks;
   if (years.every(y => boxData[y+'-'+String(month).padStart(2,'0')])) marks+=temperatureBoxes(w,month,year);
   q('read').textContent=result.summary+' · '+month+' 月 '+focus.rain+' mm';
 } else {
   const x=m=>47+(m-1)*(w-68)/11;
   const yearRows=data.filter(r=>r.year===year);
   const lo=Math.min(0,...data.map(r=>r[key])), span=ref-lo;
   const y=v=>175-(v-lo)/span*122;
   for(let i=0;i<=3;i++){
     const v=lo+span*i/3, py=y(v);
     marks+=`<line x1="45" x2="${w-16}" y1="${py}" y2="${py}" stroke="${neutral}"/>`+label(39,py+4,Math.round(v),'end');
   }
   marks+=label(12,25,unit);
   marks+=`<polyline points="${yearRows.map(r=>[x(r.month),y(r[key])].join(',')).join(' ')}" fill="none" stroke="#aecdc7" stroke-width="2"/>`;
   marks+=`<polyline points="${yearRows.filter(r=>r.month<=month).map(r=>[x(r.month),y(r[key])].join(',')).join(' ')}" fill="none" stroke="#278978" stroke-width="2.5"/>`;
   for(const r of yearRows){
     marks+=`<circle cx="${x(r.month)}" cy="${y(r[key])}" r="${selected(r)?6:4}" fill="${selected(r)?'#d47a26':'#278978'}" ${attr(r)}/>`;
     marks+=label(x(r.month),195,r.month,'middle');
   }
   for(const [m,t] of [[3,'开花／上季成熟'],[9,'转色']]) {
     marks+=`<line x1="${x(m)}" x2="${x(m)}" y1="199" y2="211" stroke="#b46820"/>`+label(x(m),226,t,'middle');
   }
 }
 q('plot').innerHTML=`<svg width="${w}" height="${h}" role="group" aria-label="${q('view-buttons').querySelector('[aria-pressed=true]').textContent}">${marks}</svg>`;
 q('plot').querySelectorAll('[data-cell],[data-year]').forEach(mark=>{mark.setAttribute('tabindex','0');mark.setAttribute('role','button');mark.setAttribute('aria-label',mark.dataset.tooltip||`${mark.dataset.year||mark.dataset.cell}，按回车选择`);});
 q('terrain-source').hidden=mode!=='3d';
 q('note').textContent=mode==='3d'?'高程：Mapzen Terrain Tiles。林绿、土褐、岩灰为示意配色，蓝绿色为低海拔水域近似着色。气象只对应查询网格。':mode==='stats'?'橙线：选中年份。竖线：六年同月最小至最大。箱线中央白线为逐日气温中位数，箱体为中间 50%，细线为最小至最大。':mode==='season'?'物候为报道中的参考阶段：3 月开花、9 月初转色、次年 3 月成熟。叠加所选年的气象记录。':'Open-Meteo ERA5 · 2020–2025 年 · 秭归附近网格（30.75°N，111.00°E）';
}
for(const id of ['metric','year','month','angle']) q(id).addEventListener('input',()=>{pausePlayback();draw();});
q('view-buttons').addEventListener('click', event => {
  const selected = event.target.closest('button[data-view]');
  if (!selected || selected.dataset.view === activeView) return;
  pausePlayback();
  activeView = selected.dataset.view;
  for (const button of q('view-buttons').querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button === selected));
  }
  draw();
});
q('plot').addEventListener('click',e=>{
 const yearMark=e.target.closest('[data-year]');
 if(yearMark){q('year').value=yearMark.dataset.year;draw();return;}
 const cell=e.target.closest('[data-cell]');
 if(!cell)return;
 pausePlayback();
 const [y,m]=cell.dataset.cell.split('-');
 q('year').value=y; q('month').value=m; draw();
});
q('plot').addEventListener('keydown',e=>{
 const target=e.target.closest('[data-cell],[data-year]');if(!target)return;
 if(e.key==='Enter'||e.key===' '){e.preventDefault();const attribute=target.hasAttribute('data-cell')?'data-cell':'data-year',value=target.getAttribute(attribute);target.dispatchEvent(new MouseEvent('click',{bubbles:true}));q('plot').querySelector(`[${attribute}="${value}"]`)?.focus();return;}
 const marks=[...q('plot').querySelectorAll('[data-cell],[data-year]')],index=marks.indexOf(target),offset={ArrowRight:1,ArrowLeft:-1,ArrowDown:12,ArrowUp:-12}[e.key];
 if(offset!==undefined||e.key==='Home'||e.key==='End'){e.preventDefault();marks[e.key==='Home'?0:e.key==='End'?marks.length-1:Math.max(0,Math.min(marks.length-1,index+offset))]?.focus();}
});
let lastWidth=0;
const observer=new ResizeObserver(([entry])=>{const width=Math.floor(entry.contentRect.width);if(width!==lastWidth){lastWidth=width;draw();}});
observer.observe(q('plot'));
draw();

})();
