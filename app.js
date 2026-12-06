const $=s=>document.querySelector(s);
const varieties=[{season:'春',name:'伦晚',months:[3,4,5],time:'3—5月',flavor:'晚熟甘醇，蜜香萦绕',image:'orchard'},{season:'夏',name:'蜜奈',months:[5,6,7],time:'5—7月',flavor:'清暑生津，适合夏日鲜食',image:'summer'},{season:'秋',name:'九月红',months:[9,10,11],time:'9—11月',flavor:'汁多化渣，脆甜醇厚',image:'orange'},{season:'冬',name:'纽荷尔',months:[11,12,1],time:'11月—次年1月',flavor:'橙香馥郁，滋味浓郁',image:'farmers'}];
const titles=['品牌首页','产业数据智览','橙源寻踪','问橙知识助手','智能选橙','橙乡创意工坊','数字包装体验'];
const paths=['M3 10 12 3l9 7v11h-6v-7H9v7H3Z','M4 21V10h4v11m3 0V3h4v18m3 0V7h4v14','M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM9 10a3 3 0 1 0 6 0 3 3 0 0 0-6 0','M8 4h8l5 6-3 9-6 3-6-3-3-9ZM8 12l3 3 5-6','M4 22c0-9 16-9 16 0M8 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0'];
function nav(active){return '<nav class="bottomnav">'+['首页','数据','问橙','选橙','更多'].map((s,i)=>`<button ${i===4?'data-more':`data-go="${[0,1,3,4][i]}"`} class="${i===active?'selected':''}"><svg viewBox="0 0 24 24"><path d="${paths[i]}"/></svg>${s}</button>`).join('')+'</nav>'}
function head(title,sub){return `<div class="pagehead"><h2>${title}</h2><p>${sub}</p></div>`}
function photoUrl(name) {
  return 'assets/' + name + (['summer','juice','table','poster','crate'].includes(name) ? '.jpg' : '.png');
}
function photo(name,cls='',style=''){return `<img class="photo ${cls}" src="${photoUrl(name)}" alt="${{juice:'整橙与橙汁的鲜食场景',table:'阳光下的橙瓣与果汁',poster:'薄荷绿背景的鲜橙饮',crate:'木箱鲜果陈列',summer:'带露水与绿叶的鲜橙静物',orchard:'峡江边的脐橙果园',orange:'脐橙切面实拍',farmers:'果农在橙园采收',gorge:'三峡峡江与装满脐橙的背篓'}[name]}" style="${style}">`}
function seasons(){return varieties.map((v,i)=>`<button class="season-card" data-variety="${i}">${photo(v.image)}<span>${v.season}</span><small>${v.name}</small></button>`).join('')}
const seasonPaths = ['spring', 'summer', 'autumn', 'winter'];
function packageLabel(i) {
  const dir = seasonPaths[i], name = varieties[i].name;
  return `<div class="scan-label"><a href="${dir}/index.html"><img width="114" height="114" src="${dir}/qr.png" alt="${name}品种档案二维码"></a><div><strong>扫码识${varieties[i].season}橙</strong><p><a href="${dir}/index.html">查看${name}包装与扫码标签 →</a></p></div></div>`;
}
const descriptions = ['四季鲜橙与橘颂文脉','上市橙历与品种资料','橙园风土与果农故事','品种与文化知识查询','找到适合你的四季橙','制作专属摄影海报','旋转礼盒与品种档案'];

function directoryButton(index, inMenu, current) {
  const destination = inMenu ? 'data-menu-page' : 'data-go';
  const here = index === current;
  return `<button ${destination}="${index}" ${here ? 'aria-current="page"' : ''}>
    <strong>${titles[index]}</strong>${here ? '<small>当前位置</small>' : ''}
    <span>${descriptions[index]}</span></button>`;
}

function stepNavigation(index) {
  if (index === 0) return '';
  const next = (index + 1) % titles.length;
  return `<nav class="step-navigation" aria-label="按顺序探索">
    <button data-go="${index - 1}"><small>← 上一步</small>${titles[index - 1]}</button>
    <button data-go="${next}"><small>${next ? '下一步' : '返回首页'} →</small>${titles[next]}</button>
  </nav>`;
}

const home = `<div class="hero"><div class="herotitle"><h2>橘颂数绘 · 智绘橙乡</h2><p>三峡橙乡 · 屈子故里 · 四季鲜橙</p></div></div>
<div class="home-lower">
  <button class="explore-start" data-go="1">开始探索 · 查看四季上市时间 <b>→</b></button>
  <h3 class="sectionlabel">— 四季橙历 —</h3><div class="season-grid">${seasons()}</div>
  <section aria-label="探索橙乡"><div class="directory-heading"><h3>探索橙乡</h3><small>当前位置 · 品牌首页</small></div>
    <div class="feature-menu home-directory">${titles.slice(1).map((_, i) => directoryButton(i + 1, false, 0)).join('')}</div>
  </section>
</div>`;
const timeline=()=>`<div class="months">${Array.from({length:12},(_,i)=>`<span>${i+1}</span>`).join('')}</div><div class="timeline">${varieties.map(v=>`<span>${v.name}</span><div class="track">${Array.from({length:12},(_,i)=>`<i class="${v.months.includes(i+1)?'on':''}" title="${v.name}：${i+1}月${v.months.includes(i+1)?'上市':''}"></i>`).join('')}</div>`).join('')}</div>`;
const data=head('产业数据智览','读懂四时物候，发现橙乡之美')+`<div class="pad"><div class="tabs" id="datatabs"><button class="active" data-tab="0">时序橙期</button><button data-tab="1">品种对比</button><button data-tab="2">数据来源</button></div><div id="dataview"></div><div id="evidence"></div><div class="card">${photo('farmers','','height:100px')}<p class="caption">从枝头到餐桌，认识一枚橙背后的产业与生活。</p></div></div>`;
const map=head('橙源寻踪','三峡产区 · 生态橙园')+`<div class="pad"><div class="routephoto" id="routephoto"><span class="tag" id="routetag">峡江橙园 · 实景摄影</span></div><div class="routeoptions"><button class="active" data-route="orchard">峡江橙园</button><button data-route="gorge">三峡风土</button><button data-route="farmers">果农故事</button></div><div class="card"><h3 class="chart-title" id="routetitle">橙生峡江，根在秭归</h3><p class="caption" id="routedesc">顺着长江，看见山地橙园与峡江相依的风土。透过实景摄影，走近橙乡。</p><button class="suggestion" id="mapinfo">查看地理数据说明</button></div><section class="card"><h3>秭归县域位置</h3><button class="suggestion" id="open-map">打开交互地图</button><div id="county-map" hidden></div><p class="caption">县城周边参考位置。点位可点击，底图可缩放。</p></section></div>`;
const chat=head('问橙知识助手','您的脐橙知识助手')+`<div class="chat"><div id="messages"><div class="bubble user">伦晚脐橙什么时候上市？</div><div class="bubble">伦晚一般在3—5月上市，晚熟甘醇，蜜香萦绕，是春季代表品种。<figure class="scene-photo">${photo('juice')}<figcaption>鲜橙饮用场景</figcaption></figure><div class="source">依据：专项赛赛事策略单</div></div></div><button class="suggestion" data-ask="《橘颂》与脐橙的故事？">《橘颂》与脐橙的故事？</button><button class="suggestion" data-ask="不同品种有什么区别？">不同品种有什么区别？</button><form class="chat-form" id="chatform"><input aria-label="输入脐橙问题" placeholder="输入您想了解的问题…" maxlength="160"><button aria-label="发送">➤</button></form><p class="source">知识卡片检索 · AI问答暂未开放</p></div>`;
const recommend=head('智能选橙','为你推荐更合适的脐橙')+`<div class="pad">${[['口味偏好',['清甜','酸甜','浓郁']],['购买时间',['春','夏','秋','冬']],['使用场景',['家庭食用','送礼','办公分享']]].map((g,i)=>`<fieldset class="field"><legend>${g[0]}</legend><div class="chips" data-group="${i}">${g[1].map((t,j)=>`<button type="button" class="${j===0?'active':''}" aria-pressed="${j===0}">${t}</button>`).join('')}</div></fieldset>`).join('')}<button class="primary" id="recommend">智能推荐</button><div class="card recommend" id="result"></div><p class="source">按季节与偏好进行本地规则匹配，不代表实时库存或检测结论。</p></div>`;
const studio=head('橙乡创意工坊','以橙为媒，让灵感发生')+`<div class="pad"><h3 class="chart-title">选择主题</h3><div class="theme-grid">${[['orchard','山水橙乡'],['gorge','四季丰收'],['poster','夏日鲜饮'],['farmers','橙乡匠心']].map((x,i)=>`<button class="theme ${i===0?'active':''}" data-theme="${i}">${photo(x[0])}<span>${x[1]}</span></button>`).join('')}</div><div class="creative-preview" id="creative"></div><button class="primary green" id="generate">生成创意排版</button><button class="suggestion" id="download">保存摄影海报</button><p class="source">摄影主题排版与保存 · AI生图暂未开放</p></div>`;
const face=(cls)=>`<div class="boxface ${cls}">${['front','back'].includes(cls)?'<strong>橘颂 · 春橙</strong><small>秭归脐橙　四季鲜礼</small>'+photo('orchard'):''}</div>`;
const packaging=head('数字包装体验','四季礼盒 · 交互展示')+`<div class="pad"><div class="packstage" id="packstage"><div class="box3d" id="box">${['front','back','side','left','top','bottom'].map(face).join('')}</div></div><div class="navhint">拖动礼盒查看不同角度</div><div class="packactions"><button id="rotate"><b>◇</b>旋转查看</button><button id="details"><b>⌕</b>包装细节</button><button id="archive"><b>▣</b>品种档案</button></div><div class="chips" id="packseasons">${varieties.map((v,i)=>`<button data-pack="${i}" class="${i===0?'active':''}">${v.season}·${v.name}</button>`).join('')}</div><div id="pack-label">${packageLabel(0)}</div><figure class="scene-photo">${photo('crate')}<figcaption>木箱陈列 · 鲜果零售场景参考</figcaption></figure><p class="source">原创摄影贴图概念盒型；尚未完成结构打样与包装标识合规验证。</p></div>`;
$('#screens').innerHTML=[home,data,map,chat,recommend,studio,packaging].map((html,i)=>`<section class="app-page ${i===0?'focus':''}" data-page="${i}" aria-label="${titles[i]}" ${i===0?'':'inert'}><div class="topnav"><button data-go="0" aria-label="返回首页">‹</button>${i===0?'<span class="wordmark"><em>◉</em> 秭归脐橙</span>':'<span class="mini-brand">橘颂数绘 · 智绘橙乡</span>'}<button class="menu" aria-label="打开功能导航">☰</button></div><div class="content">${html}</div>${stepNavigation(i)}${nav([0,1,4,2,3,4,4][i])}</section>`).join('');
function modal(html){$('#modalbody').innerHTML=html;$('#modal').showModal()}
$('.close').onclick=()=>$('#modal').close();$('#modal').addEventListener('click',e=>{if(e.target===$('#modal'))$('#modal').close()});
const routes=['home','data','origin','knowledge','selection','studio','packaging'];
function go(i,update=true){
 if(!Number.isInteger(i)||i<0||i>=routes.length)i=0;
 document.querySelectorAll('.app-page').forEach(p=>{const active=+p.dataset.page===i;p.classList.toggle('focus',active);p.inert=!active;});
 document.title=titles[i]+' · 橘颂数绘';
 if(update&&location.hash!=='#'+routes[i])history.pushState(null,'','#'+routes[i]);
}
function restoreRoute(){const i=routes.indexOf(location.hash.slice(1));go(i<0?0:i,false)}
addEventListener('popstate',restoreRoute);addEventListener('hashchange',restoreRoute);
function openMenu() {
  const current = Number($('.app-page.focus').dataset.page);
  const items = titles.map((_, index) => directoryButton(index, true, current)).join('');
  modal('<h2>探索橙乡</h2><div class="feature-menu">' + items + '</div><p><a href="photo-credits.html">图片来源与许可</a></p>');
}

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.go!==undefined)go(+b.dataset.go);if(b.dataset.variety!==undefined)showVariety(+b.dataset.variety);if(b.dataset.menuPage!==undefined){$('#modal').close();go(+b.dataset.menuPage)}if(b.classList.contains('menu')||b.hasAttribute('data-more'))openMenu();});
function showVariety(i){let v=varieties[i];modal(`<h2>${v.season} · ${v.name}</h2>${photo(v.image,'','max-height:350px')}<p>上市参考：${v.time}<br>${v.flavor}</p><p class="caption">资料：专项赛赛事策略单。图片为季节场景配图。</p>${packageLabel(i)}`)}
function dataTab(i){document.querySelectorAll('#datatabs button').forEach((b,n)=>b.classList.toggle('active',n===i));$('#dataview').innerHTML=i===0?`<div class="card"><h3 class="chart-title">四季品种上市时间轴</h3>${timeline()}<p class="source">单位：月份；依据赛事策略单的上市窗口。非产量图。</p></div><div class="card"><h3 class="chart-title">四时接力，一年有橙</h3>${varieties.map(v=>`<p class="caption">${v.season} · ${v.name}　${v.time}</p>`).join('')}<p class="source">上市期为参考窗口，实际采收随气候与产地变化。</p></div>`:i===1?varieties.map(v=>`<div class="card"><h3 class="chart-title">${v.season} · ${v.name}</h3><p class="caption">${v.flavor}<br>上市参考：${v.time}</p></div>`).join(''):`<div class="card"><h3 class="chart-title">资料与数据边界</h3><p class="caption">当前上市窗口来自专项赛赛事策略单。产业指标和气象资料请见下方专题，品种糖度和用户口碑仍需取得样本。</p><p class="caption">后续来源目录：</p><p><a href="https://www.zigui.gov.cn/" target="_blank" rel="noopener">秭归县人民政府</a></p><p><a href="https://nyt.hubei.gov.cn/" target="_blank" rel="noopener">湖北省农业农村厅</a></p><p class="source">以上为方案中列明的来源入口，未表示已取得其中数据。</p></div>`;}
$('#datatabs').onclick=e=>{if(e.target.dataset.tab!==undefined)dataTab(+e.target.dataset.tab)};dataTab(0);
const routeInfo={orchard:['峡江橙园','橙生峡江，根在秭归','山、水、橙园在同一幅画面相遇。透过真实摄影，感受橙乡的自然风土。'],gorge:['三峡风土','一江清水，满篓橙香','峡江山势与采收背篓，构成橙乡鲜明的地域记忆。'],farmers:['果农故事','把丰收，交到你手中','从果园采摘到收集装运，鲜橙背后是果农日复一日的耕耘。']};
document.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-route]').forEach(x=>x.classList.toggle('active',x===b));let r=routeInfo[b.dataset.route];$('#routephoto').style.backgroundImage=`url('assets/${b.dataset.route}.png')`;$('#routetag').textContent=r[0]+' · 实景摄影';$('#routetitle').textContent=r[1];$('#routedesc').textContent=r[2]});
$('#mapinfo').onclick=()=>modal('<h2>产区地理信息</h2><p>当前提供橙园、峡江风土与采收故事的摄影导览。</p><p>通过本页交互地图可查看县城附近的气象参考点。摄影场景的具体地点待核验。</p>');
function answer(q){let v=varieties.find(v=>q.includes(v.name));if(v)return `${v.name}的参考上市期为${v.time}，特点是${v.flavor}。实际上市情况可能随产区和气候变化。`;if(/橘颂|屈原|文化/.test(q))return '《橘颂》以橘树寄托“受命不迁、深固难徙”的风骨。本项目用四季橙历、峡江实景与数字包装，连接橘颂文脉和当代生活。';if(/区别|品种|四季/.test(q))return varieties.map(v=>`${v.season}季${v.name}（${v.time}）：${v.flavor}。`).join('\n');return '当前知识卡片可介绍伦晚、蜜奈、九月红、纽荷尔的上市期与风味，以及《橘颂》文化。这个问题暂未收录，请尝试查询品种、上市季节或橘颂文化。'}
function ask(q){if(!q.trim())return;const m=$('#messages');for(const [c,t]of [['user',q],['',answer(q)]]){let d=document.createElement('div');d.className='bubble '+c;d.textContent=t;d.style.whiteSpace='pre-line';if(!c){let s=document.createElement('div');s.className='source';s.textContent='依据：专项赛赛事策略单 · 本地知识卡片';d.append(s)}m.append(d)}m.lastElementChild.scrollIntoView({behavior:'smooth',block:'nearest'});}
$('#chatform').onsubmit=e=>{e.preventDefault();const input=$('#chatform input');ask(input.value);input.value=''};document.querySelectorAll('[data-ask]').forEach(b=>b.onclick=()=>ask(b.dataset.ask));
document.querySelectorAll('[data-group]').forEach(g=>g.onclick=e=>{let b=e.target.closest('button');if(!b)return;g.querySelectorAll('button').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b)})});
function recommendOrange(){const s=document.querySelector('[data-group="1"] .active').textContent;let v=varieties.find(v=>v.season===s),taste=document.querySelector('[data-group="0"] .active').textContent,use=document.querySelector('[data-group="2"] .active').textContent;$('#result').innerHTML='<figure class="scene-photo">'+photo('table')+'<figcaption>餐桌食用场景</figcaption></figure>'+`<div><h3>推荐品种：${v.name}脐橙</h3><p>${v.time}上市，${v.flavor}。</p><p class="caption">你选择了${s}季、${taste}与${use}。优先按上市季节匹配；口味与用途作为选购参考。</p><button class="suggestion" data-variety="${varieties.indexOf(v)}">查看品种档案</button></div>`;}$('#recommend').onclick=recommendOrange;recommendOrange();
let theme=0,generatedTheme=0;const themes=[['orchard','山水橙乡','一江清水，满山橙香'],['gorge','四季丰收','四时有鲜橙，一橙知秭归'],['poster','夏日鲜饮','一杯鲜橙，满桌夏意'],['farmers','橙乡匠心','深耕一方土，守护一季甜']];
document.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>{theme=+b.dataset.theme;document.querySelectorAll('[data-theme]').forEach(x=>x.classList.toggle('active',x===b))});
function generate(){generatedTheme=theme;const t=themes[theme];$('#creative').innerHTML=photo(t[0])+`<div class="postertext"><h3>${t[1]}</h3><p>${t[2]}</p><p>橘颂数绘 · 智绘橙乡</p></div>`;}$('#generate').onclick=generate;generate();
$('#download').onclick=async()=>{try{const t=themes[generatedTheme],im=new Image();im.src=photoUrl(t[0]);await im.decode();const c=document.createElement('canvas');c.width=900;c.height=1200;const ctx=c.getContext('2d'),ratio=Math.max(900/im.width,1200/im.height);ctx.drawImage(im,(900-im.width*ratio)/2,(1200-im.height*ratio)/2,im.width*ratio,im.height*ratio);let grad=ctx.createLinearGradient(0,0,0,900);grad.addColorStop(0,'#073b55c9');grad.addColorStop(1,'#073b5500');ctx.fillStyle=grad;ctx.fillRect(0,0,900,1200);ctx.fillStyle='white';ctx.font='bold 78px Microsoft YaHei';ctx.fillText(t[1],65,150);ctx.font='30px Microsoft YaHei';ctx.fillText(t[2],65,220);ctx.font='24px Microsoft YaHei';ctx.fillText('橘颂数绘 · 智绘橙乡',65,1120);const a=document.createElement('a');a.download='橙乡摄影海报.png';a.href=c.toDataURL();a.click()}catch(e){modal('<p>当前浏览器无法保存图片，请在系统浏览器中打开本网站后重试。</p>')}};
let pack=0,angle=-24;function setAngle(){ $('#box').style.transform=`rotateX(-8deg) rotateY(${angle}deg)`;}$('#rotate').onclick=()=>{angle+=90;setAngle()};let start=null;$('#packstage').onpointerdown=e=>{start=e.clientX;$('#packstage').setPointerCapture(e.pointerId)};$('#packstage').onpointermove=e=>{if(start!==null){angle+=(e.clientX-start)*.7;start=e.clientX;setAngle()}};$('#packstage').onpointerup=()=>start=null;$('#packstage').onpointercancel=()=>start=null;
document.querySelectorAll('[data-pack]').forEach(b=>b.onclick=()=>{pack=+b.dataset.pack;$('#pack-label').innerHTML=packageLabel(pack);document.querySelectorAll('[data-pack]').forEach(x=>x.classList.toggle('active',x===b));const v=varieties[pack];document.querySelectorAll('.boxface strong').forEach(x=>x.textContent=`橘颂 · ${v.season}橙`);document.querySelectorAll('.boxface img').forEach(x=>x.src=`${photoUrl(v.image)}`)});
$('#archive').onclick=()=>showVariety(pack);$('#details').onclick=()=>modal('<h2>四季鲜礼 · 包装概念</h2><p>以云白纸盒承载真实峡江摄影，通过春、夏、秋、冬主题形成系列。当前盒体用于观察视觉应用与旋转效果。</p><p>正式开发需继续确定装果规格、缓冲内托、透气孔、材料克重与运输测试，并依据T/HBAS 009、T/HBAS 010核验母子商标及标识。具体装果规格与标识以完成打样验证后的版本为准。</p>');
restoreRoute();
