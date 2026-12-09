const $=s=>document.querySelector(s);
const varieties=[{season:'春',name:'伦晚',months:[3,4,5],time:'3—5月',flavor:'晚熟甘醇，蜜香萦绕',image:'spring-lunwan-v2'},{season:'夏',name:'蜜奈',months:[5,6,7],time:'5—7月',flavor:'清暑生津，适合夏日鲜食',image:'summer-minai-v2'},{season:'秋',name:'九月红',months:[9,10,11],time:'9—11月',flavor:'汁多化渣，脆甜醇厚',image:'autumn-jiuyuehong-v2'},{season:'冬',name:'纽荷尔',months:[11,12,1],time:'11月—次年1月',flavor:'橙香馥郁，滋味浓郁',image:'winter-newhall-cut-v2'}];
const titles=['品牌首页','产业数据智览','橙源寻踪','问橙知识助手','智能选橙','橙乡创意工坊','数字包装体验'];
const paths=['M3 10 12 3l9 7v11h-6v-7H9v7H3Z','M4 21V10h4v11m3 0V3h4v18m3 0V7h4v14','M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM9 10a3 3 0 1 0 6 0 3 3 0 0 0-6 0','M8 4h8l5 6-3 9-6 3-6-3-3-9ZM8 12l3 3 5-6','M4 22c0-9 16-9 16 0M8 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0'];
function nav(active){return '<nav class="bottomnav">'+['首页','数据','问橙','选橙','更多'].map((s,i)=>`<button ${i===4?'data-more':`data-go="${[0,1,3,4][i]}"`} class="${i===active?'selected':''}"><svg viewBox="0 0 24 24"><path d="${paths[i]}"/></svg><span>${s}</span></button>`).join('')+'</nav>'}
function head(title,sub){return `<div class="pagehead"><h2>${title}</h2><p>${sub}</p></div>`}
const photoDescriptions = {
  'spring-lunwan-v2': '阳光下枝头的一枚熟橙',
  'summer-minai-v2': '绿叶间成簇挂果的橙枝',
  'autumn-jiuyuehong-v2': '新鲜橙片的果肉纹理',
  'winter-newhall-cut-v2': '枝叶间的金黄色熟橙',
  'orchard-photo': '葡萄牙橙园里成排挂果的橙树',
  'xiling-photo': '湖北秭归西陵峡的长江实景',
  'harvest-photo': '手托着枝头的鲜橙',
  'juice-photo': '木板上的鲜橙、榨汁器和橙汁',
  'table-photo': '餐桌上的鲜橙切面',
  'studio-drink': '木桌上的橙片与一杯鲜橙汁',
  'market-photo': '集市果箱中整齐陈列的鲜橙和柠檬'
};
function photoUrl(name) { return 'assets/' + name + '.jpg'; }
function photo(name, cls = '', style = '') {
  return `<img class="photo ${cls}" src="${photoUrl(name)}" alt="${photoDescriptions[name]}" style="${style}">`;
}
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

const home = `<div class="hero"><svg class="hero-v2" focusable="false" viewBox="0 0 1448 1086" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><image id="photo" width="1448" height="1086" href="assets/four-seasons-orchard.webp"/><filter id="soft" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="7"/></filter><mask id="m-cloud" maskUnits="userSpaceOnUse" x="-50" y="-50" width="1548" height="1186"><path d="M15 15 Q145 -14 258 67 Q306 103 265 144 Q170 158 76 95 L15 67Z" fill="white" filter="url(#soft)"/></mask><mask id="m-cloud2" maskUnits="userSpaceOnUse" x="-50" y="-50" width="1548" height="1186"><path d="M20 352 Q119 337 190 329 Q260 313 276 373 Q287 415 342 415 L337 427 Q203 424 110 391 L20 391Z" fill="white" filter="url(#soft)"/></mask><mask id="m-river" maskUnits="userSpaceOnUse" x="-50" y="-50" width="1548" height="1186"><path d="M-30 798 Q260 741 407 675 Q575 637 660 621 L704 620 Q608 650 552 689 Q590 720 670 721 Q618 748 587 775 Q422 775 328 857 L206 906 L-30 896Z" fill="white" filter="url(#soft)"/></mask><clipPath id="hero-clip-river"><path d="M-30 798 Q260 741 407 675 Q575 637 660 621 L704 620 Q608 650 552 689 Q590 720 670 721 Q618 748 587 775 Q422 775 328 857 L206 906 L-30 896Z"/></clipPath></defs><use href="#photo"/><g id="cloud" mask="url(#m-cloud)"><g class="move"><use href="#photo"/></g></g><g id="cloud2" mask="url(#m-cloud2)"><g class="move"><use href="#photo"/></g></g><g clip-path="url(#hero-clip-river)" mask="url(#m-river)"><g class="ripple" fill="none" stroke="#eaffff" stroke-width="2.5" opacity=".30"><path d='M0 610 q 22 -8 44 -3' stroke-linecap='round'/><path d='M137 663 q 39 -8 78 -3' stroke-linecap='round'/><path d='M274 716 q 56 -8 112 -3' stroke-linecap='round'/><path d='M411 769 q 73 -8 146 -3' stroke-linecap='round'/><path d='M548 822 q 90 -8 180 -3' stroke-linecap='round'/><path d='M685 875 q 35 -8 70 -3' stroke-linecap='round'/><path d='M112 928 q 52 -8 104 -3' stroke-linecap='round'/><path d='M249 641 q 69 -8 138 -3' stroke-linecap='round'/><path d='M386 694 q 86 -8 172 -3' stroke-linecap='round'/><path d='M523 747 q 31 -8 62 -3' stroke-linecap='round'/><path d='M660 800 q 48 -8 96 -3' stroke-linecap='round'/><path d='M87 853 q 65 -8 130 -3' stroke-linecap='round'/><path d='M224 906 q 82 -8 164 -3' stroke-linecap='round'/><path d='M361 619 q 27 -8 54 -3' stroke-linecap='round'/><path d='M498 672 q 44 -8 88 -3' stroke-linecap='round'/><path d='M635 725 q 61 -8 122 -3' stroke-linecap='round'/><path d='M62 778 q 78 -8 156 -3' stroke-linecap='round'/><path d='M199 831 q 23 -8 46 -3' stroke-linecap='round'/><path d='M336 884 q 40 -8 80 -3' stroke-linecap='round'/><path d='M473 937 q 57 -8 114 -3' stroke-linecap='round'/><path d='M610 650 q 74 -8 148 -3' stroke-linecap='round'/><path d='M37 703 q 91 -8 182 -3' stroke-linecap='round'/><path d='M174 756 q 36 -8 72 -3' stroke-linecap='round'/><path d='M311 809 q 53 -8 106 -3' stroke-linecap='round'/><path d='M448 862 q 70 -8 140 -3' stroke-linecap='round'/><path d='M585 915 q 87 -8 174 -3' stroke-linecap='round'/></g></g><defs><clipPath id="hero-branch-outline"><path d="M1448 0H1410Q1380 25 1330 60L1350 75Q1303 77 1268 118Q1227 115 1193 155Q1220 163 1255 151Q1215 174 1208 205Q1154 166 1100 173Q1108 188 1115 211Q1127 311 1207 336Q1168 350 1150 353Q1100 313 1016 357Q1037 359 1050 370Q1083 408 1116 420Q1089 438 1077 442Q1047 387 1004 376Q926 353 857 430Q929 417 993 437L1026 442Q980 459 965 479Q940 503 943 546Q942 606 997 630L1018 639Q1002 680 998 733Q1031 706 1061 673Q1085 651 1118 626Q1100 664 1099 710Q1098 784 1161 813Q1232 844 1293 807Q1356 775 1354 700Q1392 714 1422 704Q1400 669 1386 646Q1418 635 1448 609Z"/></clipPath></defs><g class="hero-branch-sway"><g clip-path="url(#hero-branch-outline)"><use href="#photo"/></g></g></svg><div class="herotitle"><h2>橘颂数绘 · 智绘橙乡</h2><p>三峡橙乡 · 屈子故里 · 四季鲜橙</p></div></div>
<div class="home-lower">
  <button class="explore-start" data-go="1">开始探索 · 查看四季上市时间 <b>→</b></button>
  <h3 class="sectionlabel">— 四季橙历 —</h3><div class="season-grid">${seasons()}</div>
  <section aria-label="探索橙乡"><div class="directory-heading"><h3>探索橙乡</h3><small>当前位置 · 品牌首页</small></div>
    <div class="feature-menu home-directory">${titles.slice(1).map((_, i) => directoryButton(i + 1, false, 0)).join('')}</div>
  </section>
</div>`;
const data=head('产业数据智览','读懂四时物候，发现橙乡之美')+`<div class="pad"><div class="tabs" id="datatabs"><button class="active" data-tab="0">时序橙期</button><button data-tab="1">品种对比</button><button data-tab="2">气象与物候</button></div><div id="dataview"></div><div id="climate-tab" hidden></div><div id="evidence" hidden></div></div>`;
const map = '<iframe loading="lazy" title="橙源寻踪 · 产区地图与鲜橙流程" src="origin-guide.html?v=reliability-1" style="display:block;width:100%;height:100vh;border:0"></iframe>';
const chat=`<div class="pagehead knowledge-hero"><h2>问橙知识助手</h2><p>从四季橙期，到屈原与《橘颂》</p></div>`+`<div id="knowledge-guide"><aside class="knowledge-panel"><h2>按主题找问题</h2><div class="tabs" aria-label="主题"></div></aside><section class="knowledge-panel"><label for="q"><b>你想了解什么？</b></label><form><div class="question-entry"><input id="q" maxlength="160" required placeholder="输入问题或从右侧选择"><details class="suggestions"><summary aria-label="选择当前主题的常见问题"></summary><div class="suggestion-list"></div></details></div><button class="send">提问</button></form><div id="knowledge-result" tabindex="-1" aria-live="polite"></div></section></div>`;
const recommend='<div id="selection-guide"></div>';
const studio='<iframe loading="lazy" title="橙乡创意工坊" src="studio-atlas/index.html?v=harvest-12" style="display:block;width:100%;height:1100px;border:0"></iframe><div hidden>'+head('摄影海报制作','选择主题并保存摄影海报')+`<div class="pad"><h3 class="chart-title">选择主题</h3><div class="theme-grid">${[['orchard-photo','山水橙乡'],['summer-minai-v2','四季丰收'],['studio-drink','夏日鲜饮'],['winter-newhall-cut-v2','枝头橙香']].map((x,i)=>`<button class="theme ${i===0?'active':''}" data-theme="${i}">${photo(x[0])}<span>${x[1]}</span></button>`).join('')}</div><div class="creative-preview" id="creative"></div><button class="primary green" id="generate">生成创意排版</button><button class="suggestion" id="download">保存摄影海报</button><button class="suggestion" id="preview-poster">打开海报大图 · 长按保存</button><p class="source">摄影主题排版与保存 · AI生图暂未开放</p></div></div>`;
const face=(cls)=>`<div class="boxface ${cls}">${['front','back'].includes(cls)?'<strong>橘颂 · 春橙</strong><small>秭归脐橙　四季鲜礼</small>'+photo(varieties[0].image):''}</div>`;
const giftPath=(i,part)=>`assets/season-gifts/${i}-${part}.webp`;
const packaging=`<div class="gift-view"><h1>数字包装体验</h1><div id="packseasons">${varieties.map((v,i)=>`<button data-pack="${i}" aria-pressed="${i===0}">${v.season}·${v.name}</button>`).join('')}</div>
<header class="gift-heading"><b></b><h2></h2><p></p></header><div id="gift-stage"><img class="gift-scene" alt=""><div class="gift-solid">${['back','left','right','base'].map(f=>`<i class="gift-${f}"></i>`).join('')}<img class="gift-inside" alt="" draggable="false" decoding="async"><i class="gift-door gift-door-left" aria-hidden="true"><span class="gift-door-face gift-door-outside"></span><span class="gift-door-face gift-door-inside"><span>橘颂四时</span><svg viewBox="0 0 100 65" aria-hidden="true"><path d="M0 47Q18 20 34 38T67 35Q86 18 100 41V65H0Z" fill="currentColor" opacity=".18"/><path d="M0 53Q25 27 50 53T100 49V65H0Z" fill="currentColor" opacity=".33"/><path d="M0 59Q24 46 47 59T100 55" fill="none" stroke="currentColor" opacity=".7"/></svg></span></i><i class="gift-door gift-door-right" aria-hidden="true"><span class="gift-door-face gift-door-outside"></span><span class="gift-door-face gift-door-inside"><span>峡江橙礼</span><svg viewBox="0 0 100 65" aria-hidden="true"><path d="M0 47Q18 20 34 38T67 35Q86 18 100 41V65H0Z" fill="currentColor" opacity=".18"/><path d="M0 53Q25 27 50 53T100 49V65H0Z" fill="currentColor" opacity=".33"/><path d="M0 59Q24 46 47 59T100 55" fill="none" stroke="currentColor" opacity=".7"/></svg></span></i><i class="gift-lid" aria-hidden="true"><span class="gift-lid-name"></span><span class="gift-lid-mark">橘颂四时</span></i></div><img class="gift-hero" alt="完整礼盒，左右拖动旋转，上下拖动翻看盒顶和盒底" draggable="false"></div>
<div class="gift-guide">
<p>左右拖动旋转 · 上下拖动翻看</p>
<section><h2>六面展示</h2><a class="hd-link" data-hd="views" target="_blank" rel="noopener"><img alt="礼盒正面、背面、侧面、顶面和底面"></a></section>
<section><h2>结构分解</h2><div class="assembly-model" hidden><svg viewBox="0 0 680 695" role="img" aria-label="五层礼盒结构分解">
<defs><radialGradient id="assembly-orange" cx=".3" cy=".25" r=".74"><stop stop-color="#ffd078"/><stop offset=".55" stop-color="#f49a28"/><stop offset="1" stop-color="#bd5b0e"/></radialGradient><linearGradient id="assembly-foam" x2="0" y2="1"><stop stop-color="#fffef9"/><stop offset="1" stop-color="#e3dac9"/></linearGradient></defs>
<path d="M81 135l69 96v25l-69 -96Z" fill="var(--gift-color)"/><path d="M150 231l396 -79v25l-396 79Z" fill="var(--gift-color)"/><path d="M81 135l396 -79 69 96-396 79Z" fill="#f3e4c5"/><image class="assembly-cover-art" x="0" y="0" width="396" height="96" preserveAspectRatio="none" transform="matrix(1 -.199495 .71875 1 81 135)"/><text x="654" y="115" text-anchor="end" fill="var(--gift-color)" font-size="20" font-weight="700">盒盖</text>
<path d="M81 248l69 96v22l-69 -96Z" fill="#e5dbca"/><path d="M150 344l396 -79v22l-396 79Z" fill="#d8cbb6"/><path d="M81 248l396 -79 69 96-396 79Z" fill="url(#assembly-foam)"/><ellipse cx="191" cy="269" rx="30" ry="13" transform="rotate(-11 191 269)" fill="#c8baa4" stroke="#f7f2e8" stroke-width="3"/><ellipse cx="305" cy="269" rx="30" ry="13" transform="rotate(-11 305 269)" fill="#c8baa4" stroke="#f7f2e8" stroke-width="3"/><ellipse cx="420" cy="269" rx="30" ry="13" transform="rotate(-11 420 269)" fill="#c8baa4" stroke="#f7f2e8" stroke-width="3"/><ellipse cx="225" cy="309" rx="30" ry="13" transform="rotate(-11 225 309)" fill="#c8baa4" stroke="#f7f2e8" stroke-width="3"/><ellipse cx="340" cy="309" rx="30" ry="13" transform="rotate(-11 340 309)" fill="#c8baa4" stroke="#f7f2e8" stroke-width="3"/><ellipse cx="454" cy="309" rx="30" ry="13" transform="rotate(-11 454 309)" fill="#c8baa4" stroke="#f7f2e8" stroke-width="3"/><text x="654" y="228" text-anchor="end" fill="var(--gift-color)" font-size="20" font-weight="700">防护缓冲层</text>
<ellipse cx="191" cy="342" rx="26" ry="24" fill="url(#assembly-orange)" stroke="#b46118"/><path d="M187 320q5-5 10-2" stroke="#677343" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="305" cy="342" rx="26" ry="24" fill="url(#assembly-orange)" stroke="#b46118"/><path d="M301 320q5-5 10-2" stroke="#677343" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="420" cy="342" rx="26" ry="24" fill="url(#assembly-orange)" stroke="#b46118"/><path d="M416 320q5-5 10-2" stroke="#677343" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="225" cy="382" rx="26" ry="24" fill="url(#assembly-orange)" stroke="#b46118"/><path d="M221 360q5-5 10-2" stroke="#677343" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="340" cy="382" rx="26" ry="24" fill="url(#assembly-orange)" stroke="#b46118"/><path d="M336 360q5-5 10-2" stroke="#677343" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="454" cy="382" rx="26" ry="24" fill="url(#assembly-orange)" stroke="#b46118"/><path d="M450 360q5-5 10-2" stroke="#677343" stroke-width="3" fill="none" stroke-linecap="round"/><text x="654" y="319" text-anchor="end" fill="var(--gift-color)" font-size="20" font-weight="700">秭归脐橙</text>
<path d="M81 438l69 96v22l-69 -96Z" fill="#e5dbca"/><path d="M150 534l396 -79v22l-396 79Z" fill="#d8cbb6"/><path d="M81 438l396 -79 69 96-396 79Z" fill="url(#assembly-foam)"/><ellipse cx="191" cy="459" rx="30" ry="13" transform="rotate(-11 191 459)" fill="#c8baa4" stroke="#f7f2e8" stroke-width="3"/><ellipse cx="305" cy="459" rx="30" ry="13" transform="rotate(-11 305 459)" fill="#c8baa4" stroke="#f7f2e8" stroke-width="3"/><ellipse cx="420" cy="459" rx="30" ry="13" transform="rotate(-11 420 459)" fill="#c8baa4" stroke="#f7f2e8" stroke-width="3"/><ellipse cx="225" cy="499" rx="30" ry="13" transform="rotate(-11 225 499)" fill="#c8baa4" stroke="#f7f2e8" stroke-width="3"/><ellipse cx="340" cy="499" rx="30" ry="13" transform="rotate(-11 340 499)" fill="#c8baa4" stroke="#f7f2e8" stroke-width="3"/><ellipse cx="454" cy="499" rx="30" ry="13" transform="rotate(-11 454 499)" fill="#c8baa4" stroke="#f7f2e8" stroke-width="3"/><text x="654" y="418" text-anchor="end" fill="var(--gift-color)" font-size="20" font-weight="700">定制果托</text>
<path d="M81 532l69 96v52l-69 -96Z" fill="var(--gift-color)"/><path d="M150 628l396 -79v52l-396 79Z" fill="var(--gift-color)"/><path d="M81 532l396 -79 69 96-396 79Z" fill="#d8c29b"/><text x="654" y="512" text-anchor="end" fill="var(--gift-color)" font-size="20" font-weight="700">盒身</text>
</svg></div><a class="hd-link" data-hd="assembly" target="_blank" rel="noopener"><img alt="分层展示盒盖、缓冲层、橙果、内托和盒身"></a><a class="assembly-reference" target="_blank" rel="noopener" hidden>查看原结构分解图</a><p>由上至下：盒盖、防护缓冲层、秭归脐橙、定制果托、盒身。</p></section>
<section><h2>包装组合展示</h2><a class="hd-link" data-hd="boxes" target="_blank" rel="noopener"><img alt="闭合礼盒、开盒与果托"></a><a class="hd-link" data-hd="bag" target="_blank" rel="noopener"><img alt="配套手提礼袋"></a><a class="hd-board" target="_blank" rel="noopener">查看四季包装中的本季 4K 总览 ↗</a></section>
<div class="gift-legend">${['360° 旋转查看','六面高清展示','结构分解','组合陈列'].map((label,i)=>`<span><img src="assets/season-gifts/legend-${i}.webp" alt="">${label}</span>`).join('')}</div>
</div><div class="gift-tools"><button id="rotate">360° 旋转查看</button><button id="details">包装细节</button><button id="archive">品种档案</button></div><div id="pack-label"></div></div>`;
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
function restoreRoute(){if ($('#modal').open) $('#modal').close();const i=routes.indexOf(location.hash.slice(1));go(i<0?0:i,false)}
addEventListener('popstate',restoreRoute);addEventListener('hashchange',restoreRoute);
function openMenu() {
  const current = Number($('.app-page.focus').dataset.page);
  const items = titles.map((_, index) => directoryButton(index, true, current)).join('');
  modal('<h2>探索橙乡</h2><div class="feature-menu">' + items + '</div><p><a href="photo-credits.html">图片来源与许可</a></p>');
}

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.go!==undefined)go(+b.dataset.go);if(b.dataset.variety!==undefined)showVariety(+b.dataset.variety);if(b.dataset.menuPage!==undefined){$('#modal').close();go(+b.dataset.menuPage)}if(b.classList.contains('menu')||b.hasAttribute('data-more'))openMenu();});
function showVariety(i){let v=varieties[i];modal(`<h2>${v.season} · ${v.name}</h2>${photo(v.image,'','max-height:350px')}<p>上市参考：${v.time}<br>${v.flavor}</p><p class="caption">资料：专项赛赛事策略单。图片为季节场景配图。</p>${packageLabel(i)}`)}
function dataTab(i){document.querySelectorAll('#datatabs button').forEach((b,n)=>b.classList.toggle('active',n===i));const view = $('#dataview'); view.closest('.app-page').classList.toggle('season-ring-fit', i === 0); view.replaceChildren(); $('#climate-tab').hidden = i !== 2; $('#evidence').hidden = i !== 1; if (i === 0) mountSeasonRing(view, varieties); if(i===1)mountVarietyCompare(view,varieties);}
$('#datatabs').onclick=e=>{if(e.target.dataset.tab!==undefined)dataTab(+e.target.dataset.tab)};const initialDataView=new URLSearchParams(location.search).get('view');
dataTab(initialDataView==='climate'?2:initialDataView==='varieties'?1:0);
let theme=0,generatedTheme=0;const themes=[['orchard-photo','山水橙乡','一江清水，满山橙香'],['summer-minai-v2','四季丰收','四时有鲜橙，一橙知秭归'],['studio-drink','夏日鲜饮','一杯鲜橙，满桌夏意'],['winter-newhall-cut-v2','枝头橙香','一树青叶，一枝金橙']];
document.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>{theme=+b.dataset.theme;document.querySelectorAll('[data-theme]').forEach(x=>x.classList.toggle('active',x===b))});
function generate(){generatedTheme=theme;const t=themes[theme];$('#creative').innerHTML=photo(t[0])+`<div class="postertext"><h3>${t[1]}</h3><p>${t[2]}</p><p>橘颂数绘 · 智绘橙乡</p></div>`;}$('#generate').onclick=generate;generate();
async function exportPoster(preview){try{const t=themes[generatedTheme],im=new Image();im.src=photoUrl(t[0]);await im.decode();const c=document.createElement('canvas');c.width=900;c.height=1200;const ctx=c.getContext('2d'),ratio=Math.max(900/im.width,1200/im.height);ctx.drawImage(im,(900-im.width*ratio)/2,(1200-im.height*ratio)/2,im.width*ratio,im.height*ratio);let grad=ctx.createLinearGradient(0,0,0,900);grad.addColorStop(0,'#073b55c9');grad.addColorStop(1,'#073b5500');ctx.fillStyle=grad;ctx.fillRect(0,0,900,1200);ctx.fillStyle='white';ctx.font='bold 78px Microsoft YaHei';ctx.fillText(t[1],65,150);ctx.font='30px Microsoft YaHei';ctx.fillText(t[2],65,220);ctx.font='24px Microsoft YaHei';ctx.fillText('橘颂数绘 · 智绘橙乡',65,1120);const url=c.toDataURL('image/png');
if(preview){
  modal('<h2>摄影海报</h2><p>长按图片可打开手机浏览器的图片菜单。</p><img id="poster-full" alt="当前主题摄影海报" style="width:100%;height:auto">');
  $('#poster-full').src=url;
}else{
  const a=document.createElement('a');a.download='橙乡摄影海报.png';a.href=url;a.click();
}}catch(e){modal('<p>当前浏览器无法保存图片，请在系统浏览器中打开本网站后重试。</p>')}};
$('#download').onclick=()=>exportPoster(false);
$('#preview-poster').onclick=()=>exportPoster(true);
let pack=0, giftAngle=0, giftPitch=0, giftPointer=null;
const giftStage=$('#gift-stage');
function rotateGift(delta, vertical=0){
 giftPitch=(giftPitch+vertical)%360;
 giftAngle=(giftAngle+delta)%360;
 giftStage.classList.toggle('turned',giftStage.classList.contains('gift-open') || Math.abs(giftAngle)+Math.abs(giftPitch)>0.01);
 $('.gift-solid').style.transform=`rotateX(${giftPitch-3}deg) rotateY(${giftAngle+12}deg)`;
}
function selectGift(i){
 pack=i;
 giftStage.classList.remove('gift-open');
 giftAngle=0;giftPitch=0;rotateGift(0);
 const view=$('.gift-view');
 view.style.setProperty('--gift-color',['#52623a','#147884','#a34f17','#8f2525'][i]);
 for(const part of ['front','side','right','back','lid','base'])view.style.setProperty('--gift-'+part,`url("${giftPath(i,part)}")`);
 for(const part of ['scene','hero'])$('.gift-'+part).src=giftPath(i,part);
 const hd=part=>'assets/gift-hd/'+i+'-'+part+'.webp';
 const interior=giftStage.querySelector('.gift-inside');
 interior.src=hd('assembly');
 interior.alt=varieties[i].name+'礼盒结构分解：盒盖、防护缓冲层、橙果、定制果托和盒身';
 view.querySelectorAll('[data-hd]').forEach(link=>{
   link.href=hd(link.dataset.hd);
   link.querySelector('img').src=link.href;
 });
 const assemblyModel=view.querySelector('.assembly-model');
 assemblyModel.hidden=i===0;
 view.querySelector('[data-hd="assembly"]').hidden=i!==0;
 const assemblyReference=view.querySelector('.assembly-reference');
 assemblyReference.hidden=i===0;
 assemblyReference.href=hd('assembly');
 assemblyModel.querySelector('.assembly-cover-art').setAttribute('href',giftPath(i,'front'));
 $('.hd-board').href=hd('4k');
 $('.gift-heading b').textContent=varieties[i].season+' · '+varieties[i].name;
 $('.gift-lid-name').textContent=varieties[i].season+' · '+varieties[i].name;
 $('.gift-heading h2').textContent=['峡江春韵','峡江清夏','峡山丰颂','橘颂岁礼'][i];
 $('.gift-heading p').textContent=['春山花醒 · 伦晚橙香','三峡蜜语 · 夏橙清甜','金秋九月 · 红橙满峡','冬雪凝香 · 橙礼纳福'][i];
 $('#pack-label').innerHTML=packageLabel(i);
 document.querySelectorAll('[data-pack]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.pack)===i));
}
document.querySelectorAll('[data-pack]').forEach(b=>b.onclick=()=>selectGift(Number(b.dataset.pack)));
function toggleGift() {
 const opening = !giftStage.classList.contains('gift-open');
 giftStage.classList.toggle('gift-open', opening);
 // Tilt toward the viewer to show the tray when the lid opens.
 giftAngle = opening ? -12 : 0;
 giftPitch = opening ? 3 : 0;
 rotateGift(0);
}
giftStage.onpointerdown = e => {
 if (!e.isPrimary || e.button !== 0 || giftPointer) return;
 giftPointer = {id:e.pointerId, x:e.clientX, y:e.clientY, dragged:false};
 giftStage.setPointerCapture(e.pointerId);
};
giftStage.onpointermove = e => {
 if (giftPointer?.id !== e.pointerId) return;
 const dx = e.clientX - giftPointer.x, dy = e.clientY - giftPointer.y;
 if (!giftPointer.dragged && Math.hypot(dx,dy) < 7) return;
 giftPointer.dragged = true;
 rotateGift(dx * .7, dy * .7);
 giftPointer.x = e.clientX;
 giftPointer.y = e.clientY;
};
giftStage.onpointerup = e => {
 if (giftPointer?.id === e.pointerId) giftPointer = null;
};
giftStage.onpointercancel = giftStage.onlostpointercapture = () => giftPointer = null;
$('#rotate').onclick=()=>{giftStage.scrollIntoView({block:'center'});rotateGift(90)};
$('#archive').onclick=()=>showVariety(pack);
$('#details').onclick=toggleGift;
selectGift(0);
restoreRoute();

window.addEventListener('message',event=>{
  const frame=document.querySelector('[data-page="2"] iframe');
  if(event.origin!==location.origin||event.source!==frame?.contentWindow)return;
  if(event.data==='origin-map-open')frame.classList.add('origin-map-full');
  if(event.data==='origin-map-close')frame.classList.remove('origin-map-full');
});

const visibleViewport = window.visualViewport;
if (visibleViewport) {
  const updateViewportHeight = () => {
    if (visibleViewport.scale === 1) document.documentElement.style.setProperty('--app-visible-height', visibleViewport.height + 'px');
  };
  visibleViewport.addEventListener('resize', updateViewportHeight);
  updateViewportHeight();
}
