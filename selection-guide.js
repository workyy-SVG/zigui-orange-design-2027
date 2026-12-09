(()=>{
const root=document.querySelector('#selection-guide').attachShadow({mode:'open'});
root.innerHTML=`<style>
*{box-sizing:border-box}:host{display:block;margin:0;background:#e4f2f4;color:#153f42;font:15px/1.55 "Microsoft YaHei",sans-serif}.shell{max-width:100%;margin:auto;min-height:100%;background:#edf8fb}header{padding:13px 16px;text-align:center;font-weight:800;background:#f9fdfc;border-bottom:1px solid #d4e7e7}main{padding:0 14px 20px}h1,h2,h3,p{margin:0}h1{font-size:31px}h2{font-size:20px}h3{font-size:18px}.hero{position:relative;isolation:isolate;display:grid;align-content:center;min-height:124px;margin:0 -14px 6px;padding:17px min(29vw,130px) 17px 16px;background:#edf8fb}.hero::after{content:'';position:absolute;z-index:-1;right:13px;top:12px;bottom:12px;width:min(25vw,116px);background:url('assets/orange-shopping-accent.webp') right center/contain no-repeat}.muted,small{color:#476467}.panel{background:#fffefa;border:1px solid #d0e4df;border-radius:16px;padding:12px}.top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}.top strong{font-size:18px}.switch{display:flex;background:#e8f3ed;border-radius:10px;padding:2px;gap:2px}.switch button{min-height:44px;border:0;padding:0 8px}.switch button[aria-pressed=true]{background:#19584b;color:white}
button,summary{font:inherit;cursor:pointer}button{min-height:44px;background:#f3f9f6;border:1px solid #cedfdb;border-radius:8px;color:#184946;font-weight:650}button[aria-pressed=true]{background:#e0f0e6;border-color:#51866e;color:#194b3e}button:focus-visible,summary:focus-visible,a:focus-visible{outline:3px solid #a25d1d;outline-offset:2px}.time-options{display:grid;gap:5px;grid-template-columns:repeat(6,minmax(0,1fr))}.time-options.seasons{grid-template-columns:repeat(4,minmax(0,1fr))}.time-options button{padding:0 2px}
.results{margin-top:13px}.cards{display:grid;gap:7px}.card{display:grid;grid-template-columns:74px 1fr;gap:10px;align-items:center;padding:8px;text-decoration:none;color:inherit}.card img{width:74px;height:69px;object-fit:cover;border-radius:9px}.period{display:inline-block;font-size:12px;font-weight:600;color:#754618;background:#fff0d7;border-radius:5px;padding:1px 5px;margin-left:5px}.note{margin:8px 0;font-size:13px}.analysis{padding:0;margin-top:9px;background:#f9fdf8;border-color:#a8cdbd}.analysis summary{list-style:none;min-height:52px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:750;color:#194d40}.analysis summary::-webkit-details-marker{display:none}.analysis summary::after{content:'+';font-size:21px}.analysis[open] summary::after{content:'−'}.analysis summary small{font-size:12px;margin-left:5px;font-weight:500}.analysis-content{border-top:1px solid #d4e6dc;padding:10px 12px 13px}.analysis-content p+p{margin-top:6px}.analysis-content a{display:inline-block;margin-top:7px;color:#19584b}.analysis-content .source{font-size:13px}.preferences{margin-top:12px}.pref{display:grid;grid-template-columns:38px repeat(3,minmax(0,1fr));align-items:center;gap:5px;margin-top:6px}.pref button{padding:0 2px;font-size:13px}.empty{color:#486468}.shell[hidden]{display:none}

.hero{min-height:120px;padding:16px 48px;text-align:center;justify-items:center}
.hero p{font-size:14px;color:#365d61}.hero::after{width:clamp(35px,10vw,56px);right:6px}
.season-strip{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;margin-top:8px}
.season-strip button{background:var(--tint);border:1px solid transparent;border-bottom:4px solid var(--tone);border-radius:7px;min-height:49px}
.season-strip button[aria-pressed=true]{border-color:var(--tone);box-shadow:inset 0 0 0 1px var(--tone)}
.month-rail{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;position:relative;margin:9px 2px 0}
.month-rail:before{content:'';position:absolute;left:16%;right:16%;top:8px;height:2px;background:#bed4cb}
.month-rail button{position:relative;background:transparent;border:0;display:grid;justify-items:center;align-content:start;gap:4px;font-size:14px}
.month-rail button:before{content:'';width:10px;height:10px;margin-top:3px;background:#fff;border:2px solid #67897b;border-radius:50%}
.month-rail button[aria-pressed=true]:before{background:#185947;border-color:#185947;outline:2px solid #c7dfcf}
@media(max-width:355px){.hero p{font-size:13px}.hero{padding-inline:36px}.hero::after{width:33px;right:2px}}
</style><link rel="stylesheet" href="citrus-heroes.css?v=1"><style>.citrus-art-hero{width:calc(100% + 28px)!important;margin-left:-14px!important}</style><div class="shell"><main>
<div class="citrus-art-hero citrus-art-3"><h2>按喜好选橙</h2><p>随心挑选，遇见你的心仪橙味</p></div>
<section class="panel"><div class="top"><strong>购买时间</strong><small>点季节，可细选月份</small></div><div class="season-strip" role="group" aria-label="选择季节"></div><div class="month-rail" role="group" aria-label="精确到月份"></div></section>
<section class="results" aria-label="候选品种"><div class="top"><h2 id="result-title"></h2><small id="count"></small></div><div class="cards"></div>

<p class="note muted">上市期为项目参考，实际到货以当季供应为准。</p></section>
<section class="panel preferences"><div class="top"><strong>选购偏好</strong><small>选填 · 用于比较</small></div><div class="pref" data-pref="taste" role="group" aria-label="口味偏好"></div><div class="pref" data-pref="use" role="group" aria-label="使用场景"></div></section>
<details class="panel analysis" open><summary><span id="analysis-label"></span><small>分析示例</small></summary><div class="analysis-content" aria-live="polite"></div></details>
</main></div>`;

const crops=[
 {name:'伦晚脐橙',season:'春季',months:[3,4,5],period:'3—5 月',flavor:'晚熟甘醇，蜜香萦绕',pic:'spring-lunwan-v2.jpg',path:'spring/'},
 {name:'蜜奈夏橙',season:'夏季',months:[5,6,7],period:'5—7 月',flavor:'清暑生津，适合夏日鲜食',pic:'summer-minai-v2.jpg',path:'summer/'},
 {name:'九月红脐橙',season:'秋季',months:[9,10,11],period:'9—11 月',flavor:'汁多化渣，脆甜醇厚',pic:'autumn-jiuyuehong-v2.jpg',path:'autumn/'},
 {name:'纽荷尔脐橙',season:'冬季',months:[11,12,1],period:'11 月—次年 1 月',flavor:'橙香馥郁，滋味浓郁',pic:'winter-newhall-cut-v2.jpg',path:'winter/'}
];
const site='https://workyy-svg.github.io/zigui-orange-design-2027/';
const preferences={taste:['清甜','酸甜','浓郁'],use:['家庭食用','送礼','办公分享']};
const uses={'家庭食用':'家庭食用可以先买少量试口味。','送礼':'送礼时可以再确认礼盒规格和到货时间。','办公分享':'办公分享时可以按人数确认果数。'};
const state={mode:'season',month:5,season:'春季',taste:'清甜',use:'家庭食用'};
const $=selector=>root.querySelector(selector);
function button(label,selected,action){
 const item=document.createElement('button');item.textContent=label;item.setAttribute('aria-pressed',String(selected));item.onclick=action;return item;
}
const seasons=[
 ['春季',[3,4,5],'#e4f1df','#54814f'],['夏季',[6,7,8],'#e0f3ee','#368578'],
 ['秋季',[9,10,11],'#ffedd4','#ae732d'],['冬季',[12,1,2],'#e4edf7','#62829b']
];
function renderControls(){
 const strip=$('.season-strip'),rail=$('.month-rail');
 strip.replaceChildren(...seasons.map(([name,months,tint,tone])=>{
  const item=button(name,state.season===name,()=>{
   state.season=name;state.mode='season';renderControls();renderResults();
   strip.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  });
  item.style.setProperty('--tint',tint);item.style.setProperty('--tone',tone);return item;
 }));
 const months=seasons.find(([name])=>name===state.season)[1];
 rail.replaceChildren(...months.map(month=>button(month+' 月',state.mode==='month'&&month===state.month,()=>{
  state.mode='month';state.month=month;renderControls();renderResults();
  rail.querySelector('[aria-pressed=true]').focus({preventScroll:true});
 })));
}
function renderPreferences(){
 for(const [key,choices] of Object.entries(preferences)){
  const row=$('[data-pref='+key+']');
  const label=document.createElement('b');label.textContent=key==='taste'?'口味':'用途';
  row.replaceChildren(label,...choices.map(choice=>button(choice,choice===state[key],()=>{
   state[key]=state[key]===choice?'':choice;renderPreferences();renderResults();
   [...row.querySelectorAll('button')].find(item=>item.textContent===choice).focus({preventScroll:true});
  })));
 }
}
function renderResults(){
 const month=state.mode==='month';
 const label=month?state.month+' 月':state.season;
 const matches=crops.filter(crop=>month?crop.months.includes(state.month):crop.season===state.season);
 $('#result-title').textContent=label+'可选品种';
 $('#count').textContent=matches.length?matches.length+' 个参考品种':'';
 $('.cards').innerHTML=matches.length?matches.map(crop=>'<a class="panel card" href="'+site+crop.path+'" target="_blank" rel="noopener"><img src="assets/'+crop.pic+'" alt=""><div><h3>'+crop.name+'<span class="period">'+crop.period+'</span></h3><p class="muted">'+crop.flavor+'</p></div></a>').join(''):'<p class="panel empty">项目收录的四款代表品种均未覆盖这个月份。可以换一个月份看看。</p>';
 $('.analysis').hidden=!matches.length;
 $('#analysis-label').textContent='查看 AI 推荐理由';
 const copy=$('.analysis-content');
 copy.replaceChildren();
 if(!matches.length)return;
 const add=(prefix,text)=>{const p=document.createElement('p'),b=document.createElement('strong');b.textContent=prefix;p.append(b,text);copy.append(p)};
 add('购买时间 · ',month?matches.map(crop=>crop.name).join('和')+'的参考上市期'+(matches.length>1?'都':'')+'覆盖 '+label+'。':matches[0].name+'是项目的'+label+'代表品种，参考上市期为 '+matches[0].period+'。');
 add('口味对比 · ',(state.taste?'你偏好'+state.taste+'。':'')+matches.map(crop=>crop.name+'：'+crop.flavor).join('；')+'。档案中的风味描述可作比较。');
 if(state.use)add('选购用途 · ',uses[state.use]);
 const source=document.createElement('a');source.className='source';source.href=site+'#data';source.target='_blank';source.rel='noopener';source.textContent='查看四季橙期与品种档案 ↗';copy.append(source);
 const note=document.createElement('p');note.className='muted source';note.textContent='演示分析基于项目资料，当前由本地规则生成。';copy.append(note);
}
renderControls();renderPreferences();renderResults();

})();