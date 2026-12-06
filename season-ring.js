function mountSeasonRing(root, varieties) {
  root.innerHTML = `<section class="card season-ring">
<header><h3>四季橙期环形图</h3><p>鼠标移到月份或色块上查看说明，手机上轻点即可。</p></header>
<svg id="season-ring-wheel" viewBox="0 0 400 400" role="group" aria-label="四季品种参考上市月份"></svg>
<ul class="legend" id="season-ring-legend" aria-label="品种与参考上市期"></ul>
<section id="season-ring-detail" aria-live="polite"><strong id="season-ring-heading"></strong><p id="season-ring-summary"></p></section>
<footer>数据来源：专项赛赛事策略单。上市窗口供参考，实际时间随产地和气候变化。</footer>
</section>`;
  const wheel = root.querySelector('#season-ring-wheel');
  const colors = ['#00624e', '#05547b', '#93410d', '#4b357d'];
  varieties = varieties.map((variety, index) => ({...variety, color:colors[index]}));
  const ns = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs = {}, content = '') {
    const node = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (content) node.textContent = content;
    return node;
  }
  function point(radius, degrees) {
    const angle = (degrees - 90) * Math.PI / 180;
    return [200 + radius * Math.cos(angle), 200 + radius * Math.sin(angle)];
  }
  function arc(inner, outer, degrees) {
    const start = degrees - 13.7, end = degrees + 13.7;
    return `M${point(outer,start)} A${outer},${outer} 0 0 1 ${point(outer,end)}
            L${point(inner,end)} A${inner},${inner} 0 0 0 ${point(inner,start)} Z`;
  }
  const sectors = [], monthButtons = [];
  let pinned = {month:5, variety:null};
  function show({month, variety}) {
    const matches = varieties.filter(item => item.months.includes(month));
    root.querySelector('#season-ring-heading').textContent = variety ? `${month} 月 · ${variety.name}` : `${month} 月 · 参考上市`;
    root.querySelector('#season-ring-summary').textContent = variety
      ? `${variety.season}季代表品种，参考上市期为 ${variety.time}。`
      : matches.length ? matches.map(item => `${item.name}（${item.time}）`).join('、')
      : '四个品种在本资料中无参考上市记录。';
    for (const item of sectors) {
      const active = item.month === month && (!variety || item.variety === variety);
      item.el.classList.toggle('active', active);
      item.el.classList.toggle('dim', !active);
      item.el.setAttribute('aria-pressed', String(pinned.month === item.month && pinned.variety === item.variety));
    }
    for (const item of monthButtons) {
      item.el.setAttribute('aria-pressed', String(item.month === month));
    }
  }
  function bind(el, month, variety, label) {
    const choice = {month, variety};
    el.classList.add('mark');
    el.setAttribute('tabindex','0');
    el.setAttribute('role','button');
    el.setAttribute('aria-label',label);
    function select() { pinned = choice; show(choice); }
    el.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') show(choice); });
    el.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') show(pinned); });
    el.addEventListener('focus', () => show(choice));
    el.addEventListener('blur', () => show(pinned));
    el.addEventListener('click', select);
    el.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(); }
    });
  }
  for (let month = 1; month <= 12; month++) {
    const angle = (month - 1) * 30;
    varieties.forEach((variety, index) => {
      const found = variety.months.includes(month);
      const inner = 56 + index * 25;
      const el = svg('path',{d:arc(inner,inner+22,angle),fill:found ? variety.color : '#d8e6e7'});
      if (found) {
        el.classList.add('sector');
        bind(el,month,variety,`${month} 月，${variety.name}，参考上市期 ${variety.time}`);
        sectors.push({el,month,variety});
      } else el.setAttribute('aria-hidden','true');
      wheel.append(el);
    });
    const [x,y] = point(178,angle);
    const el = svg('g');
    el.append(svg('circle',{cx:x,cy:y,r:18,class:'month-hit'}),svg('text',{x,y:y+1,'text-anchor':'middle','dominant-baseline':'middle'},String(month)));
    bind(el,month,null,`查看 ${month} 月上市品种`);
    monthButtons.push({el,month});
    wheel.append(el);
  }
  wheel.append(svg('text',{x:200,y:198,'text-anchor':'middle',class:'center-title'},'四季橙期'),svg('text',{x:200,y:220,'text-anchor':'middle',class:'center-caption'},'月份 · 上市期'));
  const legend = root.querySelector('#season-ring-legend');
  for (const item of varieties) {
    const li = document.createElement('li'), key = document.createElement('i'), name = document.createElement('strong');
    key.style.background = item.color;
    name.textContent = item.name;
    li.append(key,name,item.time);
    legend.append(li);
  }
  show(pinned);
}
