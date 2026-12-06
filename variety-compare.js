'use strict';
function mountVarietyCompare(container, varieties) {
 container.innerHTML = `<section id="orange-season-bars" class="card">
<h3>四种脐橙，什么时候上市？</h3>
<div class="viz-row"><label class="form-label" for="osb-month">查看月份</label>
<select class="form-select" id="osb-month"><option>1</option><option>2</option><option>3</option><option>4</option><option selected>5</option><option>6</option><option>7</option><option>8</option><option>9</option><option>10</option><option>11</option><option>12</option></select></div>
<p id="osb-result" class="card" aria-live="polite"></p>
<div class="osb-ticks" aria-hidden="true"><span>1月</span><span>4月</span><span>7月</span><span>10月</span><span>12月</span></div>
<div id="osb-tracks"></div>
<div id="osb-tooltip" class="card" role="status" hidden><strong id="osb-tip-title"></strong><p id="osb-tip-body"></p></div>
<p class="text-small text-muted">悬停或轻点时间带查看逐月解释。参考上市期来自专项赛赛事策略单。纽荷尔的窗口跨年。</p>
</section>`;
 const root = container.querySelector('#orange-season-bars');


 const choose=root.querySelector('#osb-month');
 const tracks=root.querySelector('#osb-tracks');
 const tooltip=root.querySelector('#osb-tooltip');
 const seasons=['冬','冬','春','春','春','夏','夏','夏','秋','秋','秋','冬'];
 const colors=['#277958','#256c85','#aa5923','#94516b'];
 const rows=varieties.map((v,i)=>{
  const intervals=[];
  for(const month of [...v.months].sort((a,b)=>a-b)){
   const last=intervals[intervals.length-1];
   if(last && last[1]+1===month) last[1]=month;
   else intervals.push([month,month]);
  }
  return [v.season+' · '+v.name,v.time,intervals,colors[i]];
 });
 function draw(){
  const month=Number(choose.value);
  const includes=periods=>periods.some(([from,to])=>from<=month&&month<=to);
  const matches=rows.filter(r=>includes(r[2])).map(r=>r[0].split(' · ')[1]);
  root.querySelector('#osb-result').textContent=month+' 月｜'+(matches.length?matches.join('、')+'处于参考上市期':'这四个品种本月均不在参考上市期');
  tooltip.hidden=true;
  tracks.innerHTML=rows.map(([name,time,periods,color], index)=>
    `<section aria-label="${name}，${time}"><div class="osb-header"><strong>${name}</strong><span class="${includes(periods)?'osb-match':''}">${time}</span></div><div class="osb-track" data-row="${index}">${periods.map(([from,to])=>`<span class="osb-bar" style="left:${(from-1)/12*100}%;width:${(to-from+1)/12*100}%;background:${color}"></span>`).join('')}<span class="osb-marker" style="left:${(month-.5)/12*100}%"></span>${Array.from({length:12},(_,i)=>`<button class="btn" type="button" data-month="${i+1}" aria-label="${name} ${i+1} 月，${periods.some(([a,b])=>a<=i+1&&i+1<=b)?'参考上市':'参考窗口之外'}" style="position:absolute;inset:0 auto 0 ${i/12*100}%;width:${100/12}%;height:100%;min-height:0;padding:0;border:0;background:transparent"></button>`).join('')}</div></section>`
  ).join('');
 }
 function explain(button){
  const track=button.closest('[data-row]');
  const index=Number(track.dataset.row), month=Number(button.dataset.month);
  const [name,time,periods]=rows[index];
  const active=periods.some(([a,b])=>a<=month&&month<=b);
  root.querySelector('#osb-tip-title').textContent=month+' 月 · '+seasons[month-1]+'季 · '+name.split(' · ')[1];
  root.querySelector('#osb-tip-body').textContent=active?
    '本月在参考上市窗口（'+time+'）内。'+varieties[index].flavor+'。':
    '本月在该品种的参考上市窗口之外。参考上市期为 '+time+'。';
  tooltip.hidden=false;

  const origin=root.getBoundingClientRect(), hit=button.getBoundingClientRect();
  tooltip.style.left=Math.max(0,Math.min(origin.width-tooltip.offsetWidth,hit.left-origin.left+hit.width/2-tooltip.offsetWidth/2))+'px';
  const above=hit.top-origin.top-tooltip.offsetHeight-8;
  tooltip.style.top=(above>0?above:hit.bottom-origin.top+8)+'px';
 }
 tracks.addEventListener('pointerover',event=>{
  const button=event.target.closest('[data-month]');
  if(button&&event.pointerType==='mouse')explain(button);
 });
 tracks.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse')tooltip.hidden=true;});
 tracks.addEventListener('click',event=>{const button=event.target.closest('[data-month]');if(button)explain(button);});
 tracks.addEventListener('focusin',event=>{const button=event.target.closest('[data-month]');if(button)explain(button);});
 root.addEventListener('click',event=>{if(!event.target.closest('[data-month]'))tooltip.hidden=true;});
 root.addEventListener('keydown',event=>{if(event.key==='Escape')tooltip.hidden=true;});
 choose.addEventListener('change',draw);
 draw();

}
