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
const root=document.querySelector('#knowledge-guide');
root.innerHTML=`<aside class="chat-history"><div class="history-title"><h2>历史对话</h2><button class="history-close" aria-label="关闭历史">×</button></div><button class="new-chat">＋ 新对话</button><input class="history-search" placeholder="搜索历史" aria-label="搜索历史对话"><div class="history-list"></div><small>历史保存在当前设备</small></aside><div class="chat-workspace"><section class="chat-topics"><h2>按主题找问题</h2><div class="topic-buttons"></div><div class="topic-prompts"></div></section><section class="chat-surface"><header><h2>问橙对话</h2><div><button class="history-open">历史</button><button class="new-chat">＋ 新对话</button></div></header><div class="chat-messages" role="log" aria-live="polite"></div><form class="chat-composer"><textarea maxlength="160" rows="2" placeholder="想问什么，直接说…" aria-label="输入问题"></textarea><button class="chat-send" aria-label="发送">↑</button></form><p class="chat-status" role="status">提问将发送至阿里云。AI 回答仅供参考，请勿输入个人隐私。</p></section></div>`;
const $=s=>root.querySelector(s), endpoint=window.orangeKnowledgeConfig?.endpoint;
const groups={'上市':[0,1,2,3,4],'口味与口碑':[5,6,7,8],'品种区别':[9],'橘文化':[10,11,12,13],'其他问题':[]};
const key='orange-chat-history-v1';let sessions=[],active=null,topic='上市',pending=false,controller;
try{const saved=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(saved))sessions=saved.filter(s=>s&&typeof s.id==='string'&&Array.isArray(s.messages)).slice(0,50);}catch{}
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function save(){try{localStorage.setItem(key,JSON.stringify(sessions.slice(0,50)));}catch{$('.chat-status').textContent='本机存储已满或不可用，本次对话暂未保存。';}}
function current(){return sessions.find(s=>s.id===active)}
function history(){const host=$('.history-list');host.replaceChildren();const search=$('.history-search').value.trim();sessions.filter(s=>!search||s.title.includes(search)||s.messages.some(m=>m.text.includes(search))).forEach(s=>{const row=el('div',undefined,'history-row'+(s.id===active?' selected':''));const open=el('button',undefined,'history-item');open.append(el('strong',s.title),el('small',new Date(s.time).toLocaleDateString('zh-CN')+' · '+s.topic));open.onclick=()=>{if(pending)return;active=s.id;render();root.classList.remove('history-visible')};const del=el('button','×','history-delete');del.setAttribute('aria-label','删除对话：'+s.title);del.onclick=()=>{if(pending)return;if(!confirm('删除这段历史对话？'))return;sessions=sessions.filter(x=>x.id!==s.id);if(active===s.id)active=null;save();render()};row.append(open,del);host.append(row)});if(!host.childNodes.length)host.append(el('p','暂无历史对话','history-empty'))}
function render(){history();const host=$('.chat-messages');host.replaceChildren();const list=current()?.messages||[];if(!list.length){host.append(el('div','你好，我是问橙。可以聊四季鲜橙，也可以选择「其他问题」自由提问。','chat-welcome'));return}list.forEach(m=>{const box=el('article',undefined,'chat-message '+m.role);if(m.role==='assistant')box.append(el('strong','🍊 问橙','assistant-name'));box.append(el('div',m.text,'message-body'));if(m.sources?.length){const sources=el('div',undefined,'message-sources');m.sources.forEach(s=>{try{const u=new URL(s.url,location.href);if(!['http:','https:'].includes(u.protocol))return;const a=el('a',s.title+' ↗');a.href=u.href;a.target='_blank';a.rel='noopener';sources.append(a)}catch{}});box.append(sources)}if(m.role==='assistant')box.append(el('small',m.mode==='general'?'通用回答':m.mode==='local'?'项目资料 · 离线可用':'项目资料回答','message-mode'));host.append(box)});host.scrollTop=host.scrollHeight}
function choose(name){topic=name;root.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===name)));const host=$('.topic-prompts');host.replaceChildren();groups[name].slice(0,3).forEach(i=>{const b=el('button',rows[i][0]);b.onclick=()=>ask(rows[i][0],i);host.append(b)});if(name==='其他问题')host.append(el('small','自由提问，聊聊项目之外的话题。'))}
Object.keys(groups).forEach(name=>{const b=el('button',name);b.dataset.topic=name;b.onclick=()=>choose(name);$('.topic-buttons').append(b)});
function newChat(){if(pending)return;active=null;render();$('.chat-composer textarea').value='';root.classList.remove('history-visible')}
root.querySelectorAll('.new-chat').forEach(b=>b.onclick=newChat);$('.history-open').onclick=()=>root.classList.add('history-visible');$('.history-close').onclick=()=>root.classList.remove('history-visible');$('.history-search').oninput=history;
async function ask(question,card){if(pending||!question.trim())return;let session=current();if(!session){session={id:globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2),title:question.slice(0,28),time:Date.now(),topic,messages:[]};sessions.unshift(session);sessions=sessions.slice(0,50);active=session.id}
const prior=session.messages.filter(m=>!m.failed).slice(-8).map(m=>({role:m.role,content:m.text.slice(0,1800)}));session.messages.push({role:'user',text:question});const reply={role:'assistant',text:'正在思考…',mode:'general'};session.messages.push(reply);render();pending=true;$('.chat-send').disabled=true;controller=new AbortController();const timer=setTimeout(()=>controller.abort(),30000);
try{if(card!==undefined){const r=rows[card];reply.text=r[1]+'\n'+r[2];reply.sources=[{title:r[3][0],url:r[3][1]}];reply.mode='local'}else if(/^(你好|您好|嗨|hello|hi)[！!。\s]*$/i.test(question)){reply.text='你好，我是问橙。想聊聊橙子，还是有其他问题？';reply.mode='general'}else{if(!navigator.onLine||!endpoint)throw new Error('offline');const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,history:prior}),signal:controller.signal});if(!response.ok)throw new Error(response.status===429?'busy':'service');const data=await response.json();if(typeof data.answer!=='string'||data.answer.length>1800||!Array.isArray(data.sources))throw new Error('response');reply.text=data.answer;reply.sources=data.sources;reply.mode=data.mode;}}
catch(e){reply.text=e.message==='offline'?'当前无法联网，可先通过上方主题查看项目资料。':e.message==='busy'?'提问较频繁，请稍后再试。':'联网回答暂不可用，请稍后重试；也可以查看上方主题资料。';reply.failed=true}
finally{clearTimeout(timer);pending=false;$('.chat-send').disabled=false;session.time=Date.now();save();render()}}
$('.chat-composer').onsubmit=e=>{e.preventDefault();const q=$('.chat-composer textarea');const text=q.value.trim();if(text&&!pending){q.value='';ask(text)}};
$('.chat-composer textarea').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('.chat-composer').requestSubmit()}};
if(sessions.length)active=sessions[0].id;choose('上市');render();
})();
