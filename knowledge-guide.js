(() => {

const base='./';
const catalog=['项目四季橙期 · 参考上市期及品种说明',base+'#data'];
const feedback=['京东消费决策中心 · 平台口碑摘要','https://dir.jd.com/guide/jd-geo-guide-zi-gui-qi-cheng-v1'];
const poem=['汨罗市政府网站 · 《橘颂》相关资料','https://www.miluo.gov.cn/28041/28046/31065/content_2295868.html'];
const culture=['湖北省文化和旅游厅 · 屈子行吟','https://wlt.hubei.gov.cn/bmdt/ztzl/wltztzyhhdxjc/wltztzyhhdxjcyxxl/wltztzyhbdxjclswh/202608/t20260827_6002282.shtml'];
const fruits=varieties.map(({name,time,flavor})=>[name,time,flavor]);
const period=fruits.map(([n,t,f])=>[n+'什么时候上市？',n+'参考上市期为'+t+'。',f+'。月份沿用产业数据智览，实际到货以当季供应为准。',catalog,'查看四季橙期','data']);
const rows=[
['几月买什么橙？','春选伦晚，夏看蜜奈，秋看九月红，冬看纽荷尔。',fruits.map(([n,t])=>n+' '+t).join(' · ')+'。2月和8月未被本项目四款代表品种的参考月份覆盖。',catalog,'查看四季橙期','data'],
...period,
['九月红口碑如何？','平台反馈提到皮薄多汁，也有买家觉得果实偏小。','平台摘要未披露逐条评价和样本量，无法据此推断所有消费者的评价。',feedback,'查看产业资料','data'],
['伦晚是什么口味？','项目把伦晚描述为晚熟甘醇、带蜜香。','风味描述供比较，实际甜酸感受会随成熟度和批次变化。',catalog,'查看品种对比','data'],
['纽荷尔口味怎么样？','项目将纽荷尔描述为橙香浓、滋味浓郁。','同一品种的口感也会随成熟度和批次变化。',catalog,'查看品种对比','data'],
['喜欢多汁的橙该看哪款？','可先看九月红，项目资料将它描述为汁多、脆甜。','九月红参考上市期为9—11月。',catalog,'进入智能选橙','selection'],
['四个品种有什么区别？','先看上市月份，再比较各款风味。',fruits.map(([n,t,f])=>n+'（'+t+'）'+f).join('；')+'。',catalog,'查看品种对比','data'],
['《橘颂》和秭归有什么关系？','秭归是项目讲述屈原故里文化的起点，《橘颂》是其中的文化线索。','屈原借橘树表达扎根故土的品格，项目用这一意象串联四季鲜橙和包装。',poem,'看橙乡产地','origin'],
['《橘颂》里的橘树寓意什么？','橘树寄托了扎根故土、坚守品格的志向。','可以从橘树与生长之地的关系，理解作品如何以物写志。',poem,'回到品牌首页','home'],
['屈原是谁？','屈原是战国时期楚国诗人。','《离骚》和《橘颂》是了解其作品与志向的入口。',culture,'看橙乡产地','origin'],
['屈原和秭归有什么关系？','秭归以屈原故里闻名。','当地以屈原故里、诗词吟唱和端午民俗传承屈原文化。',culture,'看橙乡产地','origin']
];
const groups={'上市':[0,1,2,3,4],'口味与口碑':[5,6,7,8],'品种区别':[9],'橘文化':[10,11,12,13]};
const root=document.querySelector('#knowledge-guide');
const $=s=>root.querySelector(s), q=$('#q');
const suggestions=$('.suggestions');
const endpoint=window.orangeKnowledgeConfig?.endpoint || '';
const artQuestion='画一幅峡江橙园采摘图';
const hint=document.createElement('p');hint.className='knowledge-hint';
hint.textContent='选常见问题直接看答案。自己输入问题时，点「提问」。';
const status=document.createElement('p');status.className='meta';status.id='knowledge-status';status.setAttribute('role','status');
const privacy=document.createElement('p');privacy.className='meta';
privacy.textContent=endpoint?'提问后将发送至阿里云生成回答，请勿输入个人隐私。主题知识卡片可离线查看。':'当前使用本地知识卡片，联网问答准备中。';
$('form').after(hint,status,privacy);
let pending=null,serial=0;
function cancelPending(){serial++;pending?.abort();pending=null;$('.send').disabled=false;root.removeAttribute('aria-busy');}
function resetStatus(){status.textContent=!navigator.onLine?'离线 · 本地知识卡片':endpoint?'联网问答 · 根据项目资料回答':'本地知识卡片';}
function button(text,action){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=action;return b}
function match(raw){
 const t=raw.replace(/[\s？?，。！]/g,'');
 if(/下单|多少钱|价格|配送|运费|发货|保质|病|药|天气|坐标|地址|怎么种/.test(t))return -1;
 if(/屈原.*(?:是谁|介绍)|介绍.*屈原/.test(t))return 12;
 if(/屈原.*秭归|秭归.*屈原|屈原.*故里/.test(t))return 13;
 if(/四种|四季|四个/.test(t)&&/上市|几月|月份|时间轴/.test(t))return 0;
 if(/橘颂|屈原/.test(t))return /寓意|象征|品格|精神/.test(t)?11:10;
 if(/区别|对比|比较|差别/.test(t))return 9;
 const i=fruits.findIndex(([n])=>t.includes(n));
 if(i>=0){
  if(/上市|几月|月份|时候|哪月|季节|能吃|有卖|能买|买到|熟/.test(t))return i+1;
  if(/口碑|评价|反馈|好评/.test(t))return i===2?5:-1;
  if(/口味|风味|甜|酸|好吃|味道|口感|多汁/.test(t))return [6,-1,5,7][i];
  return -1;
 }
 if(/几月买什么|哪个月买什么|什么季节买什么|每个月.*橙|当季.*橙|几月份.*什么/.test(t))return 0;
 if(/多汁|汁多/.test(t))return 8;
 return -1;
}
function link(label,url){const a=document.createElement('a');a.textContent=label+' ↗';a.href=url;a.target='_blank';a.rel='noopener';return a}
function revealAnswer(){
 const result=$('#knowledge-result');
 result.focus({preventScroll:true});
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 result.scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'});
}
function appendTimeline(host){
 const figure=document.createElement('figure');
 const months=document.createElement('div');months.className='knowledge-months';months.setAttribute('aria-hidden','true');
 months.append(document.createElement('span'));
 for(let month=1;month<=12;month++){
  const tick=document.createElement('span');tick.textContent=month;months.append(tick);
 }
 figure.append(months);
 for(const variety of varieties){
  const row=document.createElement('div');row.className='knowledge-month-row';
  row.setAttribute('role','img');row.setAttribute('aria-label',variety.name+' '+variety.time);
  const name=document.createElement('strong');name.textContent=variety.name;row.append(name);
  for(let month=1;month<=12;month++){
   const cell=document.createElement('i');
   if(variety.months.includes(month))cell.className='active';
   row.append(cell);
  }
  figure.append(row);
 }
 const caption=document.createElement('figcaption');caption.textContent='参考上市月份，数据来自专项赛赛事策略单。纽荷尔跨年显示。';
 figure.append(caption);host.append(figure);
}
function show(question,i){
 cancelPending();resetStatus();
 const host=$('#knowledge-result');host.replaceChildren();
 const user=document.createElement('p');user.className='question';user.textContent=question;host.append(user);
 const box=document.createElement('div');box.className='answer';host.append(box);
 const answer=document.createElement('strong');box.append(answer);
 if(i<0){
  answer.textContent='现有资料还答不了这个问题。';
  const p=document.createElement('p');p.textContent='可以继续问上市时间或消费者反馈。';box.append(p);
  const next=document.createElement('div');next.className='chips';[1,5].forEach(n=>next.append(button(rows[n][0],()=>show(rows[n][0],n))));box.append(next);return;
 }
 const [,text,detail,source,label,route]=rows[i];answer.textContent=text;
 const p=document.createElement('p');p.textContent=detail;box.append(p);
 const src=document.createElement('div');src.className='meta';src.append('出处 · ',link(...source));box.append(src);
 const links=document.createElement('div');links.className='links';links.append(link(label,base+'#'+route));box.append(links);
}
Object.keys(groups).forEach(name=>{const b=button(name,()=>topic(name));b.dataset.topic=name;$('.tabs').append(b)});
function topic(name){root.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===name)));suggestions.open=false;
 const choices=groups[name].map(i=>[rows[i][0],i]);
 if(name==='上市')choices.unshift(['四种脐橙分别几月上市？',0]);
 if(name==='品种区别')choices.push([artQuestion]);
 $('.suggestion-list').replaceChildren(...choices.map(([question,card])=>button(question,()=>{
  suggestions.open=false;
  ask(question,card);
  revealAnswer();
 })));
}
suggestions.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&suggestions.open){
  suggestions.open=false;
  suggestions.querySelector('summary').focus();
 }
});
root.addEventListener('focusout',event=>{
 if(event.relatedTarget&&!suggestions.contains(event.relatedTarget))suggestions.open=false;
});
document.addEventListener('click',event=>{
 if(!suggestions.contains(event.target))suggestions.open=false;
});
async function ask(question,card=match(question)){
 if(/画|生成|插画/.test(question)&&/果园|橙园|采摘/.test(question)){
  cancelPending();resetStatus();
  const title=document.createElement('p');title.className='question';title.textContent=question;
  const figure=document.createElement('figure');
  const img=document.createElement('img');img.src=base+'assets/picking-sample.webp';img.alt='果农在橙园里采摘成熟的橙子';
  const caption=document.createElement('figcaption');caption.textContent='AI 预生成图像 · 采摘场景示例';
  figure.append(img,caption);$('#knowledge-result').replaceChildren(title,figure);
  return;
 }
 show(question,card);
 if(card===0||card===9)appendTimeline($('#knowledge-result'));
 if(card===12||card===13||!endpoint||!navigator.onLine)return;
 const current=serial,controller=new AbortController();pending=controller;
 const timer=setTimeout(()=>controller.abort(),30000);
 $('.send').disabled=true;root.setAttribute('aria-busy','true');status.textContent='正在根据项目资料整理回答…';
 try{
  const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question}),signal:controller.signal});
  if(!response.ok)throw new Error('service');
  const data=await response.json();
  if(typeof data.answer!=='string'||data.answer.length>1800||!Array.isArray(data.sources))throw new Error('response');
  if(!data.sources.every(source=>source&&typeof source.url==='string'&&typeof source.title==='string'&&['http:','https:'].includes(new URL(source.url,location.href).protocol)))throw new Error('source');
  if(current!==serial)return;
  const box=$('.answer');box.replaceChildren();
  const title=document.createElement('strong');title.textContent=data.mode==='ai'?'问橙助手 · AI 回答':'项目资料范围提示';
  const content=document.createElement('p');content.textContent=data.answer;content.style.whiteSpace='pre-wrap';box.append(title,content);
  if(data.sources.length){
   const sources=document.createElement('div');sources.className='meta';sources.append('依据资料 · ');
   const seen=new Set();
   data.sources.forEach(source=>{
    if(typeof source.url!=='string'||typeof source.title!=='string'||seen.has(source.url))return;
    const url=new URL(source.url,location.href);if(!['http:','https:'].includes(url.protocol))return;
    seen.add(source.url);sources.append(link(source.title,url.href),document.createElement('br'));
   });box.append(sources);
  }
  const note=document.createElement('p');note.className='meta';note.textContent=data.mode==='ai'?'AI 根据项目资料整理，具体上市情况以当季供应为准。':'可选择上方主题继续查看资料。';box.append(note);
  status.textContent=data.mode==='ai'?'已根据项目资料生成回答':'资料不足，未调用模型生成事实性回答';
 }catch{
  if(current===serial)status.textContent='联网问答暂不可用，已保留本地资料回答。';
 }finally{
  clearTimeout(timer);
  if(current===serial){pending=null;$('.send').disabled=false;root.removeAttribute('aria-busy');}
 }
}
$('form').onsubmit=e=>{e.preventDefault();const t=q.value.trim();if(t){suggestions.open=false;ask(t);q.value='';revealAnswer()}};
window.addEventListener('offline',()=>{cancelPending();resetStatus();});
window.addEventListener('online',resetStatus);
topic('上市');show(rows[1][0],1);
})();
