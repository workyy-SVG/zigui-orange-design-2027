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
const historyNotice=document.createElement('p');historyNotice.className='history-notice';historyNotice.setAttribute('role','status');historyNotice.style.cssText='font-size:12px;line-height:1.6;margin:8px 0';historyNotice.hidden=true;$('.history-list').before(historyNotice);
let recoveryRaw=null,historyReadable=true;
function notifyHistory(text){historyNotice.textContent=text;historyNotice.hidden=!text;}
function normalizeHistory(saved){
  if(!Array.isArray(saved))return [];
  const ids=new Set();
  return saved.filter(s=>s&&typeof s==='object'&&!Array.isArray(s)&&Array.isArray(s.messages)).map((s,index)=>{
    const messages=s.messages.filter(m=>m&&typeof m==='object'&&!Array.isArray(m)&&['user','assistant'].includes(m.role)&&typeof m.text==='string').map(m=>{
      const message={...m};
      if(m.role==='assistant'&&!['general','local','ai'].includes(m.mode))message.mode='general';
      if(m.failed!==undefined&&typeof m.failed!=='boolean')delete message.failed;
      if(m.sources!==undefined){
        if(!Array.isArray(m.sources))delete message.sources;
        else message.sources=m.sources.filter(source=>{
          if(!source||typeof source.title!=='string'||typeof source.url!=='string'||!source.url.trim())return false;
          try{return ['http:','https:'].includes(new URL(source.url,location.href).protocol);}catch{return false;}
        });
      }
      return message;
    });
    let id=typeof s.id==='string'&&s.id.trim()?s.id:'recovered-'+index;
    while(ids.has(id))id+='-recovered';ids.add(id);
    const title=typeof s.title==='string'&&s.title.trim()?s.title:(messages.find(m=>m.role==='user'&&m.text.trim())?.text||messages.find(m=>m.text.trim())?.text||'未命名对话').slice(0,28);
    const time=typeof s.time==='number'&&Number.isFinite(new Date(s.time).getTime())?s.time:null;
    const topic=typeof s.topic==='string'&&Object.hasOwn(groups,s.topic)?s.topic:'其他问题';
    return {...s,id,title,time,topic,messages,...(s.archivedCount===undefined?{}:{archivedCount:Number.isSafeInteger(s.archivedCount)&&s.archivedCount>=0?s.archivedCount:0})};
  }).slice(0,50);
}
try{
  const raw=localStorage.getItem(key);
  if(raw!==null){
    let saved;try{saved=JSON.parse(raw);}catch{saved=null;}
    sessions=normalizeHistory(saved);
    if(!Array.isArray(saved)||JSON.stringify(sessions)!==JSON.stringify(saved)){
      recoveryRaw=raw;notifyHistory('部分历史记录不完整，已保留可用内容和原文。');
    }
  }
}catch{historyReadable=false;notifyHistory('本机历史暂时无法读取，新对话暂不保存。');}
function backupHistory(raw){
  // Deduplicate identical recovery copies; compare the content on hash collisions.
  let hash=2166136261;for(let i=0;i<raw.length;i++)hash=Math.imul(hash^raw.charCodeAt(i),16777619);
  let backupKey=key+'-recovery-'+(hash>>>0).toString(16),existing=localStorage.getItem(backupKey);
  while(existing!==null&&existing!==raw){backupKey+='-copy';existing=localStorage.getItem(backupKey);}
  if(existing===null)localStorage.setItem(backupKey,raw);
}
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
async function archiveMessages(session,count){if(count<=0)return;const offset=Number.isSafeInteger(session.archivedCount)?session.archivedCount:0;await window.orangeHistoryArchive.append(session.id,session.title,offset,session.messages.slice(0,count));session.messages.splice(0,count);session.archivedCount=offset+count;notifyHistory('较早消息已归档在本机，可通过“导出历史”查看。');}
async function save(){try{
  if(!historyReadable)throw new Error('history_unreadable');
  if(recoveryRaw!==null){backupHistory(recoveryRaw);recoveryRaw=null;notifyHistory('异常历史原文已备份在本机，可用对话已保留。');}
  for(const session of sessions)if(session.messages.length>200)await archiveMessages(session,session.messages.length-200);
  const bytes=()=>new TextEncoder().encode(JSON.stringify(sessions.slice(0,50))).byteLength;
  for(const session of [...sessions].reverse()){if(bytes()<=2*1024*1024)break;await archiveMessages(session,Math.max(0,session.messages.length-(session.id===active?20:0)));}
  if(bytes()>2*1024*1024)throw new Error('history_capacity');
  localStorage.setItem(key,JSON.stringify(sessions.slice(0,50)));
}catch{notifyHistory('历史未能保存，原记录已保留；新内容刷新后可能丢失。');$('.chat-status').textContent='本机存储已满或不可用，本次对话暂未保存。';}}
const historyTools=document.createElement('div'),exportHistory=el('button','导出历史'),clearHistory=el('button','清空历史');historyTools.style.cssText='display:grid;gap:4px;margin:8px 0';for(const b of [exportHistory,clearHistory])b.style.cssText='width:100%;min-width:0;padding:4px;font-size:11px';historyTools.append(exportHistory,clearHistory);$('.history-list').before(historyTools);
exportHistory.onclick=async()=>{try{const data=[];for(const session of sessions){const archive=session.archivedCount?await window.orangeHistoryArchive.read(session.id):null;data.push({...session,messages:[...(archive?.chunks||[]).sort((a,b)=>a.offset-b.offset).flatMap(c=>c.messages),...session.messages]});}const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,sessions:data},null,2)],{type:'application/json'}));const a=el('a');a.href=url;a.download='问橙历史.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch{notifyHistory('历史导出未完成，请稍后重试。');}};
clearHistory.onclick=async()=>{if(pending||!confirm('清空当前设备的全部对话、归档及异常恢复副本？此操作不可撤销。'))return;try{await window.orangeHistoryArchive.clear();for(const name of Object.keys(localStorage))if(name===key||name.startsWith(key+'-recovery-'))localStorage.removeItem(name);sessions=[];active=null;recoveryRaw=null;historyReadable=true;notifyHistory('本机历史已清空');render();}catch{notifyHistory('部分历史未能清空，请稍后重试。');}};
function current(){return sessions.find(s=>s.id===active)}
function history(){const host=$('.history-list');host.replaceChildren();const search=$('.history-search').value.trim();sessions.filter(s=>!search||s.title.includes(search)||s.messages.some(m=>m.text.includes(search))).forEach(s=>{const row=el('div',undefined,'history-row'+(s.id===active?' selected':''));const open=el('button',undefined,'history-item');open.append(el('strong',s.title),el('small',(s.time===null?'时间未知':new Date(s.time).toLocaleDateString('zh-CN'))+' · '+s.topic));open.onclick=()=>{if(pending)return;active=s.id;render();root.classList.remove('history-visible')};const del=el('button','×','history-delete');del.setAttribute('aria-label','删除对话：'+s.title);del.onclick=()=>{if(pending)return;if(!confirm('删除这段历史对话？'))return;window.orangeHistoryArchive?.remove(s.id).catch(()=>notifyHistory('对话归档未能删除，请稍后重试。'));sessions=sessions.filter(x=>x.id!==s.id);if(active===s.id)active=null;save();render()};row.append(open,del);host.append(row)});if(!host.childNodes.length)host.append(el('p','暂无历史对话','history-empty'))}
function render(){history();const host=$('.chat-messages');host.replaceChildren();const list=current()?.messages||[];if(!list.length){host.append(el('div','你好，我是问橙。可以聊四季鲜橙，也可以选择「其他问题」自由提问。','chat-welcome'));return}list.forEach((m,index)=>{const box=el('article',undefined,'chat-message '+m.role);if(m.role==='assistant')box.append(el('strong','🍊 问橙','assistant-name'));box.append(el('div',m.text,'message-body'));if(m.sources?.length){const sources=el('div',undefined,'message-sources');m.sources.forEach(s=>{try{const u=new URL(s.url,location.href);if(!['http:','https:'].includes(u.protocol))return;const a=el('a',s.title+' ↗');a.href=u.href;a.target='_blank';a.rel='noopener';sources.append(a)}catch{}});box.append(sources)}if(m.failed&&typeof m.retryQuestion==='string'&&m.retryQuestion.trim()){const retry=el('button','重试这次提问','chat-retry');retry.disabled=pending;retry.onclick=()=>ask(m.retryQuestion,undefined,index);const restore=el('button','恢复到输入框','chat-restore');restore.onclick=()=>{const input=$('.chat-composer textarea');if(input.value&&input.value!==m.retryQuestion&&!confirm('替换当前输入框中的内容？'))return;input.value=m.retryQuestion;input.focus()};box.append(retry,restore);}if(m.role==='assistant')box.append(el('small',m.failed?'回答未完成':m.mode==='general'?'通用回答':m.mode==='local'?'项目资料 · 离线可用':'项目资料回答','message-mode'));host.append(box)});host.scrollTop=host.scrollHeight}
function choose(name){topic=name;root.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===name)));const host=$('.topic-prompts');host.replaceChildren();groups[name].slice(0,3).forEach(i=>{const b=el('button',rows[i][0]);b.onclick=()=>ask(rows[i][0],i);host.append(b)});if(name==='其他问题')host.append(el('small','自由提问，聊聊项目之外的话题。'))}
Object.keys(groups).forEach(name=>{const b=el('button',name);b.dataset.topic=name;b.onclick=()=>choose(name);$('.topic-buttons').append(b)});
function newChat(){if(pending)return;active=null;render();$('.chat-composer textarea').value='';root.classList.remove('history-visible')}
function buildQuestionRequest(question,prior){
  const history=prior.slice(),encoder=new TextEncoder();
  let body=JSON.stringify({question,history});
  while(encoder.encode(body).byteLength>16000&&history.length){
    history.shift();
    // Keep complete recent turns rather than an orphaned assistant reply.
    if(history[0]?.role==='assistant')history.shift();
    body=JSON.stringify({question,history});
  }
  return {body,trimmed:history.length<prior.length};
}
root.querySelectorAll('.new-chat').forEach(b=>b.onclick=newChat);$('.history-open').onclick=()=>root.classList.add('history-visible');$('.history-close').onclick=()=>root.classList.remove('history-visible');$('.history-search').oninput=history;
async function ask(question,card,retryIndex){if(pending||!question.trim())return;let session=current();if(!session){session={id:globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2),title:question.slice(0,28),time:Date.now(),topic,messages:[]};sessions.unshift(session);sessions=sessions.slice(0,50);active=session.id}
const retrying=Number.isInteger(retryIndex)&&session.messages[retryIndex]?.failed&&session.messages[retryIndex-1]?.role==='user'&&session.messages[retryIndex-1].text===question;const prior=(retrying?session.messages.slice(0,retryIndex-1):session.messages).filter(m=>!m.failed).slice(-8).map(m=>({role:m.role,content:m.text.slice(0,1800)}));let reply;if(retrying){reply=session.messages[retryIndex];Object.assign(reply,{text:'正在思考…',mode:'general',failed:false,sources:[]});}else{session.messages.push({role:'user',text:question});reply={role:'assistant',text:'正在思考…',mode:'general'};session.messages.push(reply);}pending=true;render();$('.chat-send').disabled=true;controller=new AbortController();const timer=setTimeout(()=>controller.abort(),30000);
try{if(card!==undefined){const r=rows[card];reply.text=r[1]+'\n'+r[2];reply.sources=[{title:r[3][0],url:r[3][1]}];reply.mode='local'}else if(/^(你好|您好|嗨|hello|hi)[！!。\s]*$/i.test(question)){reply.text='你好，我是问橙。想聊聊橙子，还是有其他问题？';reply.mode='general'}else{if(!navigator.onLine||!endpoint)throw new Error('offline');if(service?.blocked)throw new Error('service_paused');const payload=buildQuestionRequest(question,prior);$('.chat-status').textContent='提问将发送至阿里云。AI 回答仅供参考，请勿输入个人隐私。'+(payload.trimmed?' 对话较长，本次仅参考最近的对话；本机历史记录不受影响。':'');const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:payload.body,signal:controller.signal});if(!response.ok){const failure=await response.json().catch(()=>({}));if(response.status===413||failure.error==='context_too_large')throw new Error('context_too_large');if(['service_expired','free_quota','not_ready'].includes(failure.error)){service?.setState(failure.error==='service_expired'?'expired':failure.error,failure);throw new Error('service_paused');}throw new Error(response.status===429?'busy':'service');}const data=await response.json();if(typeof data.answer!=='string'||data.answer.length>1800||!Array.isArray(data.sources))throw new Error('response');reply.text=data.answer;reply.sources=data.sources;reply.mode=data.mode;}}
catch(e){reply.retryQuestion=question;if(e.message==='context_too_large'&&!$('.chat-composer textarea').value)$('.chat-composer textarea').value=question;reply.text=e.message==='context_too_large'?'本次对话内容过长，原问题已保留。可以新建对话后再试。':e.message==='service_paused'?'在线问答已暂停，请点击上方主题或“查看本地资料”继续了解橙乡。':e.message==='offline'?'当前无法联网，可先通过上方主题查看项目资料。':e.message==='busy'?'提问较频繁，请稍后再试。':'联网回答暂不可用，请稍后重试；也可以查看上方主题资料。';reply.failed=true}
finally{clearTimeout(timer);session.time=Date.now();await save();pending=false;$('.chat-send').disabled=false;render()}}
$('.chat-composer').onsubmit=e=>{e.preventDefault();const q=$('.chat-composer textarea');const text=q.value.trim();if(text&&!pending){q.value='';ask(text)}};
$('.chat-composer textarea').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('.chat-composer').requestSubmit()}};
if(sessions.length)active=sessions[0].id;choose('上市');render();
const service=window.orangeServiceStatus?.mount({endpoint:endpoint?new URL('.',endpoint).href:'',host:$('.chat-surface'),label:'在线问答',fallbackLabel:'查看本地资料',onFallback:()=>{choose('上市');$('.topic-prompts button')?.focus();root.querySelector('.chat-topics').scrollIntoView({block:'nearest'});}});
})();
